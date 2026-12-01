# M12 — integrated mathematical audit and engineering documentation

## Authorized follow-up — current disposition (30 November 2026)

**WGS-84 equilibrium application error corrected; numerical and registered traceability checks pass. Exhaustive semantic closure remains open.** This addendum supersedes the historical initial audit below where it refers to the unresolved equilibrium error, counts, or source-preservation status. M11E remains closed. The owner authorized the two application-source corrections and requested completion of semantic coverage; manual browser inspection remains deferred.

### Implemented correction and validation

- `tools/inertial-frame/perturbations/perturbations-math.js` (geoModel, lines 131–134; nearestStable/amplitude, lines 146–152; period, lines 157–160): obtain equilibrium arrays from the active canonical `geoLongitudeModel` rather than fixed OTC lesson values. Equation (225), APP-011, updated to describe the corrected implementation.
- `tools/inertial-frame/perturbations/perturbations.js` (lonName, line 134; buildJ22/refreshEquilibria, lines 1015–1026 for refresh; startLon, lines 1062–1065; stats, lines 1149–1163; chart construction, lines 1185–1202): use active-profile wedges, axis labels and markers; update geometry and labels on profile change; use the selected equilibrium in amplitude, period and plots. No canonical force law, constants, or educational source changed.
- `tests/geo-equilibria.test.js`: three additional regression tests for both profiles, covering equilibrium residual and restoring-force sign, nearest-stable amplitude and independent quadrature for period, and profile switching. Actual browser rendering has not been rerun for these changes.
- The WGS-84 stable marker is now 75.07121542155824 degrees rather than 75 degrees; the other markers shift by the same phase. Marker/model discrepancy is zero at the calculated precision. Residual acceleration at the corrected marker is approximately 4.87e-31 rad/s^2. OTC markers retain the nominal 75-degree equilibrium family. See `m12-evidence/application-probes-corrected.jsonl` and `geo-equilibria.log`.
- `docs/permanent-migration-manifest.json`: updated hashes for the two explicitly authorized application changes; the earlier three approved UI hash reconciliations remain. Source preservation relative to the uploaded archive is separately recorded in `m12-evidence/source-preservation-final.json`.

### Verification evidence

| Executed check | Result |
|---|---|
| OTC full serial Node suite | 762/762 |
| WGS-84 full serial Node suite | 762/762 |
| Strict scientific suite | 74/74 |
| Final targeted traceability, Markdown, integrity and equilibrium tests | 6/6 |
| Final MathJax rendering | 954/954 expressions |
| Final PDF numbered engineering labels | 234/234 |

Full Node suites passed after the equilibrium correction and first eleven new equation groups. The last four equation groups were documentation-only additions; the final targeted checks passed after all fifteen were added. No numerical assertion or tolerance was weakened. See the `*-final.log` evidence. Earlier failed notation-check attempts are retained as historical evidence. The owner's earlier 15/15 browser acceptance is not fresh evidence for the corrected scene.

### Bidirectional coverage expansion

The authoritative engineering manuscript is revision 1.2, with 21 chapters and 234 numbered engineering groups. Original equation numbers and intentional educational-only gaps remain unchanged. Equation (225) is reconciled with the corrected longitude model; new equations (226)–(240) document additional application relationships and thresholds. These include integrator step caps, time adapters, RIC rate and display singularity policies, relative sampling, secular and SRP displays, CW applicability diagnostics, input domains, scalar stationkeeping estimates, the nominal GEO scene frame convention and tool-specific classification thresholds.

The final structural checks cover 245 engineering requirement records (234 numbered and 11 unnumbered) and 555 registered engineering implementation locations. The source-semantic ledger has 1,108 rows, including public API crosswalks, 230 direct namespace references and 109 reviewed composition/domain entries. The named-function inventory contains 1,660 entries across 74 files. These inventories overlap and are not additive measures of verified equations.

