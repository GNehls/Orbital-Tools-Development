# M8 — Relative motion: implementation and verification report

**Development snapshot:** M8, manuscript revision 0.6. Continues the M7 archive. The new modules are portable, tested, and not yet connected to the original website. Original archive SHA-256 `b7ba0d15a1dbbaadd2adabef19be73bb8a185cdb367cb3535cd3ce365517bd43`. No original file was edited. All original tests are retained; new test files use purpose-based names.

## 1. Scope and architecture

| File | Responsibility |
|---|---|
| `math/relative-motion/cw.mjs` | Circular mean motion, CW derivative, closed-form STM, stable trigonometric evaluation, endpoint targeting, impulse update |
| `math/relative-motion/exact.mjs` | Rectilinear/curvilinear position and rate transformations, nonlinear relative-state service, inverse construction, circular-reference CW service and ECI reconstruction |
| `math/relative-motion/rmoe.mjs` | Course modal coordinates, trajectory sampling, drift, phase, burn rules, motion naming, COE approximation and inverse, simple element differences |
| `math/index.mjs` | Exports the three new modules, with no global browser settings |
| `_tests/relative-dynamics.test.js` | New portable scientific and boundary tests |
| `_tests/reference.py` and `reference-data.json` | Independent SciPy/NumPy relative-motion fixtures, appended without replacing existing fixture values |
| `_tests/traceability.test.js`, `_tests/source-integrity.test.js` | Extend coverage to the three new modules; original-file protection is unchanged |
| `_tests/browser-foundations.py` | Isolated native-module smoke check extended to both relative services |
| `MATHEMATICS.md`, `docs/traceability.json` | Accumulated manuscript and mathematical source mapping |
| `docs/m8-evidence/` | Actual execution logs, including strict legacy failures |

The new APIs use km, s, km/s, and radians. Each RIC state is `[x,y,z,xdot,ydot,zdot]`. The target-centered frame is constructed by the M4 functions using the M7 service's instantaneous physical acceleration. CW and nonlinear relative models are intentionally different paths:

- `createCwMotionService` validates that the initial target is nonradial, bound and circular within a numerical eccentricity tolerance (default 1e-10, allowed up to 1e-6), and refuses enabled perturbations. It predicts a rectilinear state using CW, then reconstructs an ECI chase state using the propagated reference and the inverse RIC transformation. A slightly noncircular state accepted within tolerance is still an approximation. No independent chase orbit or chase collision guarantee is implied. `cwPropagate` itself accepts an explicit positive mean motion, since it is a mathematical solution of the idealized equations.
- `createRelativeMotionService` uses two M7 propagation services with separate physical settings. It defaults to direct propagation and combines only successful states with equal actual time and absolute epoch. The caller is responsible for a common inertial reference frame and compatible model/time conventions. Optional sampled queries return a physical force acceleration; that acceleration is not necessarily the derivative of the sampled polynomial velocity. Do not treat interpolated rates as an exact derivative of a separately interpolated frame. A radial target has no orbital plane and RIC is undefined.
- The rectilinear coordinate is a projection of the separation vector; curvilinear coordinates are radius difference plus arcs scaled by the target radius. They are not an orthonormal coordinate rotation. Physical range comes from the inertial separation, not the curvilinear vector norm. Longitude uses the principal `atan2` branch; there is no unwrapping. Poles and the central origin are singular, and near-pole directions with projected/total radius no greater than 32 machine epsilons are rejected. The inverse requires a positive chase radius, principal longitude, and latitude strictly between the poles.

The course COE-to-RMOE map remains a first-order approximate relationship intended for circular references and nearby elliptical chases. The new near-equatorial branch uses `atan2` of the projected normal magnitude and normal dot product rather than the legacy `asin`, and explicitly rejects opposing planes instead of clamping extreme tilts. Undefined modal phase is null only for zero amplitude in the portable interface, rather than the legacy 1e-9 km display threshold. The inverse COE-difference helper rejects invalid inclination rather than clamping. These are deliberately documented API decisions; the legacy UI behavior needs a compatibility adapter and must not be changed implicitly. The course naming tolerance is retained and never changes the physical state.

## 2. Numerical methods and independent references

### 2.1 CW and STM

The reference is SciPy `expm` applied to the constant linear system for `[x,y,z,xdot/n,ydot/n,zdot/n]` as a function of dimensionless time `q=n*t`. It does not evaluate the production trigonometric closed form. The result is transformed back to dimensional state components. The 32 fixtures cover two radii (7,000 km and 42,164 km), both constant profiles, and eight time angles including zero, near zero, negative, half/full period and more than two revolutions. Tests compare the full scaled matrix, propagated states, backward round trips, RMOE solution and phase advance, and unique endpoint targeting where applicable. The dimensionless matrix tolerance is 2e-11 times the larger of one and the magnitude of the reference entry. CW state position tolerance is 1e-9 km and velocity tolerance is 1e-12 km/s. These are controlled linear-model accuracy checks, not claims of physical accuracy relative to nonlinear dynamics.

