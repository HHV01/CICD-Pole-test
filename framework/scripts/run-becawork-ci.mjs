import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const scope = process.env.BECAWORK_SCOPE || 'all';
const args = ['node_modules/@playwright/test/cli.js', 'test', 'tests/ui/becawork', '--project=chromium', '--workers=1'];
if (scope === 'previous-pass') {
  const selection = JSON.parse(readFileSync('test-data/ci/becawork-previous-pass.json', 'utf8').replace(/^\uFEFF/, ''));
  const ids = selection.testCaseIds;
  if (!Array.isArray(ids) || ids.length !== 164 || new Set(ids).size !== ids.length || ids.some(id => !/^TC_[A-Z0-9_]+$/.test(id))) {
    throw new Error('Invalid previous-pass selection');
  }
  args.push('--grep', `(?:^|[^A-Z0-9_])(?:${ids.join('|')})(?=$|[^A-Z0-9_])`);
  console.log(`Restricted run: ${ids.length} previously passed cases from ${selection.sourceUrl}. Failed and skipped cases are excluded for this run.`);
} else if (scope !== 'all') {
  throw new Error(`Unsupported BecaWork scope: ${scope}`);
}
if (process.argv.includes('--list')) args.push('--list');
const result = spawnSync(process.execPath, args, { stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
