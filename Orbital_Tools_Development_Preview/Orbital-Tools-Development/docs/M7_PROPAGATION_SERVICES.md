# M7 — Propagation Services: Implementation and Verification Report

**Status:** Portable implementation delivered. Production activation, continuous Cowell event detection and full website browser acceptance remain open.

## 1. Scope and baseline

This milestone continues from `OTC_M6_Cowell_Propagation.zip`. The original source archive SHA-256 is `b7ba0d15a1dbbaadd2adabef19be73bb8a185cdb367cb3535cd3ce365517bd43`. The original 232 files remain unchanged. The service is a new portable module, not a replacement of the original website loader. The canonical root `MATHEMATICS.md` is revision 0.5, with 94 provisional equation groups and two existing comprehensive examples. No standalone numerical example has been added. The new test uses the permanent responsibility-based name `propagation-services.test.js`.

### New/changed development files

| Path | Change |
|---|---|
| `math/propagation/propagate.mjs` | New settings-independent service, direct/sampled propagation, directional cache, timestamped results, minimum-radius policies, physical acceleration |
| `math/index.mjs` | Export the new API |
| `_tests/propagation-services.test.js` | 56 new executable tests |
| `_tests/reference.py`, `_tests/reference-data.json` | Independent short arcs, spherical event cases, multi-orbit reference states; all previous fixture values unchanged |
| `_tests/scientific-regression.test.js` | Four additional explicitly failing legacy assertions using controlled failure injection |
| `_tests/source-integrity.test.js`, `_tests/traceability.test.js` | Permit new module and check its equation comments |
| `_tests/browser-foundations.py` | Extend isolated Chromium smoke test to sampled propagation |
| `MATHEMATICS.md`, `docs/traceability.json` | Add Equations (87)–(94) and legacy defect record; 104 total requirements, 94 numbered |
| `docs/M7_PROPAGATION_SERVICES.md`, `docs/m7-evidence/` | This report and raw evidence |

## 2. Portable API and design decisions

The public functions are `createPropagationService(initial, options)`, `propagateState(initial, t, options)`, `trajectorySampleStep`, and `sampleBracket`. The state `initial` has `r` in km, `v` in km/s and optional `t` in seconds from a supplied base epoch. The gravitational parameter `mu` and explicit epoch are required. The underlying physical options are identical to M6 (explicit Earth profile when perturbations are enabled, force flags, spacecraft properties, and UT1 offset). The service shallow-copies the supported flat configuration records and copies all state vectors. It does not depend on settings, a clock, or a mutable satellite identity. To change configuration create a new service. User callbacks are intentionally not accepted by the cached interface; use `propagateCowell` directly for stage callbacks.

`method` accepts `auto` (default), `kepler`, `elliptical`, `universal`, or `cowell`. Auto means Kepler when every force toggle is off and Cowell otherwise. An explicit Kepler method with enabled perturbations is rejected. `solver` accepts `PD78` or `RK4`. The Kepler dispatcher retains its M5 conic-domain behavior and can fall back to universal variables for near-parabolic bound orbits. The one-shot helper uses direct propagation unless the analytical sphere guard is required. `stateAt(t, {sampled: false})` also requests direct propagation; default sampled behavior only caches Cowell states or guarded Kepler arcs. Explicit Kepler remains direct in the absence of a surface risk. A service exposes `stateAt`, `trajectory` (preserves caller order), `cacheInfo`, `clearCache`, and `method`.

Returned fields: `r`, `v`, `a`, `t` (actual state time in seconds), `requestedT`, `epochMs` (actual state epoch in milliseconds), `status` (`ok` or `stopped`), `stop` (null or `{code,message}`), `method`, `formulation` (actual Kepler formulation when known), `solver` (null for Kepler), `source`, and `polynomialAcceleration` (null except interpolated states). The physical acceleration `a` is evaluated at the returned state and its actual epoch, not taken from the interpolating polynomial. The state and returned arrays are copies. Callers must check `status` and compare actual times before computing relative motion; a stopped state is not a state at the requested time.

Sampling uses Equation (87), the minimum of gravitational and crossing timescales, 192 nominal samples per circular period and optional `maxSampleStep` (seconds). This resolution rule is a heuristic, not a certified interpolation-error budget. `samplesPerOrbit` is an integer >=16. Each cache direction has a separate maximum node count (20,000 including initial node by default), and no extrapolation is allowed. Direct integration and sampled integration may give different finite-precision results. RK4 uses a fixed nominal step within each segment; restarting at the next node can change the nominal step. PD78 also restarts its adaptive controller at each segment. Service acceleration evaluations and callback copies introduce overhead; no speed or real-time frame-rate guarantee is made. Browser performance remains unverified.

Absolute epochs are computed using Equation (89). The cached trajectory may extend beyond a requested time to establish an interpolation bracket. If that speculative extension fails beyond the query, the service tries a direct advance to the query instead. A failed extension does not alter the other directional cache. RangeErrors from propagators are returned as stopped results; invalid inputs and other exceptions are not swallowed. The accepted-step callback records valid Cowell states for return on failure. A stopped node is not inserted into the cache as a completed sample.

