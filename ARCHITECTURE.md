# Orbital Tools mathematical architecture

**Current development snapshot:** M11A portable subsystem reorganization, following the active-engine defect correction. This document describes what is present, how to adopt it, and what is not yet integrated. The earlier design baseline is retained in `docs/ARCHITECTURE.md` as historical engineering requirements, not the current implementation description.

## 1. Two interfaces, one intended mathematical library

The existing website loads classic `.js` scripts in a specified order and accesses `window.OrbitMath`. Its settings store selects constant sets, propagation method, force options and solver; `math/common.js` builds named mathematical sections for each constant profile. Tool-specific `*-math.js` scripts register further sections. The separate `TestReviewMath` library provides course-specific practice calculations.

The portable library is `math/index.mjs`, which re-exports 20 independently testable modules with explicit parameters. It does not read UI settings or the system clock. It is the recommended starting API for new applications, including Burn. **The existing website is not yet using that portable API in production.** Five targeted classic mathematical files have been corrected to close the 18 known scientific regression failures. The remaining migration must eliminate duplicate general-purpose formulas without altering visualization files or loaders.

```text
Existing website → classic script loader → OrbitMath (active)
                                 ↓
                     classic mathematical sections
                     and page-specific math adapters

Burn / new code → math/index.mjs → portable mathematical modules
                                 ↓
                      explicit constants, time and states

Practice pages → TestReviewMath (deliberately independent)

All math → verification suite + independent reference fixtures
         → MATHEMATICS.md + traceability.json
```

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

The original `math/README.md` describes the classic website implementation; `math/index.README.md` and the subsystem guides describe the portable engine. Classic script paths and file order have intentionally not moved in M11A.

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

## 4. Adopt the portable API in the existing website

Do not change HTML, CSS, renderer, camera, animation or control files. The classic script loading order is part of the compatibility contract. An asynchronous dynamic import is not a drop-in replacement for a synchronous classic dependency. The in-memory compatibility pilot verifies concepts, not a deployed build.

Recommended integration path: (1) inventory exact consumers and classic signatures, including degrees, constants, saved settings, typed arrays and return shape; (2) build a deterministic classic-script compatibility artifact from the canonical portable modules, preserving existing paths and registration timing; (3) expose thin adapters that translate legacy settings/units/output shapes; (4) test the existing page loader sequences, and exercise all controls in real browsers; (5) compare old snapshots against explicitly accepted scientific corrections, independent reference fixtures and exact API contracts; (6) retire duplicate classic formulas only after equivalence and corrected behavior are verified. Preserve course-specific practice independence. A generated build may require a development tool, but should not introduce a runtime server or change existing HTML loader paths. The final generation/activation mechanism is not implemented or certified in this snapshot.

The five original math files changed in this snapshot are individually recorded with original and new SHA-256 digests in `docs/approved-math-changes.json`. The remaining 227 original files are byte-for-byte unchanged. `tools/inertial-frame/inertial-rendezvous/inertial-rendezvous-math.js` is a narrow math-only exception for the known rendezvous error. No presentation or renderer source was changed.

## 5. Verification and adoption gates

From the repository root (Node.js 22 recommended):

```sh
node --test --test-concurrency=1 _tests/*.test.js
CONSTANTS=wgs84 node --test --test-concurrency=1 _tests/*.test.js
node --test _tests/orbital-closure.test.js _tests/scientific-regression.test.js
python _tests/reference.py --check
```

Windows PowerShell uses `$env:CONSTANTS='wgs84'` before the second command. The previously failing scientific tests are now mandatory, with no TODO exemption. Full-period closure tests use initial states generated from independent conic geometry and compare both position and velocity after signed periods. Independent fixtures remain in `_tests/`. Original tool snapshots are preserved; corrected snapshots and material changes are recorded separately. Hash tests verify approved source scope, not scientific correctness. Check the current verification report for executed results.

Outstanding release gates: full production activation of portable modules, removal of hidden DP45/RKF45 from classic engine, real-browser interaction verification, continuous Cowell event detection, stricter multi-orbit accuracy, nine GMAT comparisons and observational ephemeris comparisons, exhaustive equation coverage/annotations and final PDF/LaTeX/GitHub rendering. This is a development snapshot, not the final website release.

## 6. Future contributors

Read `AGENTS.md`, `CONTRIBUTING.md`, this architecture, the module guides, `MATHEMATICS.md`, the module registry and the traceability records. Define the mathematical domain and independent references before implementation. Add focused functions with explicit inputs and units, register exports/dependencies/guide/tests, add numbered equations and matching comments, and run required scientific and protected-file tests. Never change visualization files without explicit authorization. Future conjunction assessment, multibody dynamics, orbit determination, launch, constellations, interplanetary, sensor and SATCOM modules are planned extension domains, not implemented features. Follow the same pattern without adding unnecessary frameworks.
