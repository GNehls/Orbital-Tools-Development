# M9 — Orbital maneuvers, transfers, rendezvous and propulsion: verification report

**Development snapshot:** M9, accumulated from the M8 ZIP. Original archive SHA-256: `b7ba0d15a1dbbaadd2adabef19be73bb8a185cdb367cb3535cd3ce365517bd43`. The portable mathematical modules are implemented and tested; production activation is not part of this snapshot. All 232 original files, including protected page math, remain byte-for-byte unchanged.

## 1. Scope and architecture

| Module | Responsibilities |
|---|---|
| `math/maneuvers.mjs` | Arbitrary ECI and pre-burn rectilinear RIC impulses; exact element reconstruction; Gauss perturbation map and inverse three-element targeting; target orbit velocity matching; general plane changes; Hohmann transfers with combined plane change at either apsis; coplanar circular rendezvous and co-orbital phasing; chronological burn execution and rendezvous residuals. |
| `math/relative-motion/maneuvers.mjs` | CW endpoint targeting, optional arrival velocity matching, waypoint sequences, RMOE transition burns, periodic waypoint paths, forced circle and single-waypoint teardrop hold, independently propagated target-RIC execution. |
| `math/propulsion.mjs` | Ideal rocket equation, propellant mass and feasibility, constant-thrust mass-flow/duration and endpoint acceleration estimates. |
| `math/index.mjs` | Exports all new public functions without introducing browser or UI dependencies. |

Planning and execution are separate. `applyImpulse` returns the exact updated Cartesian state and recomputes the osculating elements; it does not apply first-order Gauss increments as though they were exact. Self-RIC and target-RIC use different pre-burn axes, selected explicitly. An impulse is a vector difference at a fixed position; there is no rotating-frame transport correction to the impulse itself. The angular-velocity transport term remains necessary when reconstructing full relative state derivatives. `gaussVariation` returns perturbation-induced rates for acceleration inputs and first-order changes for small velocity-increment inputs. `planGaussImpulse` selects exactly three classical element increments, constructs a local sensitivity matrix and solves for the three components, with explicit scaled-pivot and maximum-delta-v controls. It returns predicted changes and actual selected changes, not a guarantee of exact target satisfaction. A general requested orbit is reachable in one impulse only if its position matches the burn point; `targetOrbitImpulse` checks that geometry.

`executeManeuvers` accepts chronological forward times on the common elapsed-time axis, coasts using the requested Kepler/Cowell service, applies the actual impulse, and reports actual states, cumulative magnitude and optional mass. Equal burn times execute in list order. A stopped coast prevents subsequent burns. The fuel budget is checked before an impulse; unavailable fuel leaves the state at the pre-burn location/time. When drag/SRP and mass accounting are enabled, an explicit initial area-to-mass ratio is required and physical area is held fixed across mass changes. The default impulse model is instantaneous; thrust estimates are not finite-thrust trajectory integration.

`executeRelativeManeuvers` independently propagates the target to determine the target RIC basis at each burn, then executes the inertial chase sequence and transforms the achieved final state using the target's physical acceleration. A target unavailable during preplanning prevents execution. A CW solution is an approximate trajectory model, not a guarantee of physical rendezvous or keep-out clearance. The periodic planner reports a closure residual for caller assessment; it does not optimize waypoints or guarantee clearance.

## 2. Verification methods

`_tests/maneuver-reference.py` generates `_tests/maneuver-reference.json` using NumPy and SciPy, without importing production JavaScript. Both course and WGS84 profiles are included. The existing `_tests/reference.py` and reference data were not changed. New fixtures are stored in the same test directory; no additional reference directory was created.

