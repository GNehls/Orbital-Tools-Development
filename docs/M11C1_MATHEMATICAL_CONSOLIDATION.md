# M11C.1 — Mathematical consolidation and equation coverage audit

## Baseline and scope

Development commit `b0a7029a5700ca536eb7c524cf138e7a61655c18`, tree `dd12448c5a0a63ea438fd9c654dc32c610311c7e`. The reconstructed local baseline matched this complete remote Git tree. Changes are confined to mathematical integration, necessary native-module loading, tests, and documentation. No capability restrictions, new runtime dependencies, visual-design changes, or architecture migration are included. No remote write was made.

This pass consolidates the principal remaining practice equations and selected tool/service expressions. It is not a certification that every remaining scientific expression is canonical or correct. The inventory in `m11c1-evidence/file-inventory.csv` records all 78 JS/MJS files in app/tools/study/assets and `expression-candidates.csv` records 378 candidate lines from a conservative syntax-based search with exact line numbers and excerpts. It includes false positives such as display formulas, comments, camera math and chart scaling; it cannot detect all expressions and is not a complete semantic audit. Unclassified matches remain Unverified. The following findings identify the manually reviewed relationships and remaining priorities. Scientific validation, including near-singular cases and independent references, continues in M11C.2–6.

## Equation and implementation crosswalk (selected migration)

| Relationship / manuscript equation | Canonical implementation | Application or practice caller / disposition | Status |
|---|---|---|---|
| Orbital invariants (38–42), educational convention (201) | `math/orbital-elements/elements.mjs::orbitalInvariants` | `study/test-1-practice/test-1-practice-math.js::solve`, 70–114; preserves course circular/equatorial classification and rounding | Confirmed Correct within regression scope |
| Apsis and reciprocal semimajor axis (202) | `math/orbital-elements/elements.mjs::apsisSpeed`, 122–127; `reciprocalSemimajorAxis`, 129–133 | same practice file 118–119 | Confirmed Correct for tested input domains; parabolic reciprocal is zero |
| Hohmann (138–139), plane changes (137) | `math/maneuvers/maneuvers.mjs::hohmannTransfer`, `combinedBurnMagnitude` | same practice file `solveHohmann`, `solveInclinationChange`, `solvePolarRaanChange`, `solveCombined`, 130–278 | Confirmed Correct within tested geometry |
| Universal variables (Section 8) | `math/propagation/kepler.mjs::propagateUniversal` | same practice file `propagate`, 453–457; replaces separate universal solver | Confirmed Correct within tested cases |
| Kepler anomaly and period (120–121, 198) | `math/propagation/kepler.mjs`, `math/orbital-elements/elements.mjs::ellipsePeriod` | practice, application trajectory sampling, transfer scene period; ground track `lastAscendingNode`, 65–72 | Confirmed Correct within tested cases |
| Spherical ground track (170–171, 204) | `math/ground-track/ground-track.mjs::groundTrackPoint`, `math/frames/frames.mjs` | Test 1 `trackPoint`, 368–382; preserves 15 deg/h, exact pole display convention | Confirmed Correct in stated course model |
| CW closed form, targeting and RMOEs (Section 11) | `math/relative-motion/cw.mjs`, `rmoe.mjs` | `study/test-2-practice/test-2-practice-math.js` via `app/cw-display.mjs`; degrees, typed buffers, undefined phase conventions | Confirmed Correct within valid tested cases |
| Frame reconstruction and relative states (Section 6) | `math/frames/frames.mjs`, `math/relative-motion/exact.mjs` | Test 2 `ricBasis`, `ricToEci`, `chaseRvFromRic`, `relativeState`, 102–152 | Confirmed Correct within tested two-body cases |
| Rocket inverse relationships (205) | `math/propulsion/propulsion.mjs`, 26–53 | `study/test-1-practice/test-1-propulsion-problems.js`, all 17 templates; km/s converted to m/s in course boundary | Confirmed Correct for positive mass/impulse and feasible tested inputs |
| Ignition mass burn approximation (206) | `math/propulsion/propulsion.mjs`, 55–72 | same practice generator; explicitly not the changing-mass duration (159) | Confirmed Correct for stated approximation |