**Remaining coverage gate:** the source-first review is not exhaustive. There are 231 still-unreviewed controller/presentation math-call screening candidates, 243 registered-range candidates (range overlap alone does not establish semantics), and 766 unclassified named functions with no screening hit. Some are pure UI, rendering or data handling, but absence of a screening hit does not establish that. Anonymous callbacks and arithmetic-only expressions also require body-level review. `remaining-semantic-candidates.csv` is the priority queue; `source-function-review.csv` gives the full named-function ledger. Each remaining candidate must be classified as a documented scientific relationship, a delegated operation, a non-scientific display/UI operation, or a new engineering relationship requiring documentation and verification. Do not mark the gate passed until this work is complete. No independent external ephemeris fidelity claim or final release certification is made.

Equation (238) records the nominal GEO scene's substitution of target mean motion for Earth spin in its Earth-fixed-looking view, a Potential Concern in display fidelity rather than a change to canonical ECEF. Equation (230) documents the near-circular display approximation; (234) and (240) identify diagnostic and classification heuristics. Their implementation and limits remain visible in the manuscript. No changes to these behaviors were made.

### Deliverables and remaining limitations

The matching Markdown, LaTeX, PDF, HTML, chapters, traceability database and evidence are included. XeLaTeX compiled the 110-page PDF; all 234 engineering tags were found, no text outside the page bounds was detected, and selected rendered pages were visually inspected. Four small overfull-box warnings remain (largest 8.213 pt), without detected out-of-page text. This is not a new exhaustive visual inspection of every page. The updated repository overlay has not been pushed to GitHub. No merge to main or release acceptance is implied.

---

## Historical initial M12 audit (prior to authorized correction)

The following records the original audit disposition and evidence. The current addendum above supersedes the earlier open equilibrium finding and counts.


**Disposition:** documentation deliverables produced and regression/traceability checks passed; release acceptance **not granted**. One confirmed application error remains uncorrected because source edits were not authorized. Exhaustive bidirectional semantic closure is not claimed. M11E remains closed for its agreed scope. Architecture cleanup and the owner's individual browser review are separate.

## Baseline and scope

- Uploaded archive: `Orbital-Tools-Development-development.zip`; SHA-256 `99e1e97b10495e8dd79ab16cf9be230488e900394c553fcf77439fac4d282179`.
- Previously inspected remote code baseline: `cd72a06d63fba151c919d29e68ee02f2e04392f7`. The uploaded ZIP, not an inferred Git commit, governs this audit; it has no `.git` metadata.
- Engineering library `math/`, shared application `app/`, tool-specific math `tools/`, rendering/controller candidates in `assets/` and tool controllers, tests and original documentation. Educational-only course equations remain in the educational reference; they are not duplicated in the engineering report.
- Original 208 numbered engineering groups and all permanent IDs preserved. Eleven application groups appended as (215)–(225), yielding 219 numbered engineering groups, 230 engineering requirement records (including 11 unnumbered), 507 registered locations. Six educational-only equation IDs remain in the educational reference. Actual public exports: 214; each declaration line verified. The 74-file, 1,659-function syntactic inventory is a screening tool, not proof that every expression is a scientific relationship.

## Executed verification

| Check | Result | Evidence in `docs/m12-evidence/` |
|---|---|---|
| Full OTC regression (initial) | 758/759; integrity manifest only | `regression-otc.log` |
| Full WGS-84 regression (initial) | 758/759; integrity manifest only | `regression-wgs84.log` |
| Full OTC regression (reconciled) | 759/759, 0 failures | `regression-otc-reconciled.log` |
| Full WGS-84 regression (reconciled) | 759/759, 0 failures | `regression-wgs84-reconciled.log` |
| Strict scientific suite | 74/74 | `strict-science.log` |
| Long arcs | 90 records, successful execution | `long-arcs.log` |
| Independent references | Both generators reproduced fixtures | `reference.log`, `m11e-reference.log` |
| Three.js verification | Pinned local bytes verified | `vendor.log` |
| Application probes | 300 independent conic cases and 5 exact singular cases per profile; additional timing and interpolation probes | `application-probes.mjs`, `application-probes.jsonl` |
| Traceability + static Markdown | 2/2, 236 total requirements, 225 numbered across engineering and education | `final-traceability.log` |
| MathJax | 939/939 expressions, 231 display, 708 inline | `math-render.log` |
| PDF | 104 pages, all 219 distinct equation labels, zero out-of-page text boxes, no overfull boxes or missing glyphs reported by final XeLaTeX run | `pdf-quality.json`, `latex-final.log` |
| Browser acceptance | 15/15, owner-reported from M11E; not newly run | `docs/M11E_ACCEPTANCE.md` |