- 12 mixed radial/transverse/normal impulse fixtures, using independent SciPy ZXZ rotations, energy and eccentricity-vector calculations, and centered finite differences of orbital elements (step multiplier 1e-5 of each test impulse). Inclined prograde and retrograde cases span two elliptic eccentricities and a hyperbolic eccentricity. Tests compare position exactly, velocity within 2e-14 km/s, p and a within 1e-7 km, eccentricity and angles within 1e-12, and Gauss finite-difference estimates within 2e-5 km for p/a and 1e-8 for the other elements. These tolerances reflect the finite-difference reference sensitivity and tested geometry, not universal bounds.
- 10 transfer fixtures independently computed from angular momentum, circular velocity and SciPy DOP853 integration of the transfer arc. Includes raising, lowering, departure and arrival plane changes, GEO-like transfer, and equal-radius plane change at departure. Both the portable Kepler and Cowell execution paths are compared to independent final states within 1e-5 km and 1e-8 km/s; both burn vectors are compared within 1e-13 km/s.
- 12 CW targeting fixtures use the matrix exponential of the six-dimensional differential system and independent NumPy linear solves. Departure/arrival impulses agree within 1e-12 km/s; arrival state comparisons use the documented test tolerances.
- 20 further cases (10 per constant profile) exercise circular rendezvous/phasing, conic transitions and classical singularities, propulsion and ordered execution/failure, RMOE entry, periodic and multiwaypoint plans, perturbed rendezvous residuals, inverse Gauss targeting, nonlinear target-RIC replay, mass-dependent acceleration, combined speed and eccentric plane changes, and physical boundaries. Some are analytical/invariant checks or consistency checks of previously independently tested propagation methods, not independent trajectory fixtures. Total 54 new Node test cases.

Fixture regeneration passed. Node.js v22.16.0; NumPy 2.3.5; SciPy 1.17.0. The isolated in-memory Chromium 144.0.7559.96 native module smoke test passed, including arbitrary impulse to a hyperbolic state and periodic CW path closure. Actual website rendering and interaction were not tested here.

## 3. Scientific findings

### 3.1 Newly reproduced protected legacy defect — Confirmed Error

`tools/inertial-frame/inertial-rendezvous/inertial-rendezvous-math.js`, `flown` lines 95–116 (position miss at 110–112), and `stateAt` lines 124–133 (line 128 explicitly replaces the chase state by the target state at and after arrival). The Cowell branch reports a physical miss but returns a coincident state. This can show an apparent successful rendezvous while the independently propagated spacecraft missed each other. The original source remains protected; a narrowly scoped page-math authorization is needed to correct the active interface if a math-only adapter cannot supply the fix.

Reproduction: `solveCoplanar({Rchase:6678,Rtarget:42164,phi0:30})`, Cowell with J2. Original `missAtArrival` returns 216.9418059054141 km (course) and 216.9411147598099 km (WGS84); `stateAt(plan,plan.arrival)` returns zero separation in both. Two executable regression assertions `TEST-RENDEZVOUS-SNAP` are TODO only in development, required in strict mode. Traceability record `MAN-LEGACY-001` locates the defect; mathematical requirements MAN-013/014 govern actual sequence execution and endpoint acceptance.

In a separate portable scenario (7000 km to 11000 km, initial target 90 degrees ahead), the J2 replay of an ideal two-body plan returns a position miss of 76.41208580653145 km (course) and 76.41185124507321 km (WGS84), with velocity mismatch approximately 0.03460835 km/s. The portable residual routine correctly returns success=false. These are different scenarios; the portable figures are not claimed to be a like-for-like reproduction of the protected tool's miss calculation.

### 3.2 Supported mathematical scope and remaining concerns

- **Confirmed Correct, tested domain:** arbitrary finite Cartesian impulses; conic reclassification including radial outcomes; the Gauss first-order map for the selected nonsingular cases; ideal Hohmann and phasing, CW targeting and relative-frame replay, ideal propulsion accounting. Tests do not prove correctness for all possible inputs.
- **Potential Concern:** classical Gauss sensitivities are poorly conditioned near circular/equatorial/parabolic or radial geometry. The routine rejects unresolved planes, parabolic semimajor axes, eccentricity or absolute sine of inclination below 1e-8; these thresholds are numerical policy, not a guarantee of conditioning above the thresholds. The inverse accepts three selected constraints and rejects small scaled pivots, not a full condition-number test. The caller must assess actual residual and allowable magnitude. No nonlinear iterative solver is supplied.
- **Potential Concern:** arbitrary desired orbit matching uses a position tolerance; a small nonzero position mismatch gives only approximate element matching. One impulse cannot generally independently prescribe six elements or change location. Hohmann requires circular tangent endpoints and compatible plane intersection. A near-circular tolerance introduces corresponding approximation; phase waits can be very long for near-equal rates. General Lambert, multirevolution targeting, optimal split-plane changes and globally optimal maneuver sequences are not implemented. A pure plane change on an eccentric orbit preserves radial and transverse speeds; use the velocity-vector angle, not the plane angle, in the combined cost formula.
- **Potential Concern:** continuous Cowell surface/eclipsing events, proximity collision/keep-out assessment, and finite-duration thrust with changing mass are not implemented. CW may violate nonlinear geometry for large separation. Periodic paths return residuals for acceptance by the caller, not a safety certification. Burn duration estimates assume constant thrust/isp and omit finite-duration trajectory losses.
- **Unverified:** full website compatibility, original degree interfaces, active integration of the new modules, production removal of DP45/RKF45, full hosted GitHub rendering, external GMAT comparisons, and final LaTeX/PDF. The previous multi-orbit strict 1 mm concern remains open. Full course practice-template audit is M10.

