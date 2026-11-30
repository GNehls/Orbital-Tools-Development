# M9 completion — Relative-motion maneuver design and NMC targeting

## Scope and decision record

This refinement completes the portable maneuver-planning scope of M9. The starting snapshot was `OTC_M9_Maneuvers_Transfers.zip`. The original source archive SHA-256 is recorded in `Architecture_Source_Manifest.json`. All original 232 files, including all tool, study, rendering, HTML and CSS files, remain unchanged. The active classic website has not been switched to these modules. M10 is Supplementary Orbital Mathematics; production integration is M11 and final mathematical documentation is M12.

Decisions delegated by the owner:

- The separately named course chase-element approximation uses `x_C = a_chase - a_tgt`, `C = a_chase e_chase`, `zmax ≈ a_chase θ`; θ is the angle between the two orbital angular momentum unit vectors. The existing target-radius element-difference mapping remains intact for compatibility; the state-based RMOEs remain the exact modal coordinates of the CW approximation. The chase-element mapping is not exact nonlinear relative motion. The plane angle uses atan2 of the cross-product magnitude and dot product, avoiding precision loss near zero.
- NMC phase 0°, 90°, 180°, 270° corresponds to bottom, front, top, back for bounded CW motion. The cross-track phase is independent. A requested phase with zero amplitude is undefined. For an already attained phase, the default coast is zero; `strictFuture` requests one full period.
- R-bar and V-bar hops are general signed axis-to-axis CW transfers with specified duration and optional arrival velocity. At half period a planar solution is deliberately selected by zero departure cross-track velocity if the initial cross-track position is zero; singular in-plane systems remain rejected rather than labeled impossible. No additional course-specific prescribed hop duration or burn pattern was assumed because none was provided.
- Partial inverse modal targeting retains the prior radial center unless a new center or phase is prescribed; an amplitude-only request chooses the closest admissible radial velocity at the fixed center. Cross-track amplitude targeting selects the nearest admissible cross-track velocity. This is a deterministic local choice, not a global minimum-delta-v solution. Full desired modes are checked against position continuity. Users can also specify a signed change in a modal parameter, at the burn epoch. A nonzero radial center gives in-track drift rather than a bounded NMC.
- Nonlinear preview uses actual simultaneous ECI states and the target's pre-burn RIC basis. Physical spacecraft parameters remain fixed in this preview; mass-dependent coast dynamics are handled by the existing maneuver execution and propulsion interfaces.

## Implementation and interface

| Module | Functions added | Responsibility |
|---|---|---|
| `math/relative-motion/rmoe.mjs` | `chaseOrbitCharacteristics`, `nextNmcPhase` | Course geometry and phase scheduling |
| `math/relative-motion/maneuvers.mjs` | `axisDeltaV`, `applyAxisBurn`, `planBurnAtTime`, `planBurnAtPhase` | Signed axis impulses and shared-time CW trajectory preview |
| same | `planNmcChange`, `planNmcDelta`, `planNmcChangeAtTime`, `planNmcChangeAtPhase` | Inverse modal targeting and scheduling |
| same | `planRBarHop`, `planVBarHop` | Axis-specific waypoint transfer with constrained planar branch |
| same | `previewRelativeImpulse` | Exact Cartesian velocity jump, new osculating elements, optional independently propagated nonlinear trajectories |

All functions are exported through the existing `math/index.mjs` star exports. No additional mathematical module or dependency was needed. Portable angles are radians, time is seconds, positions km and velocity/delta-v km/s. `planBurnAtTime` takes elapsed time from the provided relative state; `previewRelativeImpulse` takes absolute elapsed time on the two inertial services' common epoch axis. The latter returns separate actual statuses at every requested trajectory sample; `trajectory.complete` does not certify clearance or physical success. `planNmcChange` returns `position-mismatch`, `undefined-phase`, `impulse-budget`, or `target-residual` when its requested constraints are not met. Invalid arguments throw; callers must distinguish status from exception. Existing `planRmoeImpulse`, `targetOrbitImpulse`, Gauss targeting, waypoint sequences and propulsion functions remain available.

## Independent verification

`_tests/nmc-reference.py` generates and reproduces `_tests/nmc-reference.json` using NumPy and SciPy without importing the production JavaScript. It independently constructs the differential-equation matrix and evaluates its exponential, solves planar endpoint systems, uses independent spatial rotations for the plane-angle convention, and integrates separate target and chase trajectories under central gravity plus J2 using SciPy DOP853. The independent nonlinear relative rate uses explicit differentiation of the unit radial and angular-momentum vectors and the in-track cross product, not the production angular-velocity expression. Both constant profiles are included.

