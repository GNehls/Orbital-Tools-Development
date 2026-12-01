# M12 — integrated mathematical audit and engineering documentation

## Owner-authorized scope and numbering reconciliation — 1 December 2026

**Current disposition:** SEM-01 corrected by restricting Orbital Maneuvers to ideal Keplerian two-body motion. SEM-02 remains a confirmed, deliberately deferred Burn Sandbox defect; no Burn Sandbox implementation was changed. M12 exhaustive bidirectional semantic coverage and final release acceptance remain open. M11E remains closed. This is a cumulative update to verified development commit `3507e0af3ca044bb04961d4a697fd858775e46d8`, incorporating the unpushed revision 1.3 semantic-review overlay and the present owner-approved corrections. No remote push or merge performed.

| Finding | Current disposition | Implementation and evidence |
|---|---|---|
| SEM-01 / APP-027, Equation (235) | Confirmed Correct for the supported ideal model; former perturbed replay mode is no longer supported. | `app/tool-capabilities.mjs` lines 14, 35–61 rejects Cowell, integrators and forces on this route and preserves unrelated site preferences. `tools/inertial-frame/orbital-maneuvers/orbital-maneuvers-scene.js::transferPropagated` lines 861–873 explicitly calls Kepler; `satelliteTransfer` 875–887 and `satellitePlane` 889–896 retain ideal geometry. Both physical profiles remain selectable. `tests/ideal-maneuver-replay.test.js` verifies 32 raising/lowering transfer cases over four plane inclinations, position continuity at the opposite apsis and arrival speed, including attempted persisted/shared Cowell settings. `tests/tool-capabilities.test.js` verifies route restrictions and analytical scene dispatch. `tests/browser-acceptance.py` expects the restricted controls. Actual browser playback has not been rechecked. |
| SEM-02 / APP-028, Equation (236) | Confirmed Error — deferred by owner for future Burn Sandbox redevelopment. | `tools/relative-frame/burn-sandbox/burn-sandbox.js::burnNow` 376–395, `exactChain` 96–115, `updateBeforeAfter` 297–324. The physical RIC impulse must be applied to inertial velocity; then transform actual pre/post states to the chosen relative coordinates. Existing numerical diagnostic and limitations retained. Not a passing correctness assertion. |

### Continuous display numbering (revision 1.4)

The engineering master, LaTeX/PDF and HTML/chapter copies use equations (1)–(241) in uninterrupted manuscript order. The six educational-only relationships use a separate sequence (E1)–(E6). Permanent IDs are unchanged; the old labels are mapped in `m12-evidence/equation-number-crosswalk.csv`. The former gaps (199), (200), (201), (204), (206), (207) have been eliminated without importing course-only equations into the engineering report. `docs/traceability.json`, current engineering and public-API crosswalks, source comments, active module guides and the traceability test use the reconciled labels. Equation number fields are scoped by manuscript; E-prefixed display labels are generated for the educational scope. `tests/traceability.test.js` now checks manuscript order and continuity separately instead of treating the two documents as one numbered series. Historical milestone reports, diagnostic records and source/function/expression review inventories below retain their original snapshot labels/hashes and classifications; use the crosswalk for historical labels. They are not current source-hash or acceptance certifications. Current primary references and source hashes were rechecked. The active engineering coverage matrix contains 241 numbered groups, 252 engineering requirements and 576 implementation/caller locations. Canonical and educational runtime equations are unchanged; comment-only renumbering is recorded with before/after digests in `m12-evidence/numbering-scope-source-changes.json`. The owner-approved scope correction changes only the maneuvers capability/scene/controller and relevant tests, not the general Cowell engine or Inertial Rendezvous.

### Executed verification

| Check | Result | Evidence |
|---|---|---|
| OTC full serial suite, initial | 763/764; one existing hardware-sensitive timing-budget failure (55.8 ms median, limit 50 ms) | `m12-evidence/scope-numbering-regression-otc.log` |
| OTC full serial suite, isolated rerun | 764/764, 38.3 ms median | `m12-evidence/scope-numbering-regression-otc-rerun.log` |
| WGS-84 full serial suite | 764/764, 45.5 ms median | `m12-evidence/scope-numbering-regression-wgs84.log` |
| Strict scientific suite | 74/74 | `m12-evidence/scope-numbering-strict-science.log` |
| MathJax / static HTML | 961/961 expressions; 241 numbered anchors | `m12-evidence/scope-numbering-math-render.log`, `scope-numbering-html.log` |
| PDF | 115 pages; all 241 engineering labels; no out-of-page text blocks; selected revised pages visually inspected | `m12-evidence/scope-numbering-pdf-quality.json`, `scope-numbering-latex.log` |

No numerical tolerances or performance thresholds were relaxed. The isolated rerun does not establish a universal runtime guarantee. XeLaTeX succeeded twice; 31 overfull-box warnings remain (maximum 49.32 pt); the revised pages were visually inspected and page bounds checked for all pages. Full browser and hosted visual acceptance remain deferred. The previous 15/15 M11E result is historical, not a fresh run of this revision. The original semantic review identified remaining unreviewed expressions; neither renumbering nor the scope change closes that gate. The historical findings and evidence below are retained for provenance, with SEM-01 and equation numbering superseded by this section.