At near-zero time the implementation evaluates `1-cos(q)` by the half-angle identity and `sin(q)-q` by a short Taylor series. This prevents unnecessary cancellation. At a singular or nearly singular targeting time, a normalized in-plane determinant threshold and a cross-track sine threshold reject unsafe inversions. The selected thresholds (1e-10 dimensionless, 1e-9 km compatibility tolerance) are engineering heuristics, not complete condition-number estimates. The cross-track solver distinguishes unique, nonunique/compatible, and unreachable cases within these thresholds. The in-plane solver refuses singular or poorly conditioned blocks without attempting a pseudoinverse; this is not a general optimization or optimal maneuver algorithm. No infinite-horizon accuracy claim is made.

### 2.2 Nonlinear reference geometry and relative rates

For each profile and for central gravity alone and J2, independent DOP853 integrates both spacecraft at four times (-600, 0, 37.5, 800 s), giving 16 cases. SciPy/NumPy constructs the RIC basis and projects the differences. Rates are calculated using a five-point central finite difference of the relative positions, repeated with 0.2 s and 0.1 s difference increments as a sensitivity check. This is independent of the analytic angular-velocity correction used by the production frame function. The curvilinear oracle uses `arcsin` latitude rather than the portable `atan2` expression. The rate comparisons include both forward and inverse transforms, and the perturbed cases also test sampled state retrieval using wider sample-specific budgets. Tested direct budgets are 1e-6 km (1 mm) and 1e-9 km/s (1 micrometer/s), with vector norms.

| Maximum discrepancy against direct oracle (16 cases) | km or km/s | Converted |
|---|---:|---:|
| Rectilinear position | 2.911120209793372e-11 km | 0.0292 micrometers |
| Rectilinear rate | 4.175516664386548e-12 km/s | 0.00418 micrometers/s |
| Curvilinear position | 2.979675004639734e-11 km | 0.0298 micrometers |
| Curvilinear rate | 8.338007441932826e-12 km/s | 0.00834 micrometers/s |

The very small position differences are observed agreement of numerical implementations under a common idealized force model, not certified physical position accuracy. Finite-difference uncertainty, double precision and force-model assumptions limit interpretation. The independently differentiated RIC basis and trajectory comparisons establish the corrected radial angular-velocity contribution in the portable pipeline. Original `exact.js` still omits it, and remains unchanged.

### 2.3 Model approximation and course element map

The independent oracle creates a circular target and a chase with initial relative offsets and velocities scaled by 1, 0.1 and 0.01. It propagates the spacecraft independently for 1,000 seconds under central gravity. The CW reference is a matrix exponential. The resulting CW-versus-nonlinear position discrepancies for WGS84 are 0.0475165518 km, 0.000476242337 km and 0.00000476350386 km. Approximately 47.5 m, 0.476 m and 4.76 mm. Each tenfold reduction decreases the error by about 100; that is consistent with a first-order approximation for this controlled case, not a universal error envelope. A passing test of the closed form cannot establish that it accurately models large separations or eccentric targets.

The 18 course COE mapping cases use independent SciPy Euler rotations to construct the inertial Cartesian states for prograde equatorial, inclined and retrograde equatorial references, and three scales of small element differences in both profiles. The predicted modal state agrees with the exact relative initial state within a scale-dependent second-order budget. Largest position discrepancy is 0.001305258833 km (about 1.305 m) at the largest tested perturbation scale, and largest rate discrepancy is 8.285249869e-7 km/s. Modal round-trip agreement is tested separately; a good approximate map inverse does not establish exact orbital-state equivalence. Large differences, the near-equatorial branch boundary and arbitrary node representations still require further tests. The COE mapping is not supported for hyperbolic, parabolic or radial target geometries. Those geometries can instead use the general nonlinear relative service when the target plane is defined.

## 3. Test coverage and results

| New test family | Count | Result |
|---|---:|---|
| CW matrix exponential, state, modal and targeting | 32 | Pass |
| Nonlinear relative state, rate, range and inverse | 16 | Pass |
| COE-to-RMOE approximation and modal inverse | 18 | Pass |
| CW shrinking-offset physical-model comparisons | 2 | Pass |
| CW singular targeting, derivative, tiny angle and burn | 1 | Pass |
| Curvilinear boundaries, variable radius and arc geometry | 1 | Pass |
| Epoch mismatch, propagation failure, radial target and trajectory order | 1 | Pass |
| RMOE phase, drift, loop, sampling, classification and course rules | 1 | Pass |
| CW service and independent circular ECI reconstruction | 1 | Pass |
| Element-difference wrapping and invalid geometry | 1 | Pass |
| **Total new portable cases** | **74** | **74 passed** |

These test cases comprise multiple assertions. Each case in the new suite is a Node test result. Existing legacy test files themselves contain many internal assertions. Both full serial environments yield 504 results, 488 passing and 16 known failing TODOs; zero unexpected failures. Strict legacy mode still yields 56 passes and 16 failures as required; those failures are not counted as scientific successes. The new suite does not remove or relax legacy defect checks. Earlier fixture keys and values were verified unchanged after appending the new `relative` section (32 CW, 16 nonlinear, 18 mapping and 6 linearization records). Full independent fixture regeneration (`--check`) passed. No new legacy defect was classified as confirmed in this milestone.

