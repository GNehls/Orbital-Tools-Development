# M11C — Consolidated scientific audit and verification

## Scope and baseline

Remote `development` commit `9152d955326961efe62a2e68375366a92ea5e09b`; exact baseline Git tree `8726c0bfd9e6ad01835cd9be58e17bf73f9f72eb`. The native-module architecture, original visual design and course-specific educational models remain the baseline. No remote changes were made. Tool capability restrictions and the local Three.js dependency are deferred. This is a cumulative scientific update after M11C.1, not certification of arbitrary trajectories or of the hosted website.

## Findings and corrections

| Classification before correction | Finding | Resolution and evidence | Remaining applicability limits |
|---|---|---|---|
| Confirmed Error | Sample-only spherical checks can miss interior numerical excursions | Equations 212–213; `exteriorHermiteSegment`, `createCowellStepper`, `createPropagationService`; exterior quintic convex-hull test, trial halving, last accepted state and actual time. Tests use synthetic interior crossings, grazing ellipse, signed-time radial and elliptic references. | Sufficient interpolant condition, not a rigorous enclosure of the exact ODE. Can stop conservatively; no exact collision time or eclipse event detection. Point-mass default has no physical surface. |
| Confirmed Error | App trajectory cache key omitted initial state; stale state possible after mutation | `app/trajectory.mjs::gridFor`; include r, v, t, force and spacecraft inputs, epoch and solver in key. Directional node budget; preserve refined stop state and retry only inside failed speculative arc. Existing cache regression and scientific stop tests pass. | Website and portable services retain different sampling policies. Full application cache semantics not proven exhaustively. |
| Confirmed Error | Subtracting nearly equal mean motions loses precision in circular rendezvous | Equation 214, `circularRendezvousTiming`, `rendezvousPhaseTiming`; uses log1p and expm1. Tool/practice call shared routine. | Extremely long synodic times have absolute phase and epoch precision limits; no perturbed targeting claim. Equal-radius diagnostic retained. |
| Confirmed Error | Practice arrival copied target state regardless of actual burn result | `study/test-1-practice/test-1-practice-math.js::stateAt`; replay transfer and final impulse independently. Test deliberately perturbs final burn. | Ideal planned solution remains unchanged; no Cowell perturbation is added to examination problems. |
| Confirmed Error | Quarter-anomaly eccentricity inversion could silently clamp out-of-range input | Equation 203, `eccentricityFromQuarterAnomalyTime`; explicit bracket, 60 bisections, endpoint tolerance 1e-10 times period to accommodate independently rounded input. | Course bracket defaults to [0,0.95]; general inversion outside bracket requires caller choice. |
| Potential Concern | acos of a near-unity orbit-normal dot product loses small-angle resolution | Equation 160, `orbitalPlaneAngle`; atan2 of cross norm and dot. Near-parallel and antiparallel checks. | Course RMOE small-offset interpretation remains an approximation. |
| Potential Concern | Finite-difference Frame Observatory speed varies with difference step | `speedInFrame`: physical propagated velocity, rigid rotation or relative-frame transformation. Independent centered-difference comparisons. | Uniform Earth rotation is the lesson model; not precision ITRF. UI visual acceptance not performed. |
| Optional Improvement | Inverse period and circular orientation repeated in practice | `semimajorAxisFromPeriod`, `circularOrbitGeometry`; course equatorial convention and cleaning retained. | The 900-case sampled comparison is not exhaustive. |
| Confirmed Correct within scope | Accepted-step local error and analytical propagation | Existing strict scientific checks, independent long-arc numerical comparisons and original reference reproduction. | No global accuracy guarantee follows from local tolerance. |
| Potential Concern | Surface safeguard initially exceeded existing animation budget | Reuse identical accepted endpoint derivatives, ephemerides at repeated numeric epochs, scalar projected Bézier calculation. Retain 50 ms benchmark, no tolerance change. | Hardware/load dependent; benchmark is not a worst-case timing guarantee. |

## Independent numerical verification

Reproduce with `python tests/audit-reference.py --check` and `node tests/audit-long-arcs.mjs`. References: 65-decimal-digit mpmath elliptic solution from the represented initial Cartesian state and represented elapsed time; independent Cartesian central+J2 differential equations solved with SciPy DOP853 at two resolutions. No production integrator is used to construct these references. Original reference fixtures also reproduced with `python tests/reference.py --check`. 90 long-arc comparison rows, no errors. Raw values in `docs/m11c-evidence/long-arcs.jsonl`. Both constant profiles; circular a=7000 km, eccentric a=10000 km e=.25 and high-e a=26600 km e=.74; Kepler/universal through 1000 periods; PD78 through 100 for all and 1000 for circular only; RK4 through 100 with 2000 nominal steps per orbit/timescale. PD78 default relative and absolute local tolerances. J2 case uses 2 s maximum step. These runs characterize error rather than impose new mission acceptance thresholds.

