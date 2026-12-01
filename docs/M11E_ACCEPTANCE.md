# M11E — Scientific and website acceptance evidence

## M11E closeout — 30 November 2026

**Disposition: closed for the agreed M11E scope; final release acceptance is separate.** The owner reported 15/15 pages passing the representative offline browser acceptance suite after the final playback-control fix. The owner also manually confirmed that Test 1 and Test 2 generate problems and the Orbital Elements tool is Kepler-only. The raw local results.json and screenshots were not provided for independent inspection. Individual tool/module visual and hosted-browser inspection is intentionally deferred by the owner until after M12 and the architecture cleanup. It is not waived as a final release consideration.

- Corrected browser acceptance revision: `cd72a06d63fba151c919d29e68ee02f2e04392f7` (development). This is the remote revision associated with the reported successful run; the owner's local Git SHA was not independently supplied.
- `9f5bd00b7161b6074d80d9a314872999c1e3fee3`, `3579a1903c35a43750a4c79b4a826fc7dfed7704`: practice math entry points loaded as ES modules instead of classic scripts.
- `afde7733bccd838a09f79425d565f6cba1e43c04`, `6b10a8a7dc1d3bed0ad0f79207a0479b27127645`: Orbital Elements restricted to Kepler two-body motion; both physical profiles retained.
- `13b6e2cb8daa3dbda499a696ea3cc37b84b755c9`, `11e50580db83456f2d4db621febaaa658f703a23`: corresponding acceptance and capability regression expectations.
- The owner implemented the RMOE compatibility-dialog interaction in the browser harness; the last commit selects visible playback controls and checks state toggling/restoration. Neither fix weakens a physical model restriction.
- Both pinned Three.js files are present in the remote baseline. Git tree metadata matches `vendor/three-pin.json`: module 691648 bytes, blob SHA-1 `282d1087068fab752a7e59b65aaa61c8b0a4be8c`; MIT license 1081 bytes, blob SHA-1 `d33709fbf00f10b928bae20baf72a5c6da92d03a`.
- Historical numerical results (758/758 OTC, 758/758 WGS84, 74/74 strict science) remain scoped to the original tested snapshot below. The owner explicitly declined a new local Node.js run. Fresh full-suite execution after the UI/capability changes is deferred; no new numerical pass count is claimed.
- M12 is one integrated mathematical audit and formal documentation deliverable. The user's subsequent architecture cleanup and visual inspection remain separate; no release or merge to main is authorized by this closeout.

The original sections below are preserved as historical evidence, including their original blocked-browser/dependency statements; the closeout supersedes those statements for the owner-reported representative offline acceptance and the remote pinned-file check.

## M12 execution addendum — uploaded development snapshot

M11E remains closed. The fresh local numerical run was performed by the assistant in the M12 execution environment; no user Node installation was needed. Both physical profiles passed 759/759 tests after reconciling the three already-approved UI file hashes in `docs/permanent-migration-manifest.json`; reversing the exact approved edits reproduced the prior hashes. No scientific source, test assertions, or numerical tolerances were modified. The strict scientific suite passed 74/74, the 90 long-arc records were rerun, independent fixtures reproduced, and pinned Three.js bytes verified. The prior owner-reported 15/15 automated browser acceptance is unchanged; the raw browser result and individual/hosted visual inspection remain deferred. See `docs/M12_AUDIT.md` and `docs/m12-evidence/` for the new snapshot and evidence. The following original milestone text remains historical.

## Scope and disposition

Source baseline: GitHub `GNehls/Orbital-Tools-Development`, `development`, commit `dde18586b21aac58b01769323cd279fee369d82a`, Git tree `deb4ed67ebdd78711d1471c1d74f1d85fed7ccdc`. The supplied M11D snapshot was reconstructed to that exact tree. No remote changes were made. M11E's scientific tests pass on the documented scenarios. This is **not a completed release acceptance**: actual dependency installation, full browser interaction and visual acceptance remain blocked in the execution environment. The candidate retains the existing CDN recovery fallback. No additional architecture, educational equation changes, constant values, CSS or page-markup redesigns were introduced. M12 remains responsible for final semantic coverage reconciliation and formal engineering documents.

## Findings and implemented corrections