## 4. Audit status and remaining compatibility issues

| Finding | Classification | Evidence / recommended action |
|---|---|---|
| CW analytical solution and STM | Confirmed Correct within tested linear model | Matrix exponential, stable trigonometric checks, forward/backward and targeting tests. Retain separate physical applicability limits. |
| General RIC angular rate and state transport | Confirmed Correct in portable tested pipeline; legacy Confirmed Error remains | M4/M7 corrected formulas now coupled to instantaneous acceleration; nonlinear derivative reference. Connect math-only adapter, then run strict tests. |
| Curvilinear conversion | Confirmed Correct in nonsingular tested chart | Five-point independent reference and inverse tests. Unwrapped angles and pole coordinates not provided. |
| Course COE mapping | Confirmed Correct for the stated first-order formulas in tested small-difference cases; Potential Concern beyond that envelope | Separate model approximation from numerical error; test switch boundary, arbitrary representations, and degree-based adapter. |
| Targeting singularity heuristics | Potential Concern | No full condition estimator or pseudoinverse. Do not describe all near-singular cases as mathematically unreachable. |
| Original UI semantics | Unverified after migration | The website still runs original code. Preserve degree-based phases, `Float64Array` return shapes, labels, clipping, and `OrbitMath.rpo` naming/metadata through a dedicated adapter. Portable validation rules must not inadvertently break user controls. |
| CW applied to curvilinear states | Potential Concern if used beyond small separations | CW equations derived in straight RIC; direct use of arc coordinates is only first-order equivalent. The original explorer's nonlinear NMC annotation uses displayed relative states (including curvilinear when selected) as a CW shape descriptor; this is an approximation, not a nonlinear orbit. UI remains protected. |
| Continuous collision and eclipse events, strict multi-orbit position budget, external ephemerides | Previously open | M6/M7 limitations unchanged. |
| Full website and hosted Markdown rendering | Unverified | Isolated browser native-module checks and local MathJax are not substitutes. M2 browser navigation restriction remains open. |

## 5. Manuscript revisions and traceability

The manuscript now includes explicit numerical integration before Section 9.1, renames Section 9.2 to Numerical integration with Runge–Kutta methods, and Section 9.4 to Central gravity and accelerations due to perturbations. Section 11 explains relative motion in the following order: ECI and RIC geometry, physical meaning and assumptions of CW, derivation from differential gravity and rotating-frame acceleration, solution and STM, rendezvous targeting, rectilinear/curvilinear geometry and their rates, nonlinear propagation, RMOEs, element mapping, trajectory names, element differences, model workflow, and verification. No new standalone numerical example was added. Existing equations (1)–(94) retain their numbering. Equations (95)–(130) are 36 new numbered groups. Every new group has an `@eq` source annotation and verified implementation ranges, corresponding tests, and active legacy references (or a protected caller reference). Derived intermediate expressions in the CW explanation are explanatory steps leading to (96), not separate coded algorithms. The matrix has 140 records total. Local static math checks and MathJax 3.2.1 pass all 709 expressions (142 display, 567 inline), using protected inline notation, braced subscripts, math fences, and avoiding prohibited macros. Direct hosted GitHub rendering remains unverified. Final LaTeX/PDF compilation remains M11 work.

## 6. Reproducibility and evidence

Node 22.16.0; Python, NumPy and SciPy versions are recorded in `reference-data.json`; isolated Chromium 144.0.7559.96. Commands from repository root:

```bash
node --test _tests/relative-dynamics.test.js
python _tests/reference.py --check
CONSTANTS=course node --test --test-concurrency=1 _tests/*.test.js
CONSTANTS=wgs84 node --test --test-concurrency=1 _tests/*.test.js
STRICT_SCIENCE=1 node --test _tests/scientific-regression.test.js
node --test _tests/traceability.test.js _tests/source-integrity.test.js _tests/markdown-math.test.js
python _tests/browser-foundations.py
node _tests/render-math.js
```

Use the reference requirements file for Python dependencies, and MathJax 3.2.1 (`mathjax-full`) for local math rendering. The strict science command intentionally exits nonzero at M8. Run serially because an original timing benchmark is load-sensitive. Raw logs are in `docs/m8-evidence/`. Isolated Chromium native module check passed for CW reconstruction, a curvilinear relative query and the previous APIs. It did not load the actual website. The source-integrity test freezes all 232 original files and permits only the named portable modules, new root manuscript, and verification/documentation additions.

## 7. Next milestone

M9: inventory supporting orbital mathematics, including maneuvers, secular/averaged perturbation models, ground tracks, practice calculations, and tool-specific relative maneuver planning. Maintain the user-protected visualization boundary. A later integration milestone must reconcile interfaces, eliminate the unwanted legacy numerical integrators, correct the active legacy defects, preserve regression-sensitive UI semantics, and address browser acceptance before release. The accumulated M8 archive is a development snapshot; do not deploy it as a completed mathematical replacement. No installation or merging is required now.