| Periods | Elliptical Kepler max position error (m) | Universal (m) | RK4 (m) | PD78 (m) |
|---:|---:|---:|---:|---:|
| 1 | 8.77e-8 | 1.53e-7 | 0.001030 | 0.000155 |
| 10 | 7.64e-7 | 7.64e-7 | 0.012240 | 0.002595 |
| 100 | 1.31e-5 | 1.30e-5 | 0.208852 | 0.451938 |
| 1000 | 7.69e-5 | 7.70e-5 | Not run | 8.773890 (circular only) |

At 1000 revolutions PD78 maximum velocity error was 0.0094583 m/s, and relative energy drift 2.66e-10. Energy agreement alone cannot guarantee phase accuracy. For unperturbed motion use analytical propagation when supported. Long perturbed arcs require mission-specific convergence/error budgets; do not infer absolute accuracy from rtol. J2 over ten nominal periods: max position discrepancy 0.01934 mm PD78, 0.25952 mm RK4; independent DOP853 resolution difference up to 0.00566 mm. These are numerical comparisons for identical models, not measured accuracy of the gravity or ephemeris model. Existing independent cases include parabolic, hyperbolic and radial domains where supported; the new long-period experiment applies to bound nonradial ellipses only. GMAT and precision ephemeris comparisons remain unverified.

## Practice materials

The course's 15 deg/h ground-track approximation, ignition-mass burn-duration estimate, course constants, answer rounding, problem generators and deliberate angle conventions remain. Fixed seed 20261119, 900 records over 15 sections, compared against the exact M11C.1 baseline: `snapshots match` at the existing combined comparison tolerance 1e-9. Reproduce using `node tests/golden/capture-practice.js <output.json> <repository-root>` and `node tests/golden/compare.js <before.json> <after.json> 1e-9`. The ideal and deliberately imperfect final-burn test separately checks achieved arrival. The sample is not proof of every random instance or of every displayed intermediate string.

## Automated regression and documentation

- Full serial suites: 740/740 each with Course and WGS84 profiles; final run medians 40.2 and 47.6 ms (unchanged 50 ms criterion).
- Strict scientific checks: 74/74; 18 newly added scientific audit tests included in full suites. The final cache assignment safety correction (only publish epoch key after successful calculation) was followed by 120/120 targeted checks covering integrators, force models, events, documentation and source integrity. Full-suite logs predate that narrow correction; no test thresholds were relaxed.
- Local MathJax 3.2.1: 935/935 expressions; 19 generated chapters, 214 numbered equation anchors, 225 traceability records. Equation (198), (203), (160) and (140) crosswalks extended, new Equations (212)–(214) appended, existing numbers preserved. `docs/m11c-evidence/equation-coverage.csv` enumerates exact ranges and verification statuses. All registered ranges, source hashes and canonical source comments pass the existing traceability tests. The registry verifies 23 portable modules and 214 unambiguous public exports.
- Original integrity check: all 16 protected markup prefixes retained. Changes include mathematical readout logic but no CSS or visual design changes. The actual visual behavior is not independently verified here.

## Residual findings and boundaries

The M11C.1 expression inventory remains a useful syntax-based crosswalk but is not a complete semantic audit. Many entries are graphical constructions (camera, arcs, label placement, plotting), deliberate course derivations or shared mathematical calls; remaining local scientific compositions (including inverse RMOE input phase editing, conic graphic geometry and application force-configuration coefficient conversion) are not exhaustively proven equivalent by the tests. The course's formulas remain explicit where necessary to teach the prescribed procedure. Do not claim that every mathematical expression outside math/ is graphical or that every possible input has been verified. Full elimination of redundant scientific expressions remains unverified. App and portable cache policies share canonical propagation/interpolation but remain distinct. Exact physical surface event time, ellipsoid/atmospheric reentry and eclipse boundary location remain outside this implemented guard. 1000-revolution RK4/high-e PD78 not run; no independent GMAT or precision ephemeris comparison. Browser visual/interaction acceptance, supported model restrictions and local Three.js are not part of this change. The LaTeX/PDF final manuscript remains for M12. All limitations are retained as open scientific/acceptance evidence, not newly invented intermediate milestones.

## Change log and deployment

The prior M11C.1 patch was accidentally included as a tracked root file in the actual remote baseline. Remove that installation artifact and ignore root `*.patch` files; no user scientific source lost. Apply the cumulative M11C patch only to the verified baseline or a compatible clean branch. Preserve main until validation/approval. See accompanying APPLY.md. No source changes were pushed remotely.
