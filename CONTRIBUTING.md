# Contributing mathematical modules

This repository contains the educational tools, their compatibility mathematics, and a portable scientific library. New capabilities should be independent of presentation. The portable API is `math/index.mjs`; the existing website has an established classic-script `OrbitMath` interface, and the practice pages use independent `TestReviewMath` course equations. Do not change tool files or loader order as part of unrelated mathematical development. Core classic adapters now delegate to the canonical library. Rebuild and verify the generated classic representation using the [compatibility guide](math/compatibility/README.md) after any portable module change. Record approved source and test changes in the reviewed hash allowlist.

## 1. Module boundaries and dependency direction

Portable modules are grouped by scientific subsystem under `math/`. Read `math/index.README.md` for the directory map and individual module guides. Classic scripts retain their original paths until production integration. `docs/module-registry.json` lists the current portable modules, direct dependencies, mathematical requirement IDs and associated tests. Add a file only when it has a coherent scientific responsibility. Do not import `math/index.mjs` inside a module: import from the defining module instead. The barrel exports the public interface; clients may import individual public functions from it. The registry test detects cycles, unregistered modules, missing tests, and conflicting export names.

## 2. Mathematical contract

- Use ordinary arrays for vectors, row-major matrices, explicit `mu` in km³/s², km, km/s, km/s², seconds and radians. Document any exception (e.g. kg, N, m²/kg, SI density, POSIX UTC epoch milliseconds). No silent degree/radian or m/km conversion. `epoch` or `epochMs` must be explicit; elapsed `t` is seconds from the supplied epoch, not the machine clock.
- Define the reference frame, origin, axes, orientation, time system, central body and model parameters. A position translation is not a frame rotation, and a rotation of velocity is not a complete rotating-frame state transform. Never combine different epochs or frames without an explicit transformation. The existing educational ECI/ECEF and low-order ephemerides are not precision GCRF/ITRF/SPICE implementations.
- Do not make Earth constants an implicit assumption for portable two-body math. Earth-specific forces must request a matching profile. If a future problem requires new body ephemerides, use explicit provider and frame/time contracts; do not pretend the present Earth force service solves arbitrary multi-body dynamics. The current `sunEarthMoonGeometry` accepts a position provider in declared educational equatorial axes for geometry only; a precision ephemeris must supply its own verified frame/time conversions before being used for dynamics.
- Use pure, nonmutating functions where practical. Any service retaining state/cache must have explicit lifetime, configuration, and deterministic behavior. No DOM, ambient settings, clock, randomness, or network calls in math functions. Validate finite input, shape, physical domain and numerical conditioning. Distinguish an undefined angle (`null`) from zero, invalid inputs (documented errors) from unavailable propagation states (structured status), and nonunique targeting from infeasible targeting. Do not silently clamp invalid geometry or label old states with requested times. Use explicit resource limits for loops and sampling.
- Preserve current public names, units and semantics unless a documented approved breaking change is required. Add new functionality through focused exports; no speculative abstract base classes, plugin loaders or placeholder implementations. Keep legacy adapters separate from the pure engine. The two Cowell integrators are RK4 and PD78; other algorithms for distinct problems require their own documented scope.

## 3. Contribution workflow

1. Write a short requirements record with a unique domain prefix, mathematical purpose, source literature, applicability, inputs/outputs, singularities, numerical acceptance envelope, and independent validation plan. Reuse existing equations and IDs where equivalent rather than renumbering or rederiving unnecessarily.
2. Add a function to the most appropriate existing file, or create a new `.mjs` file inside its scientific subsystem under `math/` (e.g. `math/observations/` only when a real observation subsystem is implemented). Write clear JSDoc specifying units, reference frames and return/error semantics. Name functions after operations, not a milestone. Include equation comments immediately above substantive formulas; initially append new manuscript numbers and preserve permanent IDs. Existing derived or protected equations may have deferred source comments, explicitly tracked.
3. Export intended functions through `math/index.mjs`, add the module and direct dependencies to `docs/module-registry.json`. Do not re-export a competing name. If adding a module, include test filenames and requirement prefixes. Recheck the registry rather than extending an ad hoc list of files in test code.
4. Create purpose-named `_tests/<subject>.test.js`; independent Python or other reference code and fixture files stay in `_tests/`. Document input constants, algorithm, library versions, source/provenance, tolerances, and numerical convergence or reference uncertainty. Independently derive or compute expected values rather than obtaining them from the new implementation. Test normal cases, boundaries, invalid inputs, singularities, invariants, signed-time cases when applicable, frame consistency, nonmutation, convergence/order, and regression cases. A successful round trip alone is insufficient. Add known-defect tests before correcting existing production code.
5. Extend root `MATHEMATICS.md` with physical meaning, purpose, geometry, equations, symbol/units definitions, derivations where non-obvious, implementation references and scientific limitations. Use GitHub protected inline math `$` followed by a backtick-delimited TeX expression and a closing `$`; use fenced `math` blocks for matrices or multiline equations. Brace every complex subscript (including a star). Keep two comprehensive propagation examples unless the author requests additional ones. Do not put UI-change or milestone commentary in this manuscript.
6. Add or update `docs/traceability.json`: stable ID, equation number/label, implementation locations (path/function/line range/file SHA-256), verification tests and scoped status. When a file changes, refresh every impacted range and digest and check the manuscript references. Preserve the original archive digest and protected-file manifest. For independent legacy copies, record their exact locations and any intentional differences in assumptions. Do not invent line numbers.
7. Run the checks below and save a concise verification report with actual results, newly discovered defects, unresolved concerns, implementation decisions and reproducible commands. Scientific changes to protected files require explicit approval, a minimal diff, and an updated reviewed change allowlist; do not simply regenerate the original checksum manifest from modified files. Do not claim a release passed until the full website and strict scientific gates pass.

