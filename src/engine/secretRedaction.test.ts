import { describe, expect, it } from 'vitest';
import { redactSecrets } from '../../scripts/archive-to-drive.mjs';

describe('Secret Redaction Guard (Mandatory Phase 4 Compliance)', () => {
  it('masks GitHub tokens, Google API keys, Bearer headers, private keys, and .env secrets', () => {
    const sample = [
      'GH_TOKEN=ghp_1234567890abcdefghijklmnopqrstuvwx',
      'GOOGLE_API_KEY=AIzaSyDummyKeyValue12345678901234567890',
      'Authorization: Bearer ya29.a0AfH6SMB_example_oauth_token_string',
      'OPENAI_KEY=sk-proj-1234567890abcdefghijklmno',
      'AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE',
      '-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcw\n-----END PRIVATE KEY-----',
      'Safe metric: Base NPV = +SAR 32,432 | IRR = 61.9%',
    ].join('\n');

    const { redacted, totalHits } = redactSecrets(sample);
    expect(totalHits).toBeGreaterThanOrEqual(6);
    expect(redacted).not.toContain('ghp_1234567890');
    expect(redacted).not.toContain('AIzaSyDummyKeyValue');
    expect(redacted).not.toContain('ya29.a0AfH6SMB');
    expect(redacted).not.toContain('sk-proj-1234567890');
    expect(redacted).not.toContain('AKIAIOSFODNN7EXAMPLE');
    expect(redacted).not.toContain('MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcw');
    expect(redacted).toContain('[REDACTED_SECRET]');
    expect(redacted).toContain('Base NPV = +SAR 32,432');
  });
});
