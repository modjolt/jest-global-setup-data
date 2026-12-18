// Check for the global-setup-data mod (jestjs/jest#7184).
// Builds a small project in a temp folder and runs this checkout's Jest on it.
//   node global-setup-data.mjs shared     globalSetup returns JSON; every test file reads it, in band, with 2 workers and with worker threads; globalTeardown gets it
//   node global-setup-data.mjs projects   two projects with their own globalSetup: both objects are shared, merged
//   node global-setup-data.mjs unshared   a globalSetup that returns a server object still runs as before; asking for the data then explains why there is none
//   node global-setup-data.mjs stock      guard: a globalSetup that returns nothing behaves exactly as before
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const mode = process.argv[2] || 'shared';
const here = path.dirname(fileURLToPath(import.meta.url));
const root = process.env.MODJOLT_APP_DIR || path.resolve(here, '../../../..');
const jestBin = path.join(root, 'packages/jest/bin/jest.js');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gsd-'));
const write = (f, s) => {
  fs.mkdirSync(path.dirname(path.join(dir, f)), {recursive: true});
  fs.writeFileSync(path.join(dir, f), s);
};
const fail = m => {
  console.log(`FAIL: ${m}`);
  process.exit(1);
};
const run = (args, cwd = dir) => {
  const r = spawnSync(process.execPath, [jestBin, '--ci', '--no-cache', ...args], {cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 120000, env: {...process.env, NO_COLOR: '1', FORCE_COLOR: '0'}});
  return {code: r.status ?? 1, out: `${r.stdout ?? ''}${r.stderr ?? ''}`};
};
const expectPass = (r, what) => {
  if (r.code !== 0) fail(`${what}: Jest exited ${r.code}\n${r.out.slice(-2500)}`);
};
const pkg = '{"name":"gsd-fixture","private":true}';

try {
  if (mode === 'shared') {
    write('package.json', pkg);
    write('setup.js', `module.exports = async () => ({port: 4123, url: 'http://127.0.0.1:4123', users: [{id: 1, name: 'ada'}]});\n`);
    write('teardown.js', `const fs = require('fs');\nmodule.exports = async globalConfig => { fs.writeFileSync(${JSON.stringify(path.join(dir, 'teardown.json'))}, JSON.stringify(globalConfig.globalSetupData)); };\n`);
    write('jest.config.js', `module.exports = {globalSetup: './setup.js', globalTeardown: './teardown.js', testEnvironment: 'node'};\n`);
    for (const n of ['a', 'b', 'c', 'd']) {
      write(`${n}.test.js`, `test('reads the data from globalSetup', () => {\n  const data = jest.getGlobalSetupData();\n  expect(data).toEqual({port: 4123, url: 'http://127.0.0.1:4123', users: [{id: 1, name: 'ada'}]});\n  data.port = 1; // a test changing its copy does not change it for the others\n  expect(jest.getGlobalSetupData().port).toBe(4123);\n});\n`);
    }
    for (const [args, what] of [[['--runInBand'], 'in band'], [['--maxWorkers=2'], 'with 2 workers'], [['--maxWorkers=2', '--workerThreads'], 'with worker threads']]) {
      const r = run(args);
      expectPass(r, what);
      if (!/Tests:\s+4 passed, 4 total/.test(r.out)) fail(`${what}: expected 4 passing tests\n${r.out.slice(-1500)}`);
      const t = JSON.parse(fs.readFileSync(path.join(dir, 'teardown.json'), 'utf8'));
      if (t?.port !== 4123) fail(`${what}: globalTeardown did not get the data (${JSON.stringify(t)})`);
      fs.rmSync(path.join(dir, 'teardown.json'));
    }
    console.log('OK: globalSetup can return JSON data; every test file reads it with jest.getGlobalSetupData(), in band, with 2 workers and with worker threads, and globalTeardown gets it');
  } else if (mode === 'projects') {
    write('package.json', pkg);
    for (const p of ['one', 'two']) {
      write(`${p}/setup.js`, `module.exports = async () => ({${p}: '${p}-ready'});\n`);
      write(`${p}/x.test.js`, `test('sees both projects', () => { expect(jest.getGlobalSetupData()).toEqual({one: 'one-ready', two: 'two-ready'}); });\n`);
    }
    write('jest.config.js', `module.exports = {projects: [{displayName: 'one', rootDir: '<rootDir>/one', globalSetup: '<rootDir>/setup.js', testEnvironment: 'node'}, {displayName: 'two', rootDir: '<rootDir>/two', globalSetup: '<rootDir>/setup.js', testEnvironment: 'node'}]};\n`);
    const r = run(['--maxWorkers=2']);
    expectPass(r, 'two projects');
    if (!/Tests:\s+2 passed, 2 total/.test(r.out)) fail(`two projects: expected 2 passing tests\n${r.out.slice(-1500)}`);
    console.log('OK: with two projects, the objects both globalSetup files return are merged and shared');
  } else if (mode === 'unshared') {
    write('package.json', pkg);
    write('setup.js', `const http = require('http');\nmodule.exports = async () => { const server = http.createServer(); await new Promise(r => server.listen(0, '127.0.0.1', r)); globalThis.__SERVER__ = server; process.env.GSD_PORT = String(server.address().port); return server; };\n`);
    write('teardown.js', `module.exports = async () => { await new Promise(r => globalThis.__SERVER__.close(r)); };\n`);
    write('jest.config.js', `module.exports = {globalSetup: './setup.js', globalTeardown: './teardown.js', testEnvironment: 'node'};\n`);
    write('old.test.js', `test('an existing setup that returns a server still works', () => { expect(Number(process.env.GSD_PORT)).toBeGreaterThan(0); });\n`);
    write('ask.test.js', `test('asking for the data says why there is none', () => { expect(() => jest.getGlobalSetupData()).toThrow(/cannot be shared.*JSON/s); });\n`);
    const r = run(['--maxWorkers=2']);
    expectPass(r, 'setup returning a server');
    if (!/Tests:\s+2 passed, 2 total/.test(r.out)) fail(`setup returning a server: expected 2 passing tests\n${r.out.slice(-1500)}`);
    console.log('OK: a globalSetup that returns a server object still runs as before, and jest.getGlobalSetupData() then explains that it cannot be shared');
  } else if (mode === 'stock') {
    write('package.json', pkg);
    write('setup.js', `module.exports = async () => { process.env.GSD_STOCK = 'yes'; };\n`);
    write('jest.config.js', `module.exports = {globalSetup: './setup.js', testEnvironment: 'node'};\n`);
    write('s.test.js', `test('a setup that returns nothing works as before', () => { expect(process.env.GSD_STOCK).toBe('yes'); });\n`);
    for (const args of [['--runInBand'], ['--maxWorkers=2']]) {
      const r = run(args);
      expectPass(r, `setup returning nothing (${args})`);
      if (!/Tests:\s+1 passed, 1 total/.test(r.out)) fail(`setup returning nothing: expected 1 passing test\n${r.out.slice(-1500)}`);
    }
    console.log('OK: a globalSetup that returns nothing works as before');
  } else {
    fail(`unknown mode ${mode}`);
  }
} finally {
  fs.rmSync(dir, {recursive: true, force: true});
}
