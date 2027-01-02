import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = fileURLToPath(new URL('../', import.meta.url));

test('package smoke check confines generated archives to temporary storage', () => {
  const before = readdirSync(repoRoot).filter((name) => name.endsWith('.tgz')).sort();
  const scratch = mkdtempSync(join(tmpdir(), 'skill-intake-package-test-'));
  try {
    execFileSync(process.execPath, ['scripts/verify-package.js'], {
      cwd: repoRoot,
      env: { ...process.env, TMPDIR: scratch },
      stdio: 'pipe'
    });
    assert.deepEqual(readdirSync(scratch).filter((name) => name.endsWith('.tgz')), []);
    assert.deepEqual(readdirSync(repoRoot).filter((name) => name.endsWith('.tgz')).sort(), before);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
});
