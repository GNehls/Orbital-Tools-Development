# M10 — Supplementary Orbital Mathematics: verification and contribution architecture

**Scope:** incremental extension of `OTC_M9_Complete_Maneuvers_NMC.zip`; portable engine, tests and documentation only. The original archive digest and file manifest are retained. This is a development snapshot, not an active production release.

## 1. Implemented modules

| File | Operations and conventions |
|---|---|
| `math/ground-track.mjs` | Spherical geocentric sub-satellite directions, latitude/longitude, explicit uniform Earth angle, bound-ellipse node times/radii, signed longitudinal shift and sampled propagation with stop metadata. Longitude null at a pole. |
| `math/celestial.mjs` | Mean solar/sidereal and synodic periods; Sun/Moon positions from the existing approximate force-model series; origin translations to Sun and Earth–Moon barycenter; Earth-fixed rotation at the same epoch; elongation, phase, illuminated fraction and projected ecliptic longitude offset. Optional position provider must explicitly declare model and educational equatorial axes. |
| `math/secular.mjs` | First-order J2 averaged RAAN/apsis rates and Sun-synchronous feasibility; mean local node time; ellipse from apsis altitudes; nonrotating-atmosphere averaged decay and RK4; scalar GEO longitude/libration model, elliptic integral, inclined GEO track, SRP eccentricity-vector lesson, tidal scales, empirical tilt and stationkeeping, characteristic acceleration magnitudes and dimensionless drag index. |

All angles are radians and distances km unless explicitly documented; rates use seconds. Physical pressure, atmospheric density, mass and area use their explicitly stated SI units. Epochs are explicit UTC milliseconds (POSIX convention). The force-model ephemerides are reused, not independently duplicated in the new production library. The Sun-centered view is a translated geometric view using common educational equatorial axes, not an independently integrated heliocentric trajectory. Barycentric positions use the Earth/Moon mass ratio inferred from their gravitational parameters. No eclipses, light time, observational parallax or precision astronomical frames are calculated by the illumination function.

The orbit-averaged models are not interchangeable with instantaneous osculating dynamics. Velocity Verlet advances only the scalar conservative GEO longitude lesson; RK4 and PD78 remain the spacecraft Cowell methods. The empirical GEO tilt and stationkeeping budgets are illustrations, not mission-design predictions.

## 2. Scientific evidence

Node v22.16.0; Python references use NumPy 2.3.5, SciPy 1.17.0 and mpmath 1.3.0. Independent fixture regeneration passed (`_tests/supplementary-reference.py --check`): 39 fixture cases, comprising 6 ground-track, 6 J2, 6 drag, 2 decay, 2 GEO, 12 celestial geometry and 5 phase cases.

| Verification family | Reference and acceptance scope |
|---|---|
| Ground track | DOP853 two-body trajectories; SciPy rotations and high-precision sidereal angle. Position norm tolerance 1e-6 km; unit-direction norm tolerance 3e-10; node time tolerance 1e-10 s for the selected cases. |
| Averaged J2 | Numerical time average of independent instantaneous J2 acceleration and Gauss rates. Rate vector tolerance 1e-15 rad/s. |
| Averaged drag | Independent energy and eccentricity-vector derivatives, sampled and continuous quadrature. Default midpoint quadrature compared with the same discrete integration; 8192-point check against continuous quadrature (relative tolerances 2e-6 and 1e-5, plus stated absolute floors). |
| Decay | DOP853 integration of independent averaged rates, final [a,e] norm tolerance 1e-8 in the selected cases. |
| GEO | DOP853 scalar longitudinal dynamics, SciPy elliptic integral, equilibrium signs, reverse stepping and energy invariant. Selected longitude/rate comparison norm tolerance 1e-10; period tolerance 1e-6 s. |
| Sun–Earth–Moon | Independent NumPy/SciPy evaluation of the same low-order coefficient series; origin translation, barycenter and rotation geometry; phase/illumination comparison. Geocentric Sun and Moon position norm tolerances 2e-4 km and 1e-6 km; Earth-fixed 0.04 km and 1e-4 km respectively. These are *formula-reproduction* tolerances, not observational ephemeris accuracies. |
| Other lesson models | Independent rotating Cartesian geometry, integration of the prescribed SRP eccentricity rate, differential gravity limit, tilt derivative, boundary cases, and comparison with legacy characteristic magnitudes. These do not establish fidelity of empirical constants or real stationkeeping needs. |

53 new supplementary tests passed. Ten new educational tests passed: both profiles against independent matrix-exponential CW fixtures, apsis/eccentricity inversion, independent rotating ground-track geometry, grading behavior and deterministic exercise of all 17 propulsion templates (12 generated cases requested per template). Existing original practice tests independently recalculate generated answers from printed givens: 200 problems per tested Test 1 and Test 2 problem family, with additional law, grading and exact-vs-linear checks. The existing course-versus-tool comparison remains a regression test, not independent scientific evidence. The new tests do not constitute exhaustive coverage of every random problem or possible answer string.

Two new architecture tests verify 20 registered portable modules (plus the public entry point) and 173 unambiguous public exports; they check direct dependencies, absence of cycles, complete registry and entry-point coverage, source equation IDs and test existence. The 65 new results (53 + 10 + 2) increase the cumulative suite to 693 per run.

