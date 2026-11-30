# Classic mathematical compatibility build

The canonical sources are the registered `.mjs` modules. The classic script sequence is unchanged: `propagation/solvers.js` initializes a synchronous generated module loader before `common.js`. `OrbitMath.canonical` exposes the same public exports as the native entry point. Generated code must not be manually edited. The browser needs no compiler or external module download at runtime.

Build from the repository root with Node 22 and TypeScript 5.8.3 installed locally:

```sh
npm install --no-save --package-lock=false typescript@5.8.3
node math/compatibility/build-classic.cjs
node math/compatibility/build-classic.cjs --check
node --test _tests/production-integration.test.js
```

For an already installed global compiler, set `NODE_PATH` to `npm root -g`. Do not commit `node_modules`. Rebuild updates the derived block and `docs/classic-bundle-manifest.json`. Source hashes in `docs/traceability.json` and `docs/approved-math-changes.json` must also be reconciled when reviewed source files change. The source digest test detects a stale bundle without a compiler installed. The `--check` command verifies byte-for-byte reproduction.

The legacy adapters translate degrees, typed buffers, profile settings and legacy Julian dates. Canonical calls use radians, explicit mu, and POSIX milliseconds. Some application-specific calculations and cache policies remain independent. See root architecture for scope.