Numerical tests ran under Node v22.16.0. The independent fixtures used the recorded NumPy/SciPy/mpmath environment; see logs. No performance budget or acceptance tolerance was weakened. The three source-integrity discrepancies were due to approved M11E changes (two practice entry points, Orbital Elements controller); reversing each exact change recovered the prior hash. Only the corresponding manifest records were updated. The historical tests remain unchanged.

### Independent application reconstruction

The probe constructs position and velocity in the perifocal plane independently, then applies explicit Rz–Rx–Rz rotations. For each profile it tests 100 elliptic, 100 parabolic (explicit p), and 100 hyperbolic cases with true anomaly in the physical branch. Maximum position error 2.228×10⁻¹² km, velocity error 7.498×10⁻¹⁵ km/s. Ten exact singular display-reference reconstructions (circular equatorial prograde/retrograde, eccentric equatorial prograde/retrograde, circular inclined, each profile) have maximum position error 7.333×10⁻¹² km and velocity error 4.441×10⁻¹⁵ km/s. These comparisons establish FRM-001 within sampled domains; they are not proof of near-singular display identity or all UI behavior.

### Findings and recommended disposition

| ID and classification | Source / equations | Finding and action |
|---|---|---|
| APP-011 — Confirmed Error | `tools/inertial-frame/perturbations/perturbations-math.js`, `createPerturbationModel` lines 18–26, `geoModel` 131–135, `nearestStable` 143–149, `librationPeriodDays` 154–157; controller markers 992–998, `startLon` 1045–1048, `stats` 1131–1143; Eq. (185), (225) | WGS-84 physical equilibrium at 75.0712154216° vs marker 75°; error −0.0712154216°. At fixed marker, actual angular acceleration 9.884378921e−18 rad/s² vs roundoff at true equilibrium. Amplitude/period readout and start offset use fixed markers. Derive arrays from active model and test both profiles. No canonical force error. **Not corrected** (no source-change permission). |
| SVC-001 / APP-001 — Documentation discrepancy corrected | `math/propagation/propagate.mjs::trajectorySampleStep` 17–23; `app/trajectory.mjs::sampleStep` 38–41; Eq. (87), (215) | Portable minimum-timescale and website radius-only cache interval are not equivalent. Corrected report, retained source. Interpolation is not globally error bounded. |
| FRM-001 — Confirmed Correct (tested scope) | `app/orbit-display.mjs::rvFromElements` 14–17; `keepReferenceAngles` 32–52; Eq. (48), (216) | Independent reconstruction evidence closes prior wrapper numerical concern in sampled domain. Manual UI and near-singular substitutions still qualified. |
| FOR-010/011 — Potential Concern | `math/propagation/forces.mjs::approximateSun` 64–69, `approximateMoon` 70–77; Eq. (80)–(81) | Approximate series arithmetic verified; independent high-precision ephemeris and broad epoch accuracy not established. |
| RMO-016 — Optional Improvement | `math/relative-motion/rmoe.mjs::classifyRelativeMotion` 51–57; Eq. (127) | Naming tolerance is heuristic, not a unique physical classification. |
| Ground-track pole — Potential Concern | `tools/inertial-frame/ground-track/ground-track-math.js::longitudeOf` 136–138; Eq. (170), (218) | Longitude physically undefined at pole; direct atan2 display does not signal this explicitly. Do not interpret it as physical longitude. |
| Same-orbit warning — Potential Concern | `tools/inertial-frame/inertial-rendezvous/inertial-rendezvous-math.js::solveCoplanar` 149–168, 170–249; controller 529–535, 564–578, 657–659; Eq. (140), (214) | Equal-radius nonzero phase has no passive wait solution; wrapper sets null wait to zero and returns placeholder events with `status.ok=false`. Controller warns/redirects to co-orbital mode. Do not use placeholder arrival as an accepted plan. Review downstream consumers during cleanup. |
| Nominal GEO and lesson policies — Potential Concern | `tools/inertial-frame/perturbations/perturbations-math.js` 18–26, 60–90, 169–185; Eq. (185), (192)–(193), (223) | Fixed nominal radius, eccentricity freeze and accepted-step reentry policy are explicit approximations; no exact synchronous-radius or continuous event claim. |

