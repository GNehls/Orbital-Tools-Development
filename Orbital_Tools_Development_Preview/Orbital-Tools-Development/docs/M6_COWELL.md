# M6 — Cowell numerical propagation and force-model verification

**Development milestone report — revision 1.0**

## 1. Scope and baseline

Continues `OTC_M5_Kepler_Propagation.zip` (304 files). The portable, settings-independent API now exports `integrators.mjs`, `forces.mjs` and `cowell.mjs`. The three modules are new; the original website still executes its classic JavaScript. All 232 original files remain frozen against `docs/Architecture_Source_Manifest.json`. No visualization, tool, study, rendering, HTML, CSS, classic mathematical implementation or original loader has been altered. Native-module activation and removal of the two unwanted classic solvers remain pending. The final deliverable will be a single integrated repository, not independent milestone installations.

## 2. Implementation and engineering decisions

| Module | Responsibilities |
|---|---|
| `math/propagation/integrators.mjs` | Immutable RK4 and Prince–Dormand RK8(7)13M coefficient tables; generic explicit Runge–Kutta stages; embedded error estimate; component-scaled error; step factor. |
| `math/propagation/forces.mjs` | Central gravity; J2/J3/J4; C22/S22; piecewise exponential atmosphere; drag; differential Sun/Moon gravity; cylindrical shadow and radiation pressure; approximate Sun/Moon series; combined acceleration. |
| `math/propagation/cowell.mjs` | Cartesian differential equation; fixed and adaptive step policies; forward and backward propagation; explicit epoch; minimum-radius stage checks; error and step-budget diagnostics. |

The portable integrator enumeration contains only `RK4` and `PD78`. RK4 has four stages and no embedded estimate. PD78 uses 13 stages, keeps the eighth-order estimate, uses the seventh-order result for an error difference and applies an eighth-root step controller. No first-same-as-last reuse is claimed. Both position and velocity have separate absolute tolerances (default 1e-12 km and 1e-12 km/s) and a dimensionless relative tolerance (default 1e-12). These defaults are local controller settings, not guaranteed final-state errors. The default RK4 `stepsPerOrbit=1000` now specifies resolution of the equivalent local/periapsis timescale, rather than the actual period. The resulting grid is fixed over the requested interval. If its resolution becomes inadequate, propagation throws instead of silently changing RK4 to an adaptive method. The caller may retry with a smaller `maxStep`. PD78 also caps steps using the local dynamical time. These time-scale caps are engineering heuristics, not rigorous error bounds.

An explicit epoch is required even for time-independent central gravity to maintain a uniform portable API. The central gravitational parameter is explicit. If any optional perturbation is enabled, an explicit matching Earth profile is required; the Earth models are not implicitly applied to other bodies. Spacecraft defaults (Cd 2.2, Cr 1.3, area/mass 0.01 m²/kg, mean solar activity) retain the original numerical values. The six toggles cover seven optional acceleration terms because J3/J4 are enabled together. Numerical third-body evaluation avoids cancellation for spacecraft radius/body distance at most 0.1, using an algebraically equivalent factored expression. For larger ratios it evaluates the direct differential acceleration.

The portable code uses the existing educational gravity coefficients, density table, approximate Sun/Moon series, and cylindrical shadow geometry rather than introducing new environmental models. The C22/S22 term rotates vectors using the M4 GMST model. Atmospheric corotation continues to use the explicit profile spin rate. The original profile amplitude/phase convention is retained; an explicit C22/S22 pair is also supported.

## 3. Executed verification

Node.js 22.16.0; Python, NumPy, SciPy and mpmath; Chromium 144.0.7559.96; local MathJax 3.2.1 with base and AMS packages. Raw evidence is in `docs/m6-evidence/`.

| Check | Result |
|---|---|
| New `cowell-integration.test.js` | 97/97 passed |
| RK4 rooted-tree conditions through order 4 | 8/8, largest absolute residual 1.11e-16 |
| PD78 retained solution conditions through order 8 | 200/200, largest absolute residual 1.83e-15 |
| PD78 embedded solution conditions through order 7 | 85/85, largest absolute residual 2.78e-16 |
| Both constant-environment serial suites | 358 pass, 12 TODO, zero unexpected failures (370 results each) |
| Strict legacy science | 56 pass, 12 fail (expected; exit 1) |
| Independent fixture regeneration | Passed; all M5 fixture keys/values preserved |
| Worked example stage replay | Passed against 60-digit arithmetic |
| Isolated Chromium native-module test | Passed; not actual website/loader acceptance |
| Markdown syntax / local MathJax | Passed; 95 display and 428 inline expressions, 523 total |
| Traceability | 95 records, 86 numbered equation groups; exact source ranges/hashes and comments checked |
| Original source integrity | 232/232 original files unchanged |