| Finding | Classification and correction | Implementation |
|---|---|---|
| Near-circular/equatorial reconstruction snapped valid small orbital geometry to ideal singular geometry; baseline 10,000-state probe produced 44.33 mm maximum position error against 1 mm target. | Confirmed Error, corrected. Retain approximate display substitutes independently of precision reconstruction. New maximum 1.5271 micrometers on the same seed. | `math/orbital-elements/elements.mjs::elementsFromState`, lines 33–54, Eq. (44)–(45); `app/orbit-display.mjs::elementsFromRv`, lines 18–26. |
| Public conic velocity admitted true anomaly outside physical conic branch. | Confirmed Error, corrected; reject nonpositive branch denominator, preserve signed eccentricity geometry used by apsis-oriented callers. | `math/orbital-elements/elements.mjs::conicVelocity`, lines 96–100, Eq. (47). |
| Public circular geometry accepted negative radius or inclination outside [0, pi]. | Confirmed Error, corrected; require positive radius and physical inclination. | `math/frames/frames.mjs::circularOrbitGeometry`, lines 94–97; circular specialization of Eq. (30), (46)–(48). |
| Synodic period cancellation for almost identical periods. | Confirmed Error, corrected; compute smaller period divided by relative period difference normalized by larger period; equal periods yield null. | `math/celestial/celestial.mjs::synodicPeriod`, lines 17–21, Eq. (175). |

Engineering `canonical` preserves geometry down to a 32-machine-epsilon numerical resolution convention. Display tolerances and null classical angles are independent; near singular classical angles themselves are ill-conditioned and cannot be guaranteed unique. Exactly radial/unresolved planes have no angular reconstruction. No physically unsupported force models or integrators were added.

## Execution and numerical acceptance

Both complete serial Node regression suites passed: OTC **758/758**, WGS84 **758/758**; strict scientific suite **74/74**. Each complete run includes the 13 new acceptance tests (which themselves exercise both profiles). These are not additive independent test counts. The independent reference generator (`tests/m11e-reference.py --check`) reproduced its fixtures with Python NumPy 2.3.5, SciPy 1.17.0 and mpmath 1.3.0; original `tests/reference.py --check` passed. Native Chromium 144 isolated ES-module check passed for 12 tool math modules, not full page navigation. All 900 seeded practice records (15 sections, 60 per section) were byte-identical against M11D, with zero generation errors. Constant catalog preservation passed. Original integrity check preserves 118 original files and 16 page-markup prefixes; 114 original paths are explicitly reviewed/moved/removed. MathJax rendered 928/928 engineering expressions; 208 numbered anchors, 225 traceability records across the engineering and separate education references. No prior numerical thresholds relaxed. Final traceability wording/coverage and browser harness/installer files were added after the full Node runs; the traceability and integrity tests were rerun afterward.

The proposed M11D accuracy requirements are scenario-specific. The following budgets were fixed in the test code before acceptance runs. They are not guarantees for all possible floating-point inputs, time horizons or physical conditions.

| Capability and finite acceptance domain | Acceptance target | Largest observed error / result |
|---|---|---|
| COE reconstruction, 10,000 seeded point-mass conics per profile, p 13,000–83,000 km, eccentricities from exactly circular through near-parabolic/parabolic/hyperbolic, inclinations near 0 and pi as well as general inclinations; away from open-conic asymptotes | 1 mm, 1 micrometer/s | 1.5271 micrometers position; velocity < 0.00002 micrometer/s; pass |
| Signed universal round trips, same states, times within +/-3000 s; mathematical point-mass arcs, not an exterior-Earth assertion | 1 mm, 1 micrometer/s; normalized energy and relative angular momentum <= 1e-10 | Position 0.120 micrometer; pass |
| Rotating Earth and RIC round trips, same seed | 1 mm, 1 micrometer/s | ECEF 0.1302 micrometer; RIC 1.333e-12 m; pass |
| 144 independently constructed conic arcs and 24 radial signed short arcs, external-to-engine SciPy reference calculations; exterior sampled nonradial periapses 6900–30000 km, bounded times | Analytical position 1 mm; numerical short-arc 1 cm / 10 micrometers/s; radial analytical 1 mm | Analytical 4.366e-8 m; radial 7.276e-9 m; RK4 3.052e-6 m; PD78 2.130e-7 m; pass |
| 320 CW matrix-exponential cases (independent SciPy state-transition calculation) | 1 micrometer, 1 micrometer/s | 4.471 nm position; pass. Linear-model error against exact relative motion is separate. |
| 192 ground, time, GEO geometry and averaged J2 model reference cases; explicit epoch and uniform-angle offsets within one year of J2000, stated model only | 1e-10 rad angle, 1e-17 rad/s rate, 1e-12 elliptic integral | 4.237e-13 rad; 1.106e-21 rad/s; elliptic integral < 1e-12; pass |
| 32 existing matched-force solver comparisons across profiles, J2, J3/J4, J22, drag, Sun/Moon, SRP and combinations; signed short arcs, original settings | RK4 0.1 m / 0.1 mm/s; PD78 0.01 m / 0.01 mm/s | RK4 0.2182 mm; PD78 0.007105 mm; pass |
| 2,000 seeded ideal Hohmann, combined plane change and propulsion scenarios (1,000 per profile); circular radii 6700–41700 km, masses 100–5000 kg, positive Isp/thrust | 1 micrometer/s dV; 1e-8 kg mass; 1e-8 s thrust duration | dV 7.106e-15 km/s; duration 9.314e-10 s; pass |
| Surface/cache | Existing conservative interpolant, signed-time, endpoint and actual stop tests | Pass existing regression; not rigorous physical collision certification |
| Education | 900 seeded records exact equivalence | Byte-identical; pass |

