The four Jest 30.5.2 packages that [`global-setup-data/patch.diff`](https://github.com/modjolt/jest-global-setup-data/blob/main/global-setup-data/patch.diff) changes, built from Jest's source by this repository's workflow. With them, `globalSetup` can return JSON data and every test reads it with `jest.getGlobalSetupData()`.

To use them in a project with `jest@30.5.2`, add to its `package.json` (npm; with Yarn use `resolutions`, with pnpm `pnpm.overrides`) and install again:

```json
"overrides": {
  "@jest/core": "https://github.com/modjolt/jest-global-setup-data/releases/download/v1/jest-core-30.5.2.tgz",
  "jest-runtime": "https://github.com/modjolt/jest-global-setup-data/releases/download/v1/jest-runtime-30.5.2.tgz",
  "@jest/environment": "https://github.com/modjolt/jest-global-setup-data/releases/download/v1/jest-environment-30.5.2.tgz",
  "@jest/types": "https://github.com/modjolt/jest-global-setup-data/releases/download/v1/jest-types-30.5.2.tgz"
}
```

Before the release, the workflow ran the mod's checks on the build and installed these packages into a new project on Linux, macOS and Windows, where three test files read the data in band and with workers. `SHA256SUMS.txt` lists the checksums, and each package has a build attestation: `gh attestation verify <file> -R modjolt/jest-global-setup-data`.