The rooted-tree conditions are the algebraic conditions for the Taylor expansion of an explicit Runge–Kutta method. The test generates the rooted trees independently, checks each elementary weight against its exact theoretical coefficient, and uses an absolute numerical tolerance of 2e-13. In addition, a nonlinear nonautonomous differential equation with a known exact solution verifies convergence as step size decreases. This verifies the supplied coefficient order in the tested floating-point tolerance; it does not establish a global error guarantee for all possible equations. The tableau is inherited from the original repository and consistent with the RK8(7)13M pair in Prince and Dormand, *High order embedded Runge-Kutta formulae*, J. Comput. Appl. Math. 7 (1981), 67–75. An independently available table is at https://ponio.readthedocs.io/en/latest/api/algorithm/list_alg_erk.html. No claim is made of a full primary-paper review.

### 3.1 Independent force and trajectory verification

The existing `_tests/reference.py` now generates a `cowell` section. It does not import the JavaScript engine. It uses complex-step derivatives of gravitational potentials, independently generated Legendre polynomials, SciPy rotation matrices, SI calculations of drag and radiation, and 60-digit direct differential gravity for the isolated third-body values. Independently evaluated ephemeris expressions use the same specified approximation coefficients. The latter test checks arithmetic and geometry, not physical fidelity to an external ephemeris. Six independent acceleration fixtures (three geometries per profile), three epoch checks, and 16 perturbed reference trajectories (eight per profile) were added. Both integrators were tested against all 16 perturbed trajectories and all 26 previous two-body trajectory fixtures. The test also covers a tiny tidal acceleration, near-body branch, zero relative air velocity, eclipse geometry, invalid inputs, rejection, time direction and step limits.

The reference trajectories use SciPy DOP853 at rtol 2.5e-14, atol 1e-13, with a second computation at rtol 1.1e-13, atol 1e-12. The tolerance cross-check is recorded for each perturbed case. Acceptance for the new test trajectories was 1e-4 km and 1e-7 km/s for RK4 (0.1 m and 0.1 mm/s), and 1e-5 km and 1e-8 km/s for PD78 (1 cm and 10 μm/s). These are test-specific budgets, not universal error guarantees. The selected perturbation integrations are short scenarios; density and eclipse discontinuity/event convergence is not certified. The test tolerances are explicit in `cowell-integration.test.js`.

### 3.2 Confirmed high-eccentricity defect

Original `math/propagation/cowell.js::propagate` uses an ellipse period to select fixed steps (lines 92–108); the legacy regression still fails. For initial radius 7000 km, eccentricity 0.99 and 3600 s forward propagation, the portable result is compared against the earlier independent DOP853 fixture. The WGS84 results are:

| Method | Accepted | Rejected | Position error (km) | Velocity error (km/s) |
|---|---:|---:|---:|---:|
| Original RK4 | 1 | 0 | 14247.623851632 | 5.781177504 |
| Portable RK4 | 872 | 0 | 2.698841072366e-7 | 9.247302997449e-11 |
| Portable PD78 | 31 | 1 | 6.501328705752e-10 | 2.642345725934e-13 |

The new fixed-step policy is in `math/propagation/cowell.mjs::dynamicalTime`, `periapsisTime`, and `propagateCowell`, Equations (83)–(86). The specific defect is corrected in the portable implementation, not yet in production. The old scientific regression tests remain untouched and strict mode continues to fail on 12 original assertions.

### 3.3 Shared numerical worked example

Initial position (7000, 0, 0) km, velocity (0, 8, 0) km/s, mu=398600.4418 km³/s², duration 1800 s, no perturbations. The same problem as M5 is solved using both integrators. The manuscript includes all 4 RK4 and 13 PD78 stages for their first step, actual trial errors and the final comparison. The independent `_tests/cowell-example.py` parses the original frozen rational coefficient arrays as input data without executing the legacy solver; it replays the measured numerical step schedule with 60-digit arithmetic and compares all stage slopes and trial states. It independently solves the elliptical Kepler equation and reconstructs the final state geometrically. This validates stage arithmetic and compares the final states to an independent physical answer; the schedule itself is from the portable integrator.

| Method | Accepted steps | Rejected trials | Derivative evaluations | Position error (km) | Velocity error (km/s) |
|---|---:|---:|---:|---:|---:|
| RK4 | 328 | 0 | 1312 | 2.4160836234e-7 | 2.8513934077e-10 |
| PD78 | 15 | 1 | 208 | 2.1014113047e-9 | 1.5849874027e-12 |

The maximum absolute stage replay differences were below 1e-14 in their respective component units. The number of function evaluations is not a universal runtime comparison. The exact error values are specific to this binary64 computation and its settings.

## 4. Audit classifications and limitations

