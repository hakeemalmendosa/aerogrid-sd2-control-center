import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

async function loadEngineModule() {
  const tmpOut = path.join(rootDir, '.tmp-engine-export.mjs');
  await esbuild.build({
    entryPoints: [path.join(rootDir, 'src/engine/acfnEngine.ts')],
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile: tmpOut,
  });
  const mod = await import(`file://${tmpOut}`);
  fs.rmSync(tmpOut, { force: true });
  return mod;
}

async function main() {
  // 1. Export Summary_Figure_Labeled.svg
  const svgComponentPath = path.join(rootDir, 'src/components/SummaryFigureSvg.tsx');
  const svgSource = fs.readFileSync(svgComponentPath, 'utf8');
  const svgMatch = svgSource.match(/export const SUMMARY_FIGURE_SVG_MARKUP = `([\s\S]*?)`;/);
  if (!svgMatch) throw new Error('Could not extract SUMMARY_FIGURE_SVG_MARKUP');
  const svgOut = path.join(rootDir, 'docs/05_Deliverables_&_Outputs/Summary_Figure_Labeled.svg');
  fs.writeFileSync(svgOut, svgMatch[1].trim() + '\n', 'utf8');

  // 2. Load compiled ACFN engine to export exact verified CSV/JSON artifacts
  const engine = await loadEngineModule();

  // BOM CSV
  const bomCsv = engine.bomToCsv();
  const bomOut = path.join(rootDir, 'docs/05_Deliverables_&_Outputs/BOM_Itemized_With_Sources.csv');
  fs.writeFileSync(bomOut, bomCsv + '\n', 'utf8');

  // 50-entry Variance CSV
  const variance = engine.run50EntryVarianceSuite();
  const vHeaders = [
    'Entry ID',
    'Category',
    'Subsystem',
    'Budgeted (SAR)',
    'Actual (SAR)',
    'Variance (SAR)',
    'Variance (%)',
    'Case Type',
    'Expected Flag',
    'Detected Flag',
    'Correct',
    'Audit Reason',
  ];
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const vRows = variance.entries.map((e) =>
    [
      e.entryId,
      e.category,
      e.subsystem,
      e.budgetedSar.toFixed(2),
      e.actualSar.toFixed(2),
      e.varianceSar.toFixed(2),
      e.variancePct.toFixed(2),
      e.caseType,
      e.expectedFlag,
      e.detectedFlag,
      e.correct,
      e.flagReason,
    ]
      .map(esc)
      .join(','),
  );
  const vOut = path.join(rootDir, 'docs/03_Verification_&_Tests/variance_50_entries.csv');
  fs.writeFileSync(vOut, [vHeaders.map(esc).join(','), ...vRows].join('\n') + '\n', 'utf8');

  // Monte Carlo 1,000-Trial Results JSON (±10% and ±20%)
  const mc10 = engine.runMonteCarloPerturbation(1000, 10);
  const mc20 = engine.runMonteCarloPerturbation(1000, 20);
  const mcOut = path.join(rootDir, 'docs/03_Verification_&_Tests/monte_carlo_results.json');
  fs.writeFileSync(
    mcOut,
    JSON.stringify(
      {
        generatedAtIso: new Date().toISOString(),
        dataClassification: 'Simulated / Lab Benchmark Data',
        baselineScores: engine.calculateConceptScores(),
        perturbation10Pct: mc10,
        perturbation20Pct: mc20,
      },
      null,
      2,
    ) + '\n',
    'utf8',
  );

  console.log(
    JSON.stringify(
      {
        svgBytes: svgMatch[1].length,
        bomRows: bomCsv.split('\n').length - 1,
        varianceAccuracyPct: variance.accuracyPct,
        mc10Concept2WinRatePct: mc10.winRatesPct.concept2,
        mc20Concept2WinRatePct: mc20.winRatesPct.concept2,
      },
      null,
      2,
    ),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