The complete machine-readable metrics are in `m11e-evidence/acceptance-metrics.jsonl`; reference fixtures and actual assertions in `tests/m11e-reference.json` and `tests/m11e-acceptance.test.js`. Randomized cases exercise finite scenarios and invariants, not all possible inputs. The 680 independent reference records are 144 conic, 24 radial, 320 CW and 192 geometry cases. The 32 force comparisons reuse the existing independent fixtures; they are not 32 new independent force models. Numerical agreement is for matched equations, not measured physical ephemerides or high-fidelity real-world orbital prediction.

## Long-duration propagation

Reran `node tests/audit-long-arcs.mjs`: 90 records, no failures, using the independent high-precision and J2 reference fixtures from M11C. Three two-body cases a=7000,10000,26600 km, e=0,.25,.74; both profiles; 2000 RK4 nominal steps per characteristic period, default PD78 tolerances. Position error in meters, maximum across sampled cases; 1000-revolution PD78 is circular only. RK4 was not run at 1000 revolutions.

| Revolutions | Kepler | Universal | RK4 | PD78 |
|---:|---:|---:|---:|---:|
| 1 | 8.772e-8 | 1.526e-7 | 0.001031 | 0.000155 |
| 10 | 7.636e-7 | 7.636e-7 | 0.012241 | 0.002595 |
| 100 | 1.308e-5 | 1.302e-5 | 0.208852 | 0.451938 |
| 1000 | 7.689e-5 | 7.696e-5 | not tested | 8.773890 |

The 1 mm analytical, 1 cm one-orbit numerical, 1 m hundred-orbit numerical and 10 m circular PD78 1000-orbit budgets pass on these samples. The J2 ten-orbit comparisons with a 2 s maximum step show RK4 0.259519 mm and PD78 0.019344 mm maximum position discrepancies. Reference resolution difference at most 0.005665 mm. Detailed energy drift, step counts, velocity errors and reference differences are recorded in `m11e-evidence/long-arcs.jsonl`. Local error tolerance does not bound global phase or position error.

## Integration convergence and adaptive control

The existing rooted-tree order-condition checks remain in place. A separate nondimensional circular orbit integrated over one period provides a known exact terminal state. With 16,32,64,128,256 uniform steps, RK4's final measured refinement order is 4.1666; the PD78 primary solution exhibits orders 8.8734 and 8.9952 on the first two refinements, embedded solution 7.6081 and 7.3511. Later PD78 primary refinements approach the roundoff floor. These are observed error slopes on one smooth case, consistent with 4 and 8/7 formal order; they do not demonstrate a ninth-order method. Five circular revolutions, same numerical relative/absolute tolerances at each level (absolute position km, velocity km/s):

| Tolerance | Worst position discrepancy | Accepted steps | Rejected trials |
|---:|---:|---:|---:|
| 1e-9 | 86.767 mm | 127 | 0 |
| 1e-11 | 2.350 mm | 192 | 4 |
| 1e-13 | 0.021311 mm | 326 | 6 |

