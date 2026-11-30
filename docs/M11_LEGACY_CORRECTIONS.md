# Active mathematical corrections and module documentation

Scope: M11 initial correction step, based on the M10 accumulated archive. This is not final production migration. The user directed that the existing known legacy failures be fixed now and requested per-module guides and an architecture adoption guide. A narrow exception to protected page-specific math was made for `inertial-rendezvous-math.js`; no renderer, controls, animation, HTML, CSS or practice generator changed.

## Executed verification

Node v22.16.0. Serial test runner in course and WGS84 constant environments: **701 passing results, zero failures, zero TODOs** per run. The 18 old failures are ordinary mandatory assertions; their numerical thresholds were not weakened. Raw logs in `docs/legacy-correction-evidence/`. Original tests that do not consume `CONSTANTS` are not dual-profile tests simply because they ran twice. The GMAT harness still reports nine pending comparisons (not executed external comparisons). Reference data is unchanged; the existing fixture consumers ran, but full Python reference regeneration was not repeated for this correction step. Browser and hosted GitHub rendering were not tested in this step.

## Corrections

| Defect | Source | Correction and verified result |
|---|---|---|
| High-e RK4 | `math/propagation/cowell.js::propagate`, fixed-step branch | Resolve osculating periapsis and local timescales (Equations 84–86), using a 0.9 nominal safety factor in the classic adapter, fixed step and local guard. Both high-e tests pass: 969 steps, approximately 0.177 mm position error against existing DOP853 fixtures. |
| Orbital classification | `math/elements.js::elementsFromRv`, `rvFromElements` | Signed energy and scale-aware parabolic threshold; radial states explicitly reject undefined classical plane angles; parabolic reconstruction accepts semilatus rectum when a is nonfinite. Six previously failing assertions pass. Cartesian radial states themselves remain physically valid. |
| RIC | `math/relative-motion/exact.js::basisFromRv`, `relativeFromRv`, `chaseRvFromRic`, `relativeStateSats`, `chaseSatFromRic` | Include radial angular velocity from actual cross-track acceleration (Equation 35); apply full transport both directions. `propagate.js::accelerationAt` evaluates the selected force model at actual state time. The raw r/v-only basis remains a fixed-plane assumption unless acceleration is provided. The independent regression input now explicitly supplies acceleration from a separately evaluated gradient of the same J2 potential used to create the original finite-difference fixture. Expected relative states and tolerances are unchanged. Four failures pass. |
| Cache failure | `math/propagation/propagate.js::extend`, `cowell`, `stateAt` | Directional failure state, actual state time and requested time; preserve last valid state. Four tests pass. |
| Rendezvous | `tools/inertial-frame/inertial-rendezvous/inertial-rendezvous-math.js::flown`, `stateAt` | Apply actual planned final impulse and propagate actual chase state instead of substituting target state. Test scenario: 216.941806 km (course) and 216.941115 km (WGS84) arrival miss is preserved. Two tests pass. |

The source comments already added in the portable engine remain unchanged. Numbered legacy annotations and the complete PDF/Markdown coverage reconciliation are not complete. Traceability ranges and hashes for affected sources were updated and checked by `traceability.test.js` (218 records, 207 equations). The verification classifications of the six related legacy records refer to the tested corrections, not to every input or every function in those files.

## Orbital closure

New `_tests/orbital-closure.test.js` independently constructs initial periapsis states and computes the Kepler period for circular LEO, eccentric inclined, Molniya and inclined GEO cases under both constant profiles. Each of eight cases checks seven propagator paths in both time directions (112 state comparisons, each checking r and v). RK4 uses 2,000 steps per equivalent circular timescale; the fixed step is further limited near periapsis. The acceptance budgets are 1 mm and 1 μm/s for analytical paths, 1 cm and 10 μm/s for numerical paths. Maxima across those comparisons:

| Path | Position error (mm) | Velocity error (μm/s) |
|---|---:|---:|
| Portable elliptical | 0.00156 | 0.00131 |
| Portable universal | 0.00149 | 0.00133 |
| Classic Kepler | 0.00109 | 0.00091 |
| Portable RK4 | 1.039 | 0.873 |
| Portable PD78 | 0.159 | 0.133 |
| Classic RK4 | 0.640 | 0.539 |
| Classic PD78 | 0.157 | 0.131 |

These are unperturbed two-body tests, not universal error bounds. Portable RK4 exceeds the separate stricter 1 mm target slightly in this selected test; it satisfies the declared 1 cm closure budget. Perturbed states are not generally periodic after one Keplerian period.

## Compatibility evidence and change control

227 original files unchanged. Five original mathematical files corrected, original checksums retained in `Architecture_Source_Manifest.json`, new exact checksums in `approved-math-changes.json`. The integrity test checks the explicit five-path allowlist and both checksum sets. No other original files changed. All 15 page math loader sequences and both profiles pass the VM regression and in-memory foundation bridge. The original `tool-baseline.json` is preserved. `tool-baseline-corrected.json` is the current expected behavior, with 92 material scalar/key differences confined to the two J2 relative-motion snapshots (including duplicated rectilinear/curvilinear outputs). The original and corrected values are recorded in `legacy-correction-baseline-deltas.json`. This is an intentional physics change, not proof of live rendering compatibility.

## Documentation and next gates

20 adjacent portable module guides plus `math/index.README.md` index. Registry links and guide existence test; updated contributor instructions. Root `ARCHITECTURE.md` describes current dual interfaces and staged adoption for website and new applications. It does not claim the classic engine already uses the portable API.

Outstanding: final portable-to-classic integration, removal of hidden legacy DP45 and RKF45, continuous Cowell collision/event detection, stricter multi-orbit accuracy, live browser interactions, GMAT/precision ephemeris comparisons, hosted GitHub math rendering, exhaustive equation comments and final LaTeX/PDF. Original engineering baseline remains `docs/ARCHITECTURE.md` for historical reference; the root guide is current.
