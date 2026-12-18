# Jest, with data from globalSetup in every test

<!-- modjolt:generated start -->
<img src="images/modjolt-mark.png" alt="ModJolt" width="160">

**Official [ModJolt](https://github.com/modjolt/modjolt) mod.** ModJolt: you describe the feature you want in an app, Claude Code builds it, and ModJolt keeps it working when the app updates. Not endorsed by Meta, the OpenJS Foundation or the Jest project.

![A globalSetup returns {dbUrl, seedUsers}; a test file running in a worker reads it with jest.getGlobalSetupData(); npx jest --maxWorkers=2 passes 3 of 3](images/global-setup-data.png)

Return data from `globalSetup` in [Jest](https://github.com/jestjs/jest) **30.5.2** and read it in every test file with `jest.getGlobalSetupData()`, in band or across workers: the URL of the server you started, a token, seed ids.

[175 people asked for this](https://github.com/jestjs/jest/issues/7184), and the request has been open since October 2018 (counted on 2026-12-18).

**Get it.** In a project with `jest@30.5.2`, add this to `package.json` and run `npm install` again (with Yarn, the same under `resolutions`; with pnpm, under `pnpm.overrides`):

```json
"overrides": {
  "@jest/core": "https://github.com/modjolt/jest-global-setup-data/releases/download/v1/jest-core-30.5.2.tgz",
  "jest-runtime": "https://github.com/modjolt/jest-global-setup-data/releases/download/v1/jest-runtime-30.5.2.tgz",
  "@jest/environment": "https://github.com/modjolt/jest-global-setup-data/releases/download/v1/jest-environment-30.5.2.tgz",
  "@jest/types": "https://github.com/modjolt/jest-global-setup-data/releases/download/v1/jest-types-30.5.2.tgz"
}
```

Then return data from your `globalSetup` and read it with `jest.getGlobalSetupData()`. [The release](https://github.com/modjolt/jest-global-setup-data/releases/latest) has the checksums and build attestations.

**Asked for in** [jest #7184](https://github.com/jestjs/jest/issues/7184).

## Install

**Runs on macOS.** Its checks need a browser, so they do not run on a Mac: ModJolt adds the mod and marks it NOT CHECKED ON THIS MAC. Not tried on Linux yet.

**1.** Once, in Claude Code:

```text
/plugin install modjolt --marketplace modjolt/modjolt
```

**2.** Paste:

```text
Give me jestjs/jest with this exact mod: https://github.com/modjolt/jest-global-setup-data/tree/552d6c079ca621060d01ab761937ac91046be174/global-setup-data and nothing else. Use ModJolt from its Claude Code plugin; if ModJolt is not installed, stop and ask me to run /plugin install modjolt --marketplace modjolt/modjolt first. Use a fresh copy of the Jest version the mod names. VS Code needs Node.js 24.22.3 and pnpm (corepack enable) on PATH before the install. After the install and before the import, run pnpm run build-fast once in that copy: it builds plain VS Code with VS Code's own command, outside ModJolt's isolation, and without it the import fails, because a first build writes files the isolation refuses. Then set the build command with modjolt config build 'mkdir -p .build/bin && corepack enable --install-directory .build/bin pnpm && PATH="$PWD/.build/bin:$PATH" node build/next/build-fast.ts'. Ask me to approve in a terminal where node -v prints v24.22.3. If the approval says the build folder could not be brought up to date, run pnpm run build-fast once more, with that Node.js, before the import. Show me what the mod changes and stop for my own approval before any third-party code runs. Then open the working app.
```

Nothing from the mod runs until you approve it in your own terminal. The link is pinned to commit `552d6c079ca621060d01ab761937ac91046be174`.

## What it does and does not do

Return data from your `globalSetup`, read it in any test:

```js
// setup.js
module.exports = async () => {
  globalThis.__DB__ = await startDatabase();
  return {dbUrl: globalThis.__DB__.url};
};

// users.test.js
const {dbUrl} = jest.getGlobalSetupData();
```

**Every test file.** The value reaches each test file whether Jest runs them in band, in child processes (`--maxWorkers`) or in worker threads (`--workerThreads`). Each call returns a copy, so a test that changes it does not change it for the others.

**Teardown.** `globalTeardown` gets the same value as `globalConfig.globalSetupData`.

**Projects.** When several `globalSetup` files return data (one per project, say), each returns an object and the objects are merged.

**JSON only.** The value is sent to the workers, so it must be JSON: objects, arrays, strings, finite numbers, booleans and `null`. A server or database client cannot travel to another process; keep it in `globalThis` for `globalTeardown` and share its URL. This follows what a Jest maintainer described in the thread.

**Nothing breaks.** A `globalSetup` that returns nothing works as before. One that returns something else, like a server instance (an `async () => startServer()` arrow does), also runs as before; only `jest.getGlobalSetupData()` then throws an error that names the value that could not be shared.

**Docs.** `docs/Configuration.md` and `docs/JestObjectAPI.md` describe it, and the TypeScript types know `jest.getGlobalSetupData<T>()`.

**Limits.** It is a patch to Jest 30.5.2: four packages change (`@jest/core`, `jest-runtime`, `@jest/environment`, `@jest/types`).

**Without ModJolt.** It is an ordinary patch:

```bash
git clone --depth 1 -b v30.5.2 https://github.com/jestjs/jest.git jest-global-setup-data
cd jest-global-setup-data
curl -fsSL https://raw.githubusercontent.com/modjolt/jest-global-setup-data/main/global-setup-data/patch.diff | git apply
corepack yarn install --immutable && corepack yarn build:js
```

**Until now** people in the thread wrote the values to `process.env` or to a temporary file in `globalSetup` and read them back in each test. That still works; this makes it one return and one call.

**Tests.** The checks build small projects and run this Jest on them: the data reaches four test files in band, with 2 workers and with worker threads, and `globalTeardown`; two projects merge; a setup that returns a server still runs and the error explains it. A guard checks that a setup returning nothing behaves as before. Jest's own unit tests for jest-core, jest-runtime, jest-config and jest-environment fail exactly as they do without the patch on this machine (46 of 1128, the same ones), and its globalSetup and globalTeardown end-to-end suites pass.

**Create.** Ask Claude to extend this mod and keep these checks. That stays on your machine until you share it.

**Share.** A mod you publish is a community mod under your name. It is not an official ModJolt mod.

## Checks and the tested code

| | Application runtime | Check record |
|---|---|---|
| macOS | Native. Installed, built and the feature tried on a Mac, 2026-12-18, with ModJolt 0.4.0-rc.6. | Its checks need a browser and do not run on a Mac when you add the mod. They passed on the maintainers' Mac when the mod was saved, 2026-12-18. Code: VS Code 30.5.2, mod tree `552d6c079ca621060d01ab761937ac91046be174`. Evidence: `global-setup-data/images/global-setup-data.png` in that tree. Checks: `shared`, `projects`, `unshared` and `stock-unchanged`. |
| Linux | The app can run on Linux. | Not recorded. |

Checked with Node.js 24. Node.js 24.22.3 and pnpm. VS Code is large: about 5 GB on disk, and about 5 minutes to install and build on the Mac it was tested on. The download at the top needs neither Node.js nor ModJolt.

## Licence

Independent mod, not endorsed by Meta, the OpenJS Foundation or the Jest project; the code change follows Jest's MIT licence ([UPSTREAM-LICENSE](global-setup-data/UPSTREAM-LICENSE)); this repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)).

Made with [ModJolt](https://github.com/modjolt/modjolt). Make the feature. Keep the change. Share the feature, not the fork.
<!-- modjolt:generated end -->
