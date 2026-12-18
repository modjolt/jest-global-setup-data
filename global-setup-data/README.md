<!-- modjolt:generated start -->

# jestjs/jest: Let globalSetup return JSON data that every test can read with…

**Author not named**

A community mod. Not reviewed by ModJolt. Not endorsed by jest.

Let globalSetup return JSON data that every test can read with jest.getGlobalSetupData(), in band and across workers, and that globalTeardown gets too (jestjs/jest#7184)

![A globalSetup returns {dbUrl, seedUsers}; a test file running in a worker reads it with jest.getGlobalSetupData(); npx jest --maxWorkers=2 passes 3 of 3](evidence/global-setup-data.png)

_A globalSetup returns {dbUrl, seedUsers}; a test file running in a worker reads it with jest.getGlobalSetupData(); npx jest --maxWorkers=2 passes 3 of 3 (mod content `6e12e8cb3f32`, 2026-12-18)._

## Use

**1.** Once, in Claude Code:

```text
/plugin install modjolt --marketplace modjolt/modjolt
```

**2.** There is no link to paste. The request appears when the mod is published. Until then this copy is the mod.

To run it yourself: approve it in your own terminal, then `modjolt use`.

Nothing from the mod runs until you approve it in your own terminal. ModJolt is tested with Node.js 20, 22 and 24.

## Share

Nothing is sent until you approve a publish plan in your own terminal. The repository would be under your GitHub account. The description would not call it an official ModJolt mod.

## Where it runs, and what was checked

| | Application runtime | Check record |
|---|---|---|
| macOS | Native. The checks ran the app on the host. | Code: commit `202dd8a14777` (from tag `v30.5.2`), mod content `6e12e8cb3f32`. Environment: macOS 27.3 (Apple silicon), on the host. Checks: shared passed, projects passed, unshared passed, stock-unchanged passed. Date: 2026-12-18. ModJolt 0.4.0-rc.6. |
| Linux | Not recorded. | Not recorded. |

ModJolt has not reviewed this mod. The author's own verification is not assumed: ModJolt runs every check again on your machine when you import it. The checks ran with Node 24.22.3.

## What it does and does not do

It changes these files of jestjs/jest at commit `202dd8a14777` (from tag `v30.5.2`):

- `CHANGELOG.md`
- `docs/Configuration.md`
- `docs/JestObjectAPI.md`
- `packages/jest-core/src/runGlobalHook.ts`
- `packages/jest-core/src/runJest.ts`
- `packages/jest-environment/src/index.ts`
- `packages/jest-runtime/src/internals/JestGlobals.ts`
- `packages/jest-types/src/Config.ts`

| Check | What it shows | Command |
|---|---|---|
| `shared` | proof: failed without the mod, passed with it | `node "$MODJOLT_CHECKS/global-setup-data.mjs" shared` |
| `projects` | proof: failed without the mod, passed with it | `node "$MODJOLT_CHECKS/global-setup-data.mjs" projects` |
| `unshared` | proof: failed without the mod, passed with it | `node "$MODJOLT_CHECKS/global-setup-data.mjs" unshared` |
| `stock-unchanged` | guard: passed with and without the mod | `node "$MODJOLT_CHECKS/global-setup-data.mjs" stock` |

Flagged by the automatic screen (shown again before you approve):

- names a new network address: github.com (CHANGELOG.md)

It does not touch your existing copies of jest or their data: your agent fetches a fresh copy. Undo restores code, not data the app stored while the mod ran. A check proves the behaviour it tests, not that the code is safe.

**Safety.** Someone else's code. Its checks, dependency install and build then run in the operating system's sandbox and with no network (the dependency download alone reaches package registries, and runs no scripts; the dependencies' install scripts, the app's own lifecycle scripts such as `prepare`, and builds then run sandboxed without network). The app then runs with your own rights.

## Licence

- Upstream: [jestjs/jest](https://github.com/jestjs/jest), MIT; its licence file: [UPSTREAM-LICENSE](UPSTREAM-LICENSE) (`LICENSE`). The change follows the upstream licence.
- This repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)), unless their creator says otherwise.
- Independent of the jestjs/jest project. Licence notices stay if the credit below is removed.

<!-- modjolt:generated end -->

Made with [ModJolt](https://github.com/modjolt/modjolt). This line may be removed. The licence notice stays.