`docs/traceability.json` and the numbered manuscript hold exact function ranges and SHA-256 for registered equations. All 211 numbered equations and 222 requirement records were checked, including newly shared educational equations. This is registered equation traceability, not proof of semantic coverage of every source expression. The master Markdown is authoritative; chapters and HTML are generated. The course `TestReviewMath` interface remains a problem-composition registry, not an independent CW or universal solver; retiring the registry is not required for the scientific engine to operate independently.

## Unresolved findings and disposition

| ID | Location in candidate | Finding / consequence | Classification / next action |
|---|---|---|---|
| C1-01 | `tools/inertial-frame/inertial-rendezvous/inertial-rendezvous-math.js`, 161–162; `study/test-1-practice/test-1-practice-math.js`, 516–538 | Mean-motion and period arithmetic are still repeated. Near equal radii, subtracting close rates and wrapping wait time can magnify floating-point differences. | Potential Concern. Retain current numerical convention pending stable differential-rate and synodic-time tests (M11C.2). Then consolidate the full timing path. |
| C1-02 | `study/test-1-practice/test-1-practice-math.js`, 460–500 | `stateAt` copies target state after planned arrival instead of independently evaluating chase after its last burn. This hides residuals for imperfect plans; course model assumes ideal arrival. | Confirmed Error if used to verify achieved rendezvous; not an independent arrival check. Preserve existing course display in this pass; replace with actual replay and residual check in M11C.2. |
| C1-03 | `study/test-1-practice/test-1-practice-math.js`, 344–353 | Course eccentricity inference uses fixed-iteration bisection, no general bracket validation (203). | Potential Concern. Verify valid ranges and move reusable inverse solver to canonical engine. |
| C1-04 | `study/test-1-practice/test-1-ground-track-problems.js`, 140 | Inverse third-law period calculation is inline. | Optional Improvement / remaining consolidation. Introduce validated inverse helper and verify generator rounding before replacing. |
| C1-05 | `tools/relative-frame/relative-motion-explorer/relative-motion-explorer.js`, 479–480 | Plane-angle display duplicates geometry in `math/relative-motion/rmoe.mjs::chaseOrbitCharacteristics` (160). Existing canonical function has a circular-target assumption; direct substitution is not safe for arbitrary edited elements. | Potential Concern, especially near zero angle. Extract generic robust plane-angle function and test editing boundaries. |
| C1-06 | `study/test-2-practice/test-2-practice-math.js`, 163–181; `app/relative-display.mjs`, 43 onward | Editable COE differences preserve fallback/clamping for unvalidated candidates. Physical canonical functions reject invalid inclinations/eccentricity. | Potential Concern; distinguish editable candidates from accepted scientific states. Retain editor compatibility; test boundary behavior in M11C.2/M11E. |
| C1-07 | `app/relative-trajectory.mjs`, 31–34; `study/test-2-practice/test-2-practice-math.js`, 71–74 | Both compose the shared anomaly and mean-motion functions to advance elements. No separate solver, but remaining common composition. | Optional Improvement; consolidate if it has a reusable explicit-input contract. |
| C1-08 | `tools/frames-and-time/frame-observatory/frame-observatory-math.js`, 111 onward | Finite-difference frame speed estimate; not a substitute for exact derivative. | Unverified numerical error and discontinuities; audit stencil and units in M11C.2. |
| C1-09 | `app/trajectory.mjs`, 41 onward; `app/relative-trajectory.mjs` | Cache/sampling/termination policies still separate from general-purpose propagation service. | Potential Concern; reconcile actual times, interpolation, force configuration and continuous surface-crossing detection in M11C.4. |
| C1-10 | `study/test-1-practice/test-1-practice-math.js`, 90–100 | Course angle classification and rounded oriented angle construction are local; singularity policy differs from physical classical elements. | Potential Concern; preserve intended grading while validating general and singular cases. |
| C1-11 | `m11c1-evidence/expression-candidates.csv` | Remaining unmatched or unclassified expressions, including formula displays, geometry, sampling, numerical formatting and scientific compositions. | Unverified; manual semantic classification and coverage closure required before claiming complete consolidation. |

