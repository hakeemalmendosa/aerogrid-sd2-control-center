import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const docsDir = path.join(rootDir, 'docs');

const ROOT_DRIVE_FOLDER_ID = process.env.AEROGRID_DRIVE_FOLDER_ID || '1nU3-Tq8YJFs4sp__nXebEHEmVrsBBJbd';
const HUB_NAME = 'AeroGrid_SD2_Control_Hub';
const SUBFOLDERS = [
  '01_Foundation_&_Architecture',
  '02_Process_&_Agent_Logs',
  '03_Verification_&_Tests',
  '04_Performance_&_Monitoring',
  '05_Deliverables_&_Outputs',
];

// Mandatory Secret Redaction Guard — strips/masks tokens, keys, auth headers, .env assignments
const SECRET_PATTERNS = [
  { name: 'GitHub Token', regex: /\b(gh[pousr]_[A-Za-z0-9_]{20,})\b/g },
  { name: 'Google API Key', regex: /\b(AIza[0-9A-Za-z\-_]{30,})\b/g },
  { name: 'Google OAuth Token', regex: /\b(ya29\.[0-9A-Za-z\-_]+)\b/g },
  { name: 'OpenAI/Anthropic Key', regex: /\b(sk-[A-Za-z0-9\-_]{20,})\b/g },
  { name: 'AWS Access Key', regex: /\b(AKIA[0-9A-Z]{16})\b/g },
  { name: 'Bearer Header', regex: /(Authorization\s*:\s*Bearer\s+)[^\s"'`]+/gi },
  { name: 'Private Key Block', regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g },
  { name: 'Env Secret Assignment', regex: /^((?:[A-Z0-9_]*(?:TOKEN|SECRET|API_KEY|PASSWORD|PRIVATE_KEY|CREDENTIAL)[A-Z0-9_]*)\s*=\s*)(.+)$/gm },
];

export function redactSecrets(content) {
  let redacted = content;
  let totalHits = 0;
  for (const { regex } of SECRET_PATTERNS) {
    redacted = redacted.replace(regex, (...args) => {
      totalHits++;
      // Preserve prefix for Bearer or Env assignment when capture group exists
      if (args.length >= 4 && typeof args[1] === 'string' && args[0].startsWith(args[1]) && args[1].length < args[0].length) {
        return `${args[1]}[REDACTED_SECRET]`;
      }
      return '[REDACTED_SECRET]';
    });
  }
  return { redacted, totalHits };
}

function sleepSync(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function runGdrive(args, maxRetries = 4) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const out = execFileSync('gdrive', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
      sleepSync(650); // polite pacing for shared Drive API quota
      return out.trim();
    } catch (err) {
      const msg = String(err.stderr || err.stdout || err.message);
      if (msg.includes('rateLimitExceeded') || msg.includes('RATE_LIMIT_EXCEEDED') || msg.includes('403')) {
        const waitMs = attempt * 4000;
        console.warn(`[archive-to-drive] Rate limit hit (attempt ${attempt}/${maxRetries}), backing off ${waitMs}ms...`);
        sleepSync(waitMs);
        continue;
      }
      throw new Error(`gdrive ${args.join(' ')} failed: ${msg}`);
    }
  }
  throw new Error(`gdrive ${args.join(' ')} exhausted retries`);
}

function listFolder(folderId) {
  const raw = runGdrive(['readonly', 'ls', folderId, '--json']);
  return raw ? JSON.parse(raw) : [];
}

function parseDriveId(raw) {
  const trimmed = raw.trim();
  try {
    const parsed = JSON.parse(trimmed);
    if (parsed && parsed.id) return parsed.id;
  } catch {
    // Plain-text output from gdrive mutate
  }
  const match = trimmed.match(/ID:\s*([A-Za-z0-9_-]+)/i);
  if (match) return match[1];
  throw new Error(`Could not extract Drive ID from output: ${trimmed}`);
}

function ensureFolder(name, parentId, existingItems) {
  const found = existingItems.find(
    (item) => item.name === name && item.mimeType === 'application/vnd.google-apps.folder',
  );
  if (found) return found.id;
  const raw = runGdrive(['mutate', 'mkdir', name, '--parent', parentId]);
  return parseDriveId(raw);
}

function upsertFile(localPath, parentId, existingItems, stagingDir) {
  const fileName = path.basename(localPath);
  const rawContent = fs.readFileSync(localPath, 'utf8');
  const { redacted, totalHits } = redactSecrets(rawContent);
  const safePath = path.join(stagingDir, fileName);
  fs.writeFileSync(safePath, redacted, 'utf8');

  const existing = existingItems.find((item) => item.name === fileName);
  if (existing) {
    runGdrive(['mutate', 'update', existing.id, safePath]);
    return { fileName, id: existing.id, action: 'updated', redactions: totalHits };
  }
  const raw = runGdrive(['mutate', 'upload', safePath, '--parent', parentId]);
  return { fileName, id: parseDriveId(raw), action: 'uploaded', redactions: totalHits };
}

function main() {
  const stagingDir = path.join(rootDir, '.tmp-redacted-stage');
  fs.mkdirSync(stagingDir, { recursive: true });

  console.log(`[archive-to-drive] Syncing AeroGrid deliverables into Drive parent ${ROOT_DRIVE_FOLDER_ID}...`);
  const rootItems = listFolder(ROOT_DRIVE_FOLDER_ID);
  const hubId = ensureFolder(HUB_NAME, ROOT_DRIVE_FOLDER_ID, rootItems);
  const hubItems = listFolder(hubId);

  const report = {
    hubId,
    hubUrl: `https://drive.google.com/drive/folders/${hubId}`,
    filesSynced: [],
    totalRedactions: 0,
  };

  // 1. Upsert 00_CONTROL_TOWER_INDEX.md
  const indexLocalPath = path.join(docsDir, '00_CONTROL_TOWER_INDEX.md');
  if (fs.existsSync(indexLocalPath)) {
    const res = upsertFile(indexLocalPath, hubId, hubItems, stagingDir);
    report.filesSynced.push({ folder: HUB_NAME, ...res });
    report.totalRedactions += res.redactions;
  }

  // 2. Ensure 01..05 subfolders and upload all files inside each
  for (const sub of SUBFOLDERS) {
    const localSubDir = path.join(docsDir, sub);
    if (!fs.existsSync(localSubDir)) continue;
    const subId = ensureFolder(sub, hubId, hubItems);
    const subExisting = listFolder(subId);
    const files = fs
      .readdirSync(localSubDir)
      .filter((f) => !f.startsWith('.') && fs.statSync(path.join(localSubDir, f)).isFile())
      .sort();

    for (const file of files) {
      const res = upsertFile(path.join(localSubDir, file), subId, subExisting, stagingDir);
      report.filesSynced.push({ folder: sub, ...res });
      report.totalRedactions += res.redactions;
    }
  }

  fs.rmSync(stagingDir, { recursive: true, force: true });
  console.log(JSON.stringify(report, null, 2));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