| Finding | Status | Scope / action |
|---|---|---|
| RK4 stage weights and order | Confirmed Correct | Order conditions, analytic convergence, trajectory tests. |
| PD78 embedded pair and error-controller arithmetic | Confirmed Correct | Order conditions and tested adaptive integration; no universal accuracy guarantee. |
| Legacy period-only RK4 step choice | Confirmed Error | Portable counterpart corrected; activate and rerun strict regression during integration. |
| Portable local/periapsis step guard | Confirmed Correct in tested scope | Conservative policy; may reject valid rapidly changing or near-radial scenarios, which can require smaller steps or different integrator. |
| Zonal and sectoral acceleration signs, SI drag/SRP conversion and differential gravity | Confirmed Correct in tested scope | Independently checked mathematical expressions; broader conditioning not certified. |
| Approximate Sun/Moon series | Potential Concern | Arithmetic reproduced; physical accuracy and date range not checked against modern ephemerides; inherited simplified frame/time convention and rounded lunar obliquity coefficients. |
| Piecewise atmosphere | Potential Concern | Simplified, extrapolates highest row; discontinuities at table boundaries; no physical atmosphere validation. |
| Cylindrical eclipse and stage radius checks | Potential Concern | No penumbra or continuous event root detection. A step can cross a boundary between evaluations. M7 must define collision/reentry policy; discontinuous-force trajectories need separate event/convergence verification. |
| Near singular states and extreme scales | Unverified beyond tested cases | Finite arithmetic and step budget may reject the request; no claim of collision-passage support. |
| GMAT comparison | Unverified | Original nine fixtures still await external reference results. |
| Full browser interaction / actual loader migration | Unverified | Isolated native-module execution passed, actual website browser gate remains open. |

The RIC and conic defects from earlier milestones remain active in the untouched legacy engine. The portable equivalents have passed dedicated tests in M4. No changes to visualizers or protected application files are authorized. If the eventual compatibility or scientific integration requires modifying a protected file, identify the exact mathematical change and obtain approval first.

## 5. Manuscript and GitHub rendering

The root `MATHEMATICS.md` now contains 86 equation groups and two shared worked examples (both Kepler formulations, then RK4/PD78). Equations 1–65 and their permanent IDs are retained; new equations 66–86 have direct source comments and verified exact ranges. New test `cowell-integration.test.js` is referenced for the new groups. The draft is not a final completeness claim; the complete legacy equation coverage, final numbering, PDF/LaTeX and global traceability remain for reconciliation.

The user's inline math errors are addressed in this accumulated manuscript, not a separate M5 revision. Star subscripts now have braces (`V_{*}`, `T_{*}`, `n_{*}`, `P_{*}`), escaped underscores are disallowed in inline TeX, and inline math uses GitHub's documented dollar-plus-backtick delimiter to prevent Markdown emphasis from interfering with TeX. Multiline formulas retain fenced `math` blocks. Unsupported `operatorname` and `boldsymbol` are avoided. Source: https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/writing-mathematical-expressions. Static tests and actual local MathJax conversion of every extracted expression passed. This does not exercise GitHub's hosted Markdown parser, sanitizer, or page layout; direct hosted rendering remains a release gate. The final document should use plain language before technical symbols and retain only the two comprehensive examples.

## 6. Reproduce verification

From the repository root, using the existing Python reference dependencies in `_tests/requirements-reference.txt`:

```sh
node --test _tests/cowell-integration.test.js
python _tests/reference.py --check
python _tests/cowell-example.py
CONSTANTS=course node --test --test-concurrency=1 _tests/*.test.js
CONSTANTS=wgs84 node --test --test-concurrency=1 _tests/*.test.js
STRICT_SCIENCE=1 node --test _tests/scientific-regression.test.js
```

The last command intentionally fails against the legacy engine at this milestone. Run the serial suites to avoid load-sensitive legacy benchmark failures. The optional isolated Chromium pilot is `python _tests/browser-foundations.py` (requires Playwright and Chromium). The optional local math render check is `MATHJAX_MODULE=/path/to/mathjax-full node _tests/render-math.js` (MathJax 3).

## 7. Change log and next milestone

Added three portable math modules, `cowell-integration.test.js`, `cowell-example.py`, this report and evidence. Expanded `math/index.mjs`, independent reference generator and data, isolated browser pilot, source-integrity allowlist, manuscript checks, renderer, traceability registry and its tests. Extended `MATHEMATICS.md` and protected inline math throughout. All existing reference data from M5 remains semantically identical. All original 232 files remain byte-for-byte unchanged. Production activation and actual removal of hidden DP45/RKF45 are pending.

M7 will develop propagation services: dispatch, signed trajectory sampling, acceleration coupling, interpolation, cache semantics, termination and failure metadata. M8 then connects general RIC transformations to the appropriate instantaneous target acceleration. The full browser compatibility gate and final scientific release gate remain open. No user installation or manual merge is required now.