---

## Source-first follow-up — audited development commit `3507e0af3ca044bb04961d4a697fd858775e46d8`

**Disposition: two further application defects confirmed; exhaustive semantic closure not established.** The prior numerical verification on this commit remains valid within its existing scope. Neither defect was tested by the prior passing suites. No application, canonical, educational or existing test source has been modified in this follow-up. A new standalone diagnostic confirms the discrepancies rather than treating them as passing correctness requirements. The owner has not explicitly authorized these newly identified source fixes.

| Finding | Classification | Source and consequence | Recommended action |
|---|---|---|---|
| SEM-01 | Confirmed Error | `tools/inertial-frame/orbital-maneuvers/orbital-maneuvers-scene.js::transferPropagated`, 861–873; `satelliteTransfer`, 875–887. At planned arrival the scene copies ideal P2 rather than achieved propagated position. `satellitePlane`, 889–896, is entirely ideal geometry. Equation (241). | Preserve the achieved position/velocity through every timed physical impulse, or restrict the tool to Kepler and clearly describe ideal planning. Test both profiles with J2 and combined burns. |
| SEM-02 | Confirmed Error | `tools/relative-frame/burn-sandbox/burn-sandbox.js::burnNow`, 376–395; `exactChain`, 96–115; `updateBeforeAfter`, 297–324. Exact curvilinear coordinate rates receive a physical rectilinear impulse directly; stored inertial states are also reconstructed as if the chosen coordinates were rectilinear. Equation (242). | Use actual pre-/post-impulse inertial states and target basis at the same accepted epoch; convert both back to selected coordinates; distinguish CW-derived modal diagnostics from exact coordinates. Test separated targets and both axis conventions. |
| SEM-03 | Potential Concern | `tools/inertial-frame/inertial-rendezvous/inertial-rendezvous-math.js::stateAt`, 97–105, returns r/v but drops accepted time and stopped status for arbitrary Cowell query; `flown` 65–89 checks burn/arrival states. | Propagate accepted-time status through all scene query results; add stopped-state scenario. Not dynamically reproduced in this follow-up. |
| SEM-04 | Optional Improvement | Frame morph uses nominal mean motion and current RIC axis, not exact historical rotation in transition. Equation (243). | Clearly label transition illustrative; exact end frame retained. |
| SEM-05 | Potential Concern | Fixed GEO sheet angular frequency 0.0000729212 rad/s may differ from selected profile's nominal model. Equation (247). | Distinguish nominal explanatory sheet from active simulation. |

For SEM-01, PD78 with only J2 enabled, 7000/14000 km equatorial transfer and UTC epoch 2026-01-01, yielded an 87.14281481285565 km ideal-to-achieved endpoint discrepancy (OTC) and 87.142547258111 km (WGS-84). The controller source switches to ideal P2. These are numerical diagnostics of source-defined behavior, not browser observations. For SEM-02, a 10 m/s in-track physical impulse at a curvilinear (0,100,50) km relative position and 7000 km target radius yields a true radial rate increment of 0.1428486396 m/s instead of the recorded zero; at a -10 km in-track perch it yields -0.0142857094 m/s. `tests/semantic-audit-probes.mjs` and `m12-evidence/semantic-audit-probes.jsonl` reproduce both cases. The diagnostic assertions reproduce known discrepancies, not release acceptance.

### Documentation and remaining review

Revision 1.3 appends equations (241)–(247), preserving previous IDs and educational exclusions. The corrected source-first crosswalk also removes incorrect earlier descriptions of `dragPhase`, `nodeDirection` and `perigeeDirection`: they are classification labels, not anomaly or basis calculations. Registered-range and function-context associations are separated from actual correctness classifications.

The registered engineering crosswalk now contains 241 numbered groups, 252 requirements and 573 source locations. All 38 previously unresolved canonical private named functions have source-context associations. The previous named-function ledger now has 34 range candidates, 226 unreviewed candidates, and 754 unclassified functions. The new AST inventory includes 2497 function/callback bodies and 4551 expression-bearing statement groups; 2684 groups still require expression-level review. These counts overlap and do not constitute missing-equation or error counts.

Final targeted Markdown and traceability tests passed 2/2. MathJax rendered 961 expressions and 241 equation anchors. XeLaTeX compiled 114 pages; all 241 engineering equation labels are present and no text blocks were outside the page boundary. The compilation retained 36 overfull-box warnings (largest 49.32 pt); selected revised page 112 was inspected, not every page. No new full numerical regression run is claimed: the original implementation and existing tests remain byte-identical to the verified development snapshot.

The added machine-readable ledgers explicitly account for screened anonymous callbacks and arithmetic expressions, with exact source path, range and SHA-256; they do not certify exhaustive semantic review. `expression-review.csv` labels a registered-range intersection as an association only. Source expressions are screened by the TypeScript parser, not a complete dataflow proof; no claim is made that a lack of a screen hit establishes absence of scientific logic. New source inventory generator is in the evidence directory. The bidirectional semantic gate and final M12 acceptance remain open. The earlier M11E closeout remains unchanged. Manual browser inspection is still deferred.

---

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