## 4. Required verification commands

From the repository root, using the recorded Node and Python dependencies:

```bash
node --test --test-concurrency=1 _tests/*.test.js
CONSTANTS=wgs84 node --test --test-concurrency=1 _tests/*.test.js
STRICT_SCIENCE=1 node --test _tests/scientific-regression.test.js
node --test _tests/module-contract.test.js _tests/source-integrity.test.js _tests/traceability.test.js _tests/markdown-math.test.js
python _tests/supplementary-reference.py --check
```

The original tests that select a profile read `CONSTANTS`; the new suites explicitly exercise both profiles. Regenerate all reference families touched by a contribution, not only supplementary fixtures. The previously failing legacy regressions are now mandatory and pass. Do not disable, remove, or mark them TODO. For Windows use the equivalent PowerShell environment variables. Optional `node _tests/render-math.js` requires MathJax 3; local syntax/render success does not guarantee live GitHub rendering. `_tests/browser-foundations.py` exercises native modules in isolation; full website interaction testing is separate.

## 5. Expansion roadmap (not implemented)

| Future domain | Suggested module boundary | Existing mathematical building blocks | New prerequisites / verification |
|---|---|---|---|
| Conjunction assessment | `math/conjunction/` | Propagators, relative states, numerical roots | Time of closest approach, covariance propagation/frame transforms, collision probability, independent encounter benchmarks |
| Three-body/cislunar navigation | `math/multibody/` | Vector/rotation algebra, RK stages, explicit epochs, geometry providers | Body ephemerides and time frames, inertial multi-body or CR3BP rotating equations, Jacobi invariant for CR3BP, reference trajectories |
| Interplanetary mission design | `math/transfers/` if needed | Arbitrary impulses, orbital elements, Kepler | Lambert including branch selection, ephemerides, patched conics or N-body dynamics, known transfer cases |
| Orbit determination | `math/estimation/` | State propagation, linear solvers, frame transforms | Measurement models, state sensitivities/covariances, robust least squares/filtering, synthetic and reference observations |
| Constellation design | `math/constellations/` | Elements, ground tracks, sampling | Phasing, coverage objectives, access/geometry, independent coverage fixtures |
| Launch windows and launch | `math/launch/` | Earth rotation, inertial/rotating frames, maneuvers | Site/trajectory constraints, finite thrust/mass dynamics, event handling, verified launch cases |
| Sensor geometry | `math/sensors/` | Vector rotations, line-of-sight geometry | Attitude frames, ellipsoid intersection, visibility/occultation, calibrated angular conventions |
| SATCOM | `math/communications/` | Range, geometry, trajectory samples | Station geodesy, antenna gain and link budgets, frequency/units, independent access and RF calculations |

Names are suggestions, not reserved directories or claimed functionality. Introduce a domain only when required. New time standards, state definitions, ephemeris interfaces, covariance representations or force integration capabilities should be formally specified and verified before dependent models are added. Keep model choices and actual scientific results separate from rendering and application/game logic.

## 6. Pull request acceptance checklist

- [ ] Scientific scope and assumptions documented; no unsupported functionality claimed.
- [ ] Original protected files unchanged, or explicitly authorized narrow exceptions reviewed.
- [ ] Public API and dependency graph valid; new functions reusable and explicit about units/frames.
- [ ] Independent references and automated tests run; all unexpected failures resolved.
- [ ] Numerical tolerances and validation domains recorded, known failures remain visible.
- [ ] Equation IDs, source comments, line ranges, checksums and test links synchronized.
- [ ] Manuscript math checked, technical wording clear, development notes recorded separately.
- [ ] Browser and release gates reported truthfully.


## Module documentation and current architecture

Read the root `ARCHITECTURE.md` for the current deployed/candidate distinction and adoption procedure. For each new portable module, create its adjacent `<name>.README.md` guide, documenting mathematical purpose, inputs/outputs, units, frames, assumptions, limitations, public functions, dependencies, equation IDs and verification. Register the guide path in `docs/module-registry.json`, and update it with every API change. All previously known legacy regression tests are now required; do not mark them TODO again.