### Scope and numerical limitations

The canonical documentation covers vector algebra, time and frames, osculating elements, bound/universal Kepler and radial limits, Cowell integration, central and harmonic gravity, drag, third-body and SRP models, caches and spherical event protection, CW and nonlinear relative motion, maneuvers, propulsion, NMC targeting, ground tracks, mean celestial geometry and secular approximations. Kepler is a point-mass model; Cowell accuracy depends on force-model fidelity, tolerances, geometry, time horizon and integration method. Circular/equatorial angles and radial planes require explicit singular conventions. CW assumes a circular reference and small relative separation; ideal transfer and secular models have restricted physical domains. The full report retains those assumptions, definitions and worked examples.

Structural closure: every numbered engineering group has a unique matching equation ID, source path/function/range and hash in the machine-readable crosswalk. Actual public API export names and their declared source lines match the historical inventory. The additional function inventory flags mapped ranges and unmatched candidates; range overlap does not establish semantic equivalence. Source inspection and new application policy entries improve coverage, but the full controller/rendering candidate inventory and every private numerical expression have not been exhaustively semantically verified. Therefore do not claim universal bidirectional closure. No new high-fidelity external ephemeris validation, mission-grade certification, or individual browser inspection was performed.

## Documentation quality and change log

- `MATHEMATICS.md` revision 1.1 preserves the existing GitHub formatting, derivations and numerical examples; updates scope and incorrect cache and equilibrium statements, adds chapter 20 and Eq. (215)–(225).
- `MATHEMATICS.tex` and `MATHEMATICS.pdf` are the matching full-length reading copies (XeLaTeX, serif body, numbered display equations, table of contents, preserved headings/tables, monospace implementation refs). The PDF is not a separate summary; it retains implementation references and limitations. Portable Markdown variant with dollar delimiters is supplied separately, while the repo master retains its supported GitHub fences. Long table widths and line breaks were adjusted only for print; no equation values were changed. Final equation labels and page bounds checked programmatically; contact-sheet and selected larger-scale visual review completed, not a line-by-line human proofread of all pages.
- `docs/mathematics/`: regenerated 20 chapter files, index and local HTML with 939 MathJax expressions, no remote dependency needed for reading.
- `docs/traceability.json`: added 11 records, clarified FRM-001, SVC-001 and SEC-007 qualifications; preserved permanent IDs and original provenance archive hash. Exact hashes and ranges validated.
- `docs/permanent-migration-manifest.json`: only the three approved M11E UI hashes reconciled; no tests edited.
- `docs/M11E_ACCEPTANCE.md`: fresh M12 execution addendum, original historical records preserved.
- `docs/m12-evidence/`: logs, independent probe, engineering equation CSV, API and function inventories, PDF quality and source-preservation evidence.
- Scientific source, engineering applications, educational applications, browser controls, tests and dependencies unchanged from uploaded ZIP. No architecture cleanup, source fixes, remote commits, or merge performed.

## Acceptance decision

M11E closed. M12 report artifacts and executed verification are delivered as one integrated package. **Final M12/release gate remains open**: APP-011 requires an approved source correction and regression check, comprehensive remaining semantic closure cannot be certified, and owner browser/hosted review is intentionally deferred until after architecture cleanup. The existing scientific acceptance policy remains unchanged. Do not use a blanket 100% correctness claim.

## Reproduction commands

From repository root (development snapshot with these documentation changes):

```sh
CONSTANTS=otc node --test tests/*.test.js
CONSTANTS=wgs84 node --test tests/*.test.js
node --test tests/traceability.test.js tests/markdown-math.test.js
node docs/m12-evidence/application-probes.mjs
node docs/build-mathematics-chapters.js --check
node tests/render-math.js
xelatex -interaction=nonstopmode -halt-on-error MATHEMATICS.tex
xelatex -interaction=nonstopmode -halt-on-error MATHEMATICS.tex
```

The test logs specify executed results; the owner need not execute these commands. The LaTeX source uses XeLaTeX (TeX Live), DejaVu Serif/Mono, Latin Modern Math and standard packages; no separate font files are distributed.
