// Tries the downloads the way a user would: a new project with jest@30.5.2 from npm, the patched packages
// put in with "overrides", a globalSetup that returns data, and tests that read it, in band and with workers.
// Usage: node build/try.mjs <folder with the .tgz files>
import {execSync, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const dist = path.resolve(process.argv[2] || 'dist');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jest-try-'));
const tgz = name => {
  const f = path.join(dist, `${name}-30.5.2.tgz`);
  if (!fs.existsSync(f)) throw new Error(`missing ${f}`);
  return `file:${f}`;
};
const write = (f, s) => fs.writeFileSync(path.join(dir, f), s);
write('package.json', JSON.stringify({
  name: 'try-global-setup-data', private: true,
  devDependencies: {jest: '30.5.2'},
  overrides: {'@jest/core': tgz('jest-core'), 'jest-runtime': tgz('jest-runtime'), '@jest/environment': tgz('jest-environment'), '@jest/types': tgz('jest-types')},
  jest: {globalSetup: './setup.js', testEnvironment: 'node'},
}, null, 2));
write('setup.js', "module.exports = async () => ({url: 'http://127.0.0.1:4123', users: ['ada', 'grace']});\n");
for (const n of ['a', 'b', 'c']) write(`${n}.test.js`, "test('reads what globalSetup returned', () => {\n  expect(jest.getGlobalSetupData()).toEqual({url: 'http://127.0.0.1:4123', users: ['ada', 'grace']});\n});\n");
const sh = (c, opts = {}) => execSync(c, {cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...opts});
sh('npm install --no-audit --no-fund --loglevel=error');
const ls = sh('npm ls @jest/core jest-runtime --all');
console.log(ls.split('\n').filter(l => /@jest\/core@|jest-runtime@/.test(l)).slice(0, 4).join('\n'));
if (!fs.readFileSync(path.join(dir, 'node_modules/jest-runtime/build/index.js'), 'utf8').includes('getGlobalSetupData')) throw new Error('the patched jest-runtime is not the one installed');
for (const args of ['--runInBand', '--maxWorkers=2']) {
  const r = spawnSync(process.execPath, [path.join(dir, 'node_modules/jest/bin/jest.js'), '--ci', args], {cwd: dir, encoding: 'utf8'});
  const out = `${r.stdout}${r.stderr}`;
  if (r.status !== 0 || !/Tests:\s+3 passed, 3 total/.test(out)) { console.log(out); throw new Error(`jest ${args} failed`); }
  console.log(`jest ${args}: 3 tests read the data from globalSetup`);
}
fs.rmSync(dir, {recursive: true, force: true});
console.log('OK');