## 3. Minimum-radius policy and limitations

`minRadius=0` (default) means a point-mass model; the M5 analytical radial collision guard remains active. A positive radius in km represents a spherical exclusion surface, not an ellipsoid, terrain, a physical atmospheric interface or an operational event locator. The initial state must be outside the sphere. No Earth radius is implicitly selected for a different central body.

For Kepler, screen nonradial conics using periapsis radius p/(1+e), with a relative 1e-10 margin; do not use that shortcut when the plane is unresolved. For possible intersection, the exact two-body energy relation gives a conservative speed upper bound outside the sphere, sqrt(v0²+2mu/Rmin). The safe-step policy restricts the analytical interval to at most half the radial clearance divided by this bound. The proof in exact arithmetic follows from path length >= radial clearance for any crossing and speed <= the bound until crossing. Near-surface propagation stops when clearance is no more than `surfaceTolerance` (default 1e-6 km, 1 mm). It does not interpolate across guarded arcs. Numerical tolerances, rounded invariant screening and accumulated propagation error prevent a formal no-crossing certificate in binary64. The guard can stop conservatively even for a tangential or outward state near the surface. It can also exhaust its sample budget. The result is a last available exterior state, not a localized exact event.

For Cowell, the M6 integrator checks stage and accepted endpoint radii; the service checks sampled and interpolated output positions. A crossing between checks can be missed, and a trial-stage crossing can cause early rejection. There is no continuous event localization, and no guaranteed first impact time. The legacy atmosphere/drag and eclipse models remain educational approximations. Continuous perturbed reentry, body intersection and eclipse detection are **open release considerations**. The caller must not interpret stopped-state timestamps as exact physical collision times. Backward integration with drag is not a guarantee of stable physical history reconstruction.

## 4. Independent reference verification

`_tests/reference.py` uses independent NumPy/SciPy calculations, with DOP853 at rtol=2.5e-14 and atol=1e-13. It does not import the production JavaScript. New fixtures: 40 short signed-time states and physical accelerations (two-body elliptical, hyperbolic, high-e, inclined J2; both constant profiles), 6 terminal spherical radius events (inbound elliptical in both directions and radial forward; both profiles), and 10 multi-orbit planar reference trajectories (24 requested times each, 1–5 periods, 5 representative page orbit types under both profiles). Multi-orbit initial states are constructed from independent planar conic expressions, not the JS element converter. These are representative orbit geometries, not actual browser render traces. Existing M6 rotating gravity fixtures also verify nonzero base epoch offsets. No external GMAT or modern ephemeris comparison was performed.

The 56 tests in `propagation-services.test.js` consist of 16 short-arc tests (each compares 5 sampled and direct states), 6 analytical surface tests, 6 rotating-gravity epoch tests, 8 service behavior/boundary tests, and 20 multi-orbit tests (24 requested times per test). The test file includes two direct backward inclined-J2 RK4 calls that correctly refuse the default step under the M6 safety rule; a separate direct call with maxStep=1 s passes the independent reference. The sampled RK4 calculations pass with 2,000 steps per nominal orbit in these tests. This is a meaningful distinction between direct and segmented integration and is not a hidden retry in production code.

Measured worst Euclidean errors across the tested sampled states:

| Case family | Position error (km) | Velocity error (km/s) | Acceptance budgets |
|---|---:|---:|---|
| Short signed-time cases | 1.5467189459495243e-8 | 4.1417484550047457e-10 | 1e-5 km, 1e-7 km/s |
| Multi-orbit cases | 1.9319533689990526e-6 | 1.4686062279067658e-9 | 1e-5 km, 1e-7 km/s |

Short-case physical accelerations agree within 1e-10 km/s². Results do not establish these accuracy levels universally. Long-arc worst position discrepancy is about 1.93 mm, not below 1 mm; this passes the explicit 1 cm M7 test budget. Interpolation error, reference numerical uncertainty, and integrated trajectory errors are combined in these comparisons. No claim is made that local integrator tolerances equal global trajectory error. The old original tests' stricter 1 mm page budgets still pass for the unchanged legacy engine; equivalent budgets for the new integrated production adapter need separate evaluation before activation.

The six guarded Kepler event tests compare against independent terminal event roots. Last exterior clearance is about 0.930–0.997 mm, with time differences about 0.298–0.575 microseconds for these selected inbound geometries. Full-revolution testing confirms that the guard does not simply check whether the endpoint is outside the sphere. No universal time accuracy is implied. A sampled Cowell radius test stopped at state time 239.1686913645003 s, and direct mode stopped at 236.9845531840689 s (initial state time 5 s, requested 1200 s). Those different stop times are expected: the last accepted steps depend on step selection. Both retain the last accepted exterior state and its actual epoch, not the requested epoch. They are not reported as event times.

## 5. Newly reproduced legacy defects