| Gate | Result |
|---|---|
| Serial course environment | 675 pass, 18 known legacy TODO, 0 unexpected failures |
| Serial WGS84 environment | 675 pass, 18 known legacy TODO, 0 unexpected failures |
| Strict legacy scientific suite | 56 pass, 18 fail; expected until production migration/corrections |
| Independent supplementary fixture regeneration | Passed |
| Native module Chromium 144 isolated smoke test | Passed; includes celestial geometry, SSO and ground-track calls plus existing earlier checks |
| Equation traceability and Markdown static syntax | Passed; 207 equations, 218 records |
| MathJax 3.2.1 syntax/render | 910/910 (219 display, 691 inline), local renderer only |
| Full website browser testing / hosted GitHub render | Unverified |

Raw logs in `docs/m10-evidence/` record the executed commands and results. The final documentation-only source-reference adjustments were rechecked separately. Test counts are assertions grouped as Node test results, not individual scalar numerical checks.

## 3. Audit findings and limitations

| Classification | Original source | Finding / resolution |
|---|---|---|
| Confirmed Correct (stated scope) | `tools/inertial-frame/perturbations/perturbations-math.js:64–78,129–140,152–196` | Core averaged drag/J2 and scalar GEO equations agree with independent derivations under the respective assumptions. The course drag model neglects Earth rotation; instantaneous Cowell drag is different. |
| Potential Concern | Same file, lines 28, 173–194 | Fixed lesson equilibrium labels need not coincide with the active gravity phase (WGS84 phase −14.9287845784 degrees gives stable longitude +75.0712154216 degrees, rather than +75 degrees). Legacy libration period returns infinity above 89.9 degrees although it is finite below 90. Portable implementation derives longitudes from active phase and uses the mathematical boundary. |
| Potential Concern | Same file, lines 82–106,129–140 | Averaged decay uses nominal 5 km steps, no continuous altitude event localization, clamps eccentricity, and does not distinguish stage failure. J2 rates do not flag undefined classical angles. Portable version adds domain checks, explicit stop and angle flags; continuous event detection still open. |
| Potential Concern | `study/test-1-practice/test-1-practice-math.js:77–126,396–405` | Apsis classification by circular-speed comparison presumes a state at an apsis. Inverse eccentricity uses a fixed bracket without rejecting out-of-bracket inputs. These are restricted course problem conventions, not general-purpose algorithms. Course-generated cases tested. |
| Potential Concern | `study/test-1-practice/test-1-law-matching.js:18–68` | First-law text generalizes two finite foci to all conics; Newton's second-law card equates momentum derivative to ma without repeating constant-mass qualification in the equation (qualification is present in text). Manuscript distinguishes domains. Protected text unchanged. |
| Confirmed Correct (teaching scope) | `study/test-1-practice/test-1-practice-math.js:386–447`, ground-track generator `:135–358` | Uniform 15 deg/hr course rotation is intentional, not a precision sidereal rate. |
| Unverified | Low-order solar/lunar position series and simplified atmosphere | External observational fidelity not established. No SPICE/JPL external trajectory test, full three-body solver, cislunar model, or precision time/frame conversion. |
| Unverified | Additional protected page-specific equations and original practice routines | Chapter 17 and matrix map major equation families; exhaustive legacy source annotation and global equation coverage still require reconciliation. No protected source comments added. |

The 18 previously documented strict failures remain open. No additional legacy assertion was marked TODO in M10. Existing gate for tighter multi-orbit error budget, continuous Cowell surface/keep-out-zone event detection, actual browser integration, external GMAT fixtures (nine awaiting reference run), hosted Markdown rendering and final LaTeX/PDF compilation remain open. No universal accuracy claim is made.

## 4. Extensible architecture and contributor handoff

`AGENTS.md` gives concise AI/contributor instructions; `CONTRIBUTING.md` defines new-module API and documentation contracts, verification procedure, review checklist and suggested future boundaries for conjunction assessment, multibody/cislunar navigation, interplanetary design, orbit determination, constellations, launch, sensors and communications. These are proposed paths, not empty placeholder files or implemented capabilities. `docs/module-registry.json` drives module-contract checks, permitted new math paths and isolated browser dependency loading. Existing explicit vector, state, frame, epoch, force and propagation APIs remain building blocks. Precision time scales, ephemeris/frame standards, covariance and state-sensitivity representations, and finite thrust require separately specified and independently verified additions before their dependent domains can claim accuracy.

## 5. Documentation and changes

`MATHEMATICS.md` revision 0.9 adds Chapter 16 (Equations 170–197) and Chapter 17 (198–207). The 28 portable formula groups have numbered source comments, exact ranges and digests; 10 additional protected educational groups are explicitly deferred for source comments. The practice crosswalk also maps earlier equations to their course equivalents. The two agreed propagation examples remain unchanged. Development and outstanding release details belong in this report, not in the mathematics narrative. Final report numbering and PDF compilation remain in M12.

Added the three modules, independent reference script and JSON, supplementary, educational and module-contract tests, registry, AI/contributor guidance, this report and raw evidence. Updated native barrel, source-integrity/traceability tests, browser smoke harness, architecture addendum, canonical manuscript and traceability matrix. All 232 original files preserved byte-for-byte. No new external runtime dependencies. No installation required at this stage.

## 6. Reproduction

From repository root: `node --test --test-concurrency=1 _tests/*.test.js`; repeat with `CONSTANTS=wgs84`. Run `STRICT_SCIENCE=1 node --test _tests/scientific-regression.test.js` (18 expected failures). `python _tests/supplementary-reference.py --check` regenerates and checks fixtures using recorded Python dependencies. `python _tests/browser-foundations.py` performs isolated browser check if Chromium/Playwright are available; this is not full website testing. `MATHJAX_MODULE=<path-to-mathjax-full> node _tests/render-math.js` performs local rendering. See `CONTRIBUTING.md` for instructions for future additions.