Rejections do not advance accepted time. Error decreases with tolerance in the sampled case. Original all-forces five-orbit median-of-five budget of 50 ms passed: OTC 47.6 ms, WGS84 44.9 ms; individual runs exceeded 50 ms, hardware/load dependent.

## Engineering equation and API coverage

`m11e-evidence/engineering-equation-coverage.csv` has 219 engineering requirement records (208 numbered groups, 11 unnumbered crosswalk records) expanded into 482 implementation/caller locations. `m11e-evidence/public-api-coverage.csv` inventories all 214 exported names and checked declaration lines, with direct traceability, or manually classified composition/data/validation links. These crosswalks are not proof that every private or application-level mathematical expression has been semantically audited; that final bidirectional closure remains an explicit M12 gate. Six educational-only groups remain outside the engineering manuscript; no equation numbers changed. Existing concerns on approximate Sun/Moon physical accuracy, exact interval/epoch limits, naming heuristic, application wrappers and cache-policy equivalence remain qualified. No precision external ephemeris validation was required or performed. No human peer review or formal certification claimed.

## Website and dependency acceptance — blocked

Actual navigation to intercepted `https://orbital.test` was blocked by Chromium's administrator policy for all 15 pages; an actual localhost navigation attempt was also blocked. The separate isolated Chromium ES-module test passed, which does not establish scene rendering, layout or control behavior. A DNS failure prevented retrieving the Three.js bytes. Upstream tag r170 / version 0.170.0 tree and exact blob identities were checked through GitHub: `vendor/three-pin.json` pins module (691648 bytes) and MIT license (1081 bytes). `scripts/fetch_vendor.py` validates byte counts and Git blob SHA-1 identities before swapping the folder. `.gitattributes` preserves upstream newline bytes. The synthetic installer test passed, including rejection of a corrupted second download and preservation of existing files; it is not evidence of downloading Three.js. Actual `vendor/three/` files are **not included** in this candidate. CDN remains recovery fallback until verified local files are committed; the offline test rejects external requests.

From the repository root on a machine with network access:

```bash
python scripts/fetch_vendor.py
python scripts/fetch_vendor.py --verify-three
python -m pip install -r tests/requirements-reference.txt
python -m playwright install chromium
python tests/browser-acceptance.py
```

On Windows use `py` instead of `python` if necessary. Install dependencies with the documented Python 3.13 environment. The new browser harness serves localhost, blocks external requests, exercises representative settings and animation/step controls on all 12 visualization tools, the home page and 2 practice pages, and saves screenshots/results under ignored `m11e-local-acceptance/`. It has been syntax-checked and inspected against DOM/source selectors but has not executed successful page interaction here. Failures must be investigated, not ignored. Inspect screenshots and manually exercise tool-specific controls, camera movement, numerical outputs, responsive layout, practice answers and share-link behavior. Automated representative checks do not establish visual equivalence. Commit `vendor/three/three.module.min.js` and `vendor/three/LICENSE` after hash verification. Review site in at least the intended supported browsers before release. No browser/admin restriction bypass was attempted.

## Reproduction and release status

- Node 22+; `CONSTANTS=otc node --test --test-concurrency=1 tests/*.test.js` and WGS84 analog (PowerShell: `$env:CONSTANTS='otc'` then command). Run performance tests serially without other heavy workload.
- `STRICT_SCIENCE=1 node --test tests/scientific-regression.test.js` (PowerShell set environment variable before command). `python tests/m11e-reference.py --check`, `python tests/reference.py --check`, `node tests/audit-long-arcs.mjs`, `python tests/vendor-install-test.py`, `node tests/verify-constant-profiles.js`.
- `node tests/golden/capture-practice.js before.json <M11D-root>` and equivalent after, then compare; generated records were byte-identical. `node tests/traceability.test.js` or Node test runner with integrity tests. `python tests/browser-foundations.py` isolated smoke. MathJax rendering and HTML generation use existing documented tooling.
- Release objective remains conditional: actual dependency bytes, offline full UI and visual acceptance, final M12 semantic crosswalk closure, formal engineering Markdown/HTML/LaTeX/PDF reconciliation. No exhaustive source hunt, independent human peer review or high-fidelity model expansion required. Remaining scientific limitations include finite test domains, approximate Earth orientation/ephemerides/atmosphere, conservative interpolant rather than physical collision proof, and non-universal long-duration error guarantees.
