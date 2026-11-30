# Orbital Tools mathematical architecture

**Current development snapshot:** M11B core production integration. This document distinguishes active canonical algorithms, retained application-specific policies and outstanding migration work.

## 1. Two interfaces, one canonical core

The existing website loads classic scripts in a fixed synchronous order. `OrbitMath` retains its named sections and profile/settings-dependent construction. `math/index.mjs` is the independent public ESM entry point (20 modules, 174 exports). Its generated classic representation is embedded in `math/propagation/solvers.js` at the existing bootstrap location; `OrbitConstants.Canonical` and `OrbitMath.canonical` expose it. Build with the pinned TypeScript compiler, not by editing generated code.

```text
Website tools → classic OrbitMath adapters → generated canonical library
                                                 ↑
New applications / Burn → math/index.mjs → canonical ESM sources

Practice pages → TestReviewMath (independent course equations)
```

Adapters handle degrees, legacy state shapes, settings, typed arrays and JD conversions. Core vector/angle operations, orbital element conversions, time/ephemerides, analytical propagation, Cowell RK4/PD78, perturbation accelerations, interpolation, CW/RMOEs and instantaneous RIC conversions delegate to the canonical library. Legacy cache and termination bookkeeping, scalar anomaly solving, COE-to-RMOE mappings, application-specific maneuver/lesson calculations and practice mathematics remain separate; this is not complete deduplication. Supplemental canonical APIs are available but existing applications do not all call them yet.

## 2. Module map

See [math/index.README.md](math/index.README.md) for the complete index and adjacent per-module guides. Each guide states the mathematical domain, units, public functions, assumptions, dependencies and associated equation and verification references.

- [`math/celestial/`](math/celestial/README.md): celestial.mjs.
- [`math/foundations/`](math/foundations/README.md): vectors.mjs, numerics.mjs, profiles.mjs.
- [`math/frames/`](math/frames/README.md): frames.mjs.
- [`math/ground-track/`](math/ground-track/README.md): ground-track.mjs.
- [`math/maneuvers/`](math/maneuvers/README.md): maneuvers.mjs.
- [`math/orbital-elements/`](math/orbital-elements/README.md): elements.mjs.
- [`math/propagation/`](math/propagation/README.md): kepler.mjs, integrators.mjs, forces.mjs, cowell.mjs, propagate.mjs.
- [`math/propulsion/`](math/propulsion/README.md): propulsion.mjs.
- [`math/relative-motion/`](math/relative-motion/README.md): cw.mjs, exact.mjs, rmoe.mjs, maneuvers.mjs.
- [`math/secular/`](math/secular/README.md): secular.mjs.
- [`math/time/`](math/time/README.md): time.mjs.

The original `math/README.md` describes the classic website implementation; `math/index.README.md` and the subsystem guides describe the portable engine. Classic script paths and file order remain unchanged.

Dependency direction runs from services and mission planning to propagation and geometry, then to foundational math. Internal modules import other named modules, never the public barrel. The module registry (`docs/module-registry.json`) and `module-contract.test.js` check dependency cycles, registration and export collisions.

## 3. Adopt the portable API in a new application

Use standard ES modules. For example, from a file at the repository root:

```js
import {getProfile, propagateKepler, propagateCowell, elementsFromState} from './math/index.mjs';
const {mu} = getProfile('wgs84');
const r = [7000, 0, 0], v = [0, 8, 0], dt = 1800;
const epoch = Date.UTC(2026, 0, 1);
const analytical = propagateKepler(r, v, dt, mu);
const numerical = propagateCowell(r, v, dt, {mu, epoch, solver:'PD78'});
const elements = elementsFromState(numerical.r, numerical.v, mu);
```

Use `createPropagationService` when repeatedly requesting trajectory states; check the returned stop/status and actual time before combining states. Use `createRelativeMotionService` for nonlinear motion and the CW service only for valid circular reference conditions. `applyImpulse` changes velocity instantaneously without changing position; use `executeManeuvers` to coast between burns and evaluate the achieved orbit. Read individual module guides and signatures before selecting options. Use Earth-specific force options only with compatible Earth constants. Internal units: km, km/s, km/s², seconds, radians, kg; SI-specific physical inputs are explicitly documented. Absolute epochs are POSIX milliseconds.

## 4. Classic compatibility and build workflow

Do not edit HTML, CSS, renderer, camera, animation or control files without authorization. The classic loader order is unchanged. See [compatibility build guide](math/compatibility/README.md). The generated block is a derived artifact, not a second mathematical source. Update canonical modules and rebuild whenever source changes. RK4 and PD78 are the only active Cowell tableaux. Retired solver names may occur in stale-settings normalization and historical documentation, not in the active solver table.

The original-source changes (including reviewed test updates) are recorded with original and current hashes in `docs/approved-math-changes.json`. No existing tool, study or presentation files were altered by this integration pass. The earlier inertial rendezvous math-only correction is retained. The previous cache stop test now injects a failure at the prepared-stepper boundary rather than the superseded per-arc call boundary; stop assertions are unchanged.

## 5. Verification and adoption gates

From the repository root (Node.js 22 recommended):

```sh
node --test --test-concurrency=1 _tests/*.test.js
CONSTANTS=wgs84 node --test --test-concurrency=1 _tests/*.test.js
node --test _tests/orbital-closure.test.js _tests/scientific-regression.test.js
python _tests/reference.py --check
```

Windows PowerShell uses `$env:CONSTANTS='wgs84'` before the second command. The previously failing scientific tests are now mandatory, with no TODO exemption. Full-period closure tests use initial states generated from independent conic geometry and compare both position and velocity after signed periods. Independent fixtures remain in `_tests/`. Original tool snapshots are preserved; corrected snapshots and material changes are recorded separately. Hash tests verify approved source scope, not scientific correctness. Check the current verification report for executed results.

Outstanding release gates: remaining application-specific mathematical migration and legacy cache policy reconciliation, real-browser interaction verification, continuous Cowell event detection, stricter multi-orbit accuracy, nine GMAT comparisons and observational ephemeris comparisons, exhaustive equation coverage/annotations and final PDF/LaTeX/GitHub rendering. This is a development snapshot, not the final website release.

## 6. Future contributors

Read `AGENTS.md`, `CONTRIBUTING.md`, this architecture, the module guides, `MATHEMATICS.md`, the module registry and the traceability records. Define the mathematical domain and independent references before implementation. Add focused functions with explicit inputs and units, register exports/dependencies/guide/tests, add numbered equations and matching comments, and run required scientific and protected-file tests. Never change visualization files without explicit authorization. Future conjunction assessment, multibody dynamics, orbit determination, launch, constellations, interplanetary, sensor and SATCOM modules are planned extension domains, not implemented features. Follow the same pattern without adding unnecessary frameworks.