## Retained deliberate distinctions

- Mean Earth rotation at 15 degrees per hour for the course ground-track exercise, versus selected physical rotation rate in the interactive tool. The course's problem givens and rounding are the grading standard.
- Constant ignition-mass acceleration estimate is separate from the ideal constant-thrust changing-mass calculation. No finite-thrust trajectory integration is claimed.
- Undefined classical angles and rounded circular problem classification are course conventions, not physical uniqueness of classical orbital elements.
- Degree/radian and SI/km conversions, sampling choices, graphics, chart layout, ease-in/out and randomized problem generation remain application or study responsibilities.
- Shared-code comparison tests now check input/output composition and conventions rather than independent scientific accuracy. Independent Python fixtures are reproduced separately; no fixture or numerical threshold was relaxed.

## Verification of delivered candidate

| Check | Result |
|---|---|
| Course full regression | 722/722, zero failures/TODOs |
| WGS84 full regression | 722/722, zero failures/TODOs |
| Strict scientific regression | 74/74 |
| Independent Python reference reproduction | Passed within existing tolerance |
| Canonical constant catalog | Preserves prior values |
| Five-orbit all-forces median benchmark | Course 45.2 ms; WGS84 40.4 ms; 50 ms threshold unchanged |
| MathJax local rendering | 932/932 expressions; 223 display, 709 inline |
| Numbered equations / traceability | 211 / 222 records |
| Generated chapter consistency | 18 chapters + contents verified |
| Source integrity | Passed; revised authorized math integration hashes recorded |

Commands and logs are retained in `docs/m11c1-evidence/`. The full suites include the new four consolidation tests, existing randomized practice problems, reference fixture comparisons and traceability. No full interactive browser/visual acceptance was performed in this pass. No external propagator or ephemeris comparisons added. The Three.js vendor update and tool-specific model restrictions remain deferred as agreed.

## Supplemental fixed-seed practice equivalence

Fixed seed 20261119; 60 records per section; 15 sections; 900 records in each snapshot (including 60 law-matching records); 0 generation errors.

840 answer-bearing records, 3887 numeric answer fields, no differences beyond combined absolute/relative tolerance 1e-10; maximum absolute numeric difference 2.9103830456733704e-11 (mixed units, not a single physical error metric).

Full JSON comparison at relative tolerance 1e-9: five differences: one displayed intermediate squared speed 9.2020 -> 9.2021 km^2/s^2 (rounding at a boundary, same final result), four internal RMOE yc0 entries +/-2.2122212977801423e-15 km -> 0 km.

Reproduce with node tests/golden/capture-practice.js <before.json> <baseline-root> and node tests/golden/capture-practice.js <after.json> <candidate-root>. The capture utility now recognizes both single-quoted classic and double-quoted native module loader paths. Compare with node tests/golden/compare.js <before.json> <after.json> 1e-9; it reports those five differences, rather than asserting bitwise equivalence. This is a fixed-seed comparison, not exhaustive coverage.

The original answer values and course conventions are retained within this comparison scope; this does not imply bit-identical intermediate displays or exhaustive validation. The full regression suites predate this test-utility-only update; source integrity and traceability were rechecked afterward.

## Change summary

Added nine canonical public functions in existing orbital-elements and propulsion modules. Replaced duplicated formulas and solver code in both practice math files and the propulsion generator; migrated a shared application sampling calculation, ground-track anomaly difference and transfer scene timing. Converted the propulsion script's HTML loader to native-module loading. Updated source comments, module registry, original-source migration manifest, master manuscript, chapter and HTML reading copies, and verification tests. No CSS, layout, scene design or practice problem presentation changes intended. The transfer-scene file changed only the scientific period call.

**Release gate:** Adopt as an incremental M11C.1 candidate on the development branch. Resolve the open semantic consolidation items and the confirmed arrival-validation defect before calling M11C.1 fully closed. Do not merge into main solely on the basis of these passing tests.