| Category | Tests |
|---|---:|
| Timed axis impulses versus matrix exponential: four phases, three axes, two profiles | 24 |
| R/V-bar hops versus independent planar solve: quarter, half and three-quarter periods, both directions and profiles | 24 |
| Course chase-radius plane angle versus independent rotations | 6 |
| Phase boundaries, inverse targeting, rule signs, future targeting, singular hop boundaries and exact timed impulse | 10 |
| Nonlinear J2 preview versus burn-sequence replay | 2 |
| Nonlinear J2 preview versus independent DOP853 and basis derivative | 2 |
| Total | 68 |

Observed maxima in selected independent comparison cases (Euclidean norms):

| Quantity | Maximum discrepancy |
|---|---:|
| CW position | 1.146e-12 km |
| CW velocity | 2.550e-16 km/s |
| Hop position endpoint residual | 5.696e-14 km |
| Hop impulse versus independent solve | 6.547e-17 km/s |
| Nonlinear preview position (includes inertial and relative samples) | 4.864e-10 km |
| Nonlinear preview velocity | 4.009e-13 km/s |

These are numerical agreement measurements for the selected mathematical models, not physical orbit prediction accuracy guarantees. The independent nonlinear tests enforce 1 mm position and 1 μm/s velocity error budgets; CW position and hop endpoint comparisons use their stated tighter test-specific budgets.

## Execution results

Node.js v22.16.0; Python NumPy/SciPy environment (SciPy 1.17.0); Chromium 144.0.7559.96; MathJax 3.2.1.

| Command/check | Actual result |
|---|---|
| `python _tests/nmc-reference.py --check` | Pass; 56 independent fixture cases reproduced |
| `node --test _tests/nmc-targeting.test.js` | 68 pass, 0 fail |
| `CONSTANTS=course node --test --test-concurrency=1 _tests/*.test.js` | 628 results: 610 pass, 18 known TODO, 0 unexpected failures |
| `CONSTANTS=wgs84 node --test --test-concurrency=1 _tests/*.test.js` | Same counts |
| `STRICT_SCIENCE=1 node --test _tests/scientific-regression.test.js` | 74 results: 56 pass, 18 failures, 0 TODO; expected legacy failures remain |
| `python _tests/browser-foundations.py` | Pass in isolated Chromium native-module harness; added phase-targeting and half-period V-bar hop checks |
| Documentation, traceability, source integrity | All three tests pass |
| `node _tests/render-math.js` with installed MathJax module path | 856/856 expressions rendered locally; 181 display and 675 inline |

Actual logs are in `docs/m9-nmc-evidence/`. The browser smoke test does not establish website rendering or interaction compatibility. The hosted GitHub renderer is not directly tested. The independent fixture script requires the existing Python numerical dependencies. The MathJax command requires `mathjax-full` version 3; set `MATHJAX_MODULE` to its installed directory if needed.

## Mathematical documentation

`MATHEMATICS.md` revision 0.8 now includes Chapter 15, Natural motion circumnavigation and relative maneuver targeting. It describes the six instantaneous conditions, target mean motion, six RMOEs, phase table, plane-angle approximation, timed and phase burns, inverse modal constraints, quick delta-v rules, R/V-bar hops, and nonlinear Cartesian reconstruction. All 159 earlier equation numbers are retained; Equations (160)–(169) add 10 new groups. The traceability matrix contains 180 records, and all 169 equation references and comments pass the automated check. Two comprehensive propagation examples are retained; no unrelated standalone examples are added.

## Remaining limitations and release gates

- The classical CW model assumes nearby relative motion about a circular unperturbed target. A bounded CW path is not necessarily an actual closed nonlinear orbit or safe circumnavigation. A geometric loop with frozen drift is not a propagated trajectory. Phase/amplitude rules can change other modal quantities.
- The inverse planner solves the stated single-impulse constraints at the specified burn location. It does not automatically search all possible future intersections, solve global maneuver optimization, handle arbitrary singular in-plane targeting through pseudoinverses, or produce nonlinear differential corrections. A rejected target may require changed timing or multiple burns. An arrival state with zero rotating-frame velocity is not a static nonzero radial perch.
- No continuous target keep-out-zone analysis, Lambert targeting or finite-thrust dynamics has been added. Continuous Cowell surface event detection and the stricter multi-orbit accuracy requirement remain outstanding from earlier milestones. No external operational ephemeris validation was performed.
- The 18 strict legacy failures remain; protected page math includes the rendezvous-state snapping defect requiring explicit approval for a narrow change. All production activation, full website interaction tests, hosted GitHub rendering, and final LaTeX/PDF reconciliation remain open.

## Change log

- Extended only the two existing portable relative-motion modules; retained prior public functions and source line locations. Updated their hashes in `docs/traceability.json`.
- Added purpose-named `_tests/nmc-targeting.test.js`, `_tests/nmc-reference.py`, `_tests/nmc-reference.json`; expanded the existing isolated browser test with new API calls.
- Added Chapter 15 and equation annotations (160)–(169), updated the architecture and traceability matrix, added this verification report and raw evidence.
- No original files modified and no UI/rendering modifications. This complete accumulated snapshot supersedes the earlier M9 archive; no manual merge is needed.