| Classification | Exact source | Finding and evidence | Correction |
|---|---|---|---|
| Confirmed Error | `math/propagation/propagate.js::cowell` lines 97–112 and `stateAt` lines 125–132 | A controlled injected forward integration failure returns the initial state at t=37 s with returned t=1000 s, and `stopped.t=0` (relative to the anchor). Reproduced in both profiles. | Return actual time and requested time separately; verify status before using the state. |
| Confirmed Error | `math/propagation/propagate.js::gridFor` lines 51–65; `extend` lines 68–79; `cowell` lines 104–112 | One shared `failed` flag prevents successful backward extension after a forward failure. Controlled injection reproduces in both profiles. | Separate directional lists, no cross-direction poisoning, no failed node committed. |
| Potential Concern | `math/propagation/propagate.js::gridFor` lines 51–65 | Cache key excludes satellite state/time values if the same object is mutated. Source inspection only; actual affected UI use not established. | Explicit copied initial state and immutable service configuration. |
| Potential Concern | Portable `propagate.mjs` | Continuous Cowell event detection and global interpolation error guarantees are not implemented. RK4 direct step guard can refuse a trajectory. | Maintain explicit stop status and documented limits; evaluate event policy and performance before release. |

The failure-injection test replaces only the function on a fresh in-memory math registry during the test. It intentionally simulates an integrator exception, not a specific physical crash. No original production source is modified. The four new legacy assertions are marked TODO in development and required in strict mode. The portable corrections are tested, but these defects remain unresolved in the active website. Along with the previous three defect families, the strict suite now exposes 16 failing assertions. The new unnumbered trace record is `SVC-STOP-LEGACY`.

## 6. Traceability and documentation

The manuscript now has 94 numbered equation groups, including sampling interval (87), signed bracket (88), epoch (89), periapsis screening (90), speed bound (91), signed propagation duration (92), guarded step (93), and physical vs polynomial acceleration (94). Each new equation has a source comment, exact repository-relative reference and associated test. The `traceability.test.js` checks source digests, function names, line ranges, numbering and comments. There are 104 records including unnumbered legacy audit entries. All previous equation numbers and two comprehensive examples remain intact. The new text explains the physical meaning and then the mathematical operation, with explicit units and limitations. Protected inline `$` + backtick math and braced subscripts follow the M6 convention. MathJax 3.2.1 rendered 558/558 expressions (103 display, 455 inline) locally. This does not prove hosted GitHub rendering. LaTeX/PDF remain pending.

## 7. Execution record

Node v22.16.0, Python 3.13, NumPy/SciPy versions recorded in the fixture file, isolated Chromium 144.0.7559.96. Raw logs are in `docs/m7-evidence/`.

| Verification | Outcome |
|---|---|
| New service suite | 56/56 passed |
| Combined suite, course environment | 414 passed, 16 TODO, 0 unexpected failures |
| Combined suite, WGS84 environment | 414 passed, 16 TODO, 0 unexpected failures |
| Strict legacy science | 56 passed, 16 failed (expected and required to fail until migration) |
| Independent fixture regeneration | Passed; all earlier fixture values unchanged |
| Traceability and math syntax | Passed |
| Local MathJax | 558/558 passed |
| Isolated Chromium native modules | Passed (positive/negative sample requests and existing APIs) |
| Full website browser interaction | Not run at M7; M2 local-server restriction remains unresolved |
| Original source integrity | Passed; original 232 files preserved |

Commands from repository root:

```bash
node --test _tests/propagation-services.test.js
python _tests/reference.py --check
CONSTANTS=course node --test --test-concurrency=1 _tests/*.test.js
CONSTANTS=wgs84 node --test --test-concurrency=1 _tests/*.test.js
STRICT_SCIENCE=1 node --test _tests/scientific-regression.test.js
node --test _tests/source-integrity.test.js _tests/traceability.test.js _tests/markdown-math.test.js
python _tests/browser-foundations.py
# Install mathjax-full 3.2.1 or set MATHJAX_MODULE to its installation path:
node _tests/render-math.js
```

The strict command intentionally exits nonzero until legacy integration resolves the defects. Run serially to avoid load-sensitive original timing benchmarks. The source-integrity test freezes original files during the portable pilot. When production integration is authorized it must be changed to protect non-math files while allowing explicitly reviewed math-only changes. Preserve historical evidence; do not replace failing legacy tests with relaxed criteria.

## 8. Next milestone — M8 relative motion

Use M4's full RIC angular velocity and M7's physical target acceleration to calculate exact relative states at a common successful epoch. Implement and test the CW closed form, state-transition matrix and transfer targeting, RMOE conversions, independent target/chase trajectories, rectilinear and curvilinear representations, and domain/singularity limits. CW applies to its circular-reference linearized model, not arbitrary conics. Do not subtract states at different actual times after a stop. The existing website interfaces, loaders and rendering code remain protected. Production integration remains a later explicit compatibility task; M7 is not a deployable replacement of the original math engine.