## 4. Final executed results

| Test execution | Result |
|---|---|
| `node --test _tests/maneuvers.test.js` | 54 pass, 0 fail |
| `CONSTANTS=course node --test --test-concurrency=1 _tests/*.test.js` | 560 results, 542 pass, 18 TODO, 0 unexpected failures |
| `CONSTANTS=wgs84 node --test --test-concurrency=1 _tests/*.test.js` | 560 results, 542 pass, 18 TODO, 0 unexpected failures |
| `STRICT_SCIENCE=1 node --test _tests/scientific-regression.test.js` | 74 results, 56 pass, 18 required failures (expected), 0 TODO |
| `python _tests/maneuver-reference.py --check` | Pass |
| `python _tests/browser-foundations.py` | Pass, isolated native-module test only |
| Traceability and static Markdown tests | Pass; 159 numbered equation groups, 170 traceability records including unnumbered findings/configuration |
| MathJax 3.2.1 local syntax/render check | 795/795 expressions (171 display, 624 inline) |
| Protected-source integrity | 232 original files verified |

Logs: `docs/m9-evidence/`. The 18 strict failures represent the previously known legacy problems plus two new arrival-snapping tests, not new failures of the portable engine. In the combined suite the counts are test results, not the number of all internal assertions. Each new M9 test directly chooses both profiles, so counts in separate full runs are not additive.

## 5. Manuscript and change log

- Preserved Equations (1)–(130). Added Sections 12 (Orbital maneuvers, transfers and inertial rendezvous), 13 (Relative-motion maneuver planning), 14 (Spacecraft propulsion and maneuver feasibility) and Equations (131)–(159), with source-level comments and exact paths/functions/ranges. The first two chapters derive Gauss sensitivities and explain exact impulse execution and STM-based maneuvers; propulsion covers mass and thrust. The existing two comprehensive propagation examples remain the only standalone worked examples. Related classic and course source locations are marked as such, not assumed equivalent.
- Removed project-status commentary, obsolete migration statements and the closing development-scope section from `MATHEMATICS.md`. Preserved mathematical assumptions, limitations and verification scope. The report clearly identifies the modular API as the described implementation; it does not claim that it is the active website backend. Development and audit details live here and in the traceability matrix.
- Replaced unsupported bold-Greek macros in the new math with vector-arrow notation after the initial local renderer flagged them. Kept braced subscripts and protected inline math. Hosted GitHub verification is still open.
- Updated `docs/ARCHITECTURE.md` roadmap and module boundaries: M9 maneuvers; M10 Supplementary Orbital Mathematics plus Educational and Practice Mathematics; M11 Production Integration and Scientific Verification; M12 Final Mathematical Documentation. Updated portable index, test allowlist, traceability checks, strict legacy regression tests and isolated browser harness. New tests use descriptive names, not milestone prefixes.
- Added independent maneuver fixture generator and data, new maneuver test file, this report and execution evidence. No original source file was modified.

## 6. Reproduction

From repository root, install Python dependencies from `_tests/requirements-reference.txt` as appropriate for the environment. Run:

```sh
python _tests/maneuver-reference.py --check
node --test _tests/maneuvers.test.js
CONSTANTS=course node --test --test-concurrency=1 _tests/*.test.js
CONSTANTS=wgs84 node --test --test-concurrency=1 _tests/*.test.js
STRICT_SCIENCE=1 node --test _tests/scientific-regression.test.js
node --test _tests/traceability.test.js _tests/markdown-math.test.js _tests/source-integrity.test.js
```

The strict command is expected to exit nonzero until production defects are corrected. For the optional browser smoke test, use `python _tests/browser-foundations.py --chromium /path/to/chromium`. For math rendering use the existing `_tests/render-math.js` with MathJax 3.2.1; this is not a live GitHub rendering test.

M10 should inventory and independently verify supplementary orbital equations and course practice generation; it should not expand the mathematical manuscript with software-development status. M11 must activate the verified engine while protecting visualization code, close the original defects and verify full browser behavior; any protected page-math exceptions require approval. M12 reconciles the complete mathematical manuscript, source comments, and final PDF/LaTeX.
