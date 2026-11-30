# M2 — Baseline and scientific verification infrastructure

**Status:** Test infrastructure delivered; real-browser and production packaging gates open. No production changes authorized or made.  
**Source:** Original `OTC-OW-Pages-main.zip`, SHA-256 `b7ba0d15a1dbbaadd2adabef19be73bb8a185cdb367cb3535cd3ce365517bd43`.  
**Governing specification:** `docs/ARCHITECTURE.md`, revision 1.0.  
**Snapshot:** 232 original files. All original files must remain byte-for-byte unchanged at M2.

> Historical record from M2: active test filenames were renamed by purpose during M3. See `M3_FOUNDATIONS.md` for the rename map and current commands. The historical paths and logs below are intentionally retained.

## 1. Scope and change control

M2 adds tests, reference fixtures, evidence and documentation only. Existing `math/`, `tools/`, `study/`, `assets/`, site HTML/CSS, vendor files and original tests are unchanged. There is no source refactor, solver deletion, mathematical correction, new visualizer, or draft of the technical manuscript. DP45/RKF45 remain in the frozen baseline; their retirement belongs to the approved production integration milestone. Existing intentionally independent course exercises remain intact. No Git history was available in the original ZIP.

## 2. Executed baseline tests

Node.js 22.16.0, Python 3.13, NumPy 2.3.5, SciPy 1.17.0. The source archive digest matches the M1 manifest. All 232 original files were checked for path, byte count and SHA-256 in the delivered tree.

| Execution | Result | Performance benchmark median |
|---|---|---:|
| Original course environment, concurrent run with WGS84 | 13/14 files passed | 54.3 ms (failed) |
| Original WGS84 environment, concurrent run with course | 13/14 files passed | 81.4 ms (failed) |
| Original course environment, serial | 14/14 files passed | 33.8 ms (passed) |
| Original WGS84 environment, serial | 14/14 files passed | 31.0 ms (passed) |
| New independent science, normal mode | 56 passed; 12 TODO failures | — |
| New independent science, strict mode | 56 passed; 12 failed | — |
| All new M2 tests, normal mode | 61 passed; 12 TODO failures | — |
| Combined original + new suite, serial course environment | 75 passed; 12 TODO failures | — |
| Combined original + new suite, serial WGS84 environment | 75 passed; 0 non-TODO failures; 12 TODO failures | — |
| Reference fixture regeneration | Passed | — |
| Math-only tool snapshots | 15 entry points × 2 profiles, plus 8 selected propagation-mode cases | — |
| Native ESM/classic proof of concept, Node | Passed, isolated fixture | — |
| Real browser smoke test | Blocked, 15/15 navigations | — |

The original suite's 50 ms benchmark is retained, not weakened. Concurrent runs demonstrate load sensitivity, rather than proving a physics defect. Some original test files do not read `CONSTANTS`; the new independent fixtures explicitly bind each profile. Nine GMAT scenarios remain pending, not passing external comparisons. Logs are in `docs/m2-evidence/`.

## 3. Independent reference methodology

`_tests/reference.py` uses the central Newtonian Cartesian ODE, independently integrated by SciPy DOP853, with relative tolerance 2.5e-14 and absolute tolerance 1e-13. A second calculation at rtol=1.1e-13 and atol=1e-12 checks sensitivity; these are empirical numerical cross-checks, not certified bounds. Circular solutions are also compared against exact trigonometric motion and stored analytically. Cases include zero time, signed time, one circular revolution, the example report's three times, high-eccentricity periapsis, open conics and a short radial-outward case. Each is tested under both course and WGS84 constants (26 two-body fixtures total). The radial test covers a short interval only, not collision passage or general radial behavior.

For perturbed RIC motion the independently differentiated specific J2 potential is

$$ U_{J2}=\frac{\mu J_2 R_E^2}{2}\left(\frac{3z^2}{r^5}-\frac{1}{r^3}\right). $$

The reference integrates the target under central gravity and the negative gradient of this potential. It constructs the orthonormal row matrix $Q=[\hat R^T;\hat I^T;\hat C^T]$ at signed times, uses Richardson-extrapolated central differences for $\dot Q$, and checks sensitivity at smaller steps. For constant relative coordinates $\rho=[0,0,100]^T$ km, it independently constructs $r_c=r_t+Q^T\rho$ and $v_c=v_t+\dot Q^T\rho$. The expected relative velocity is zero. This is not a propagation of the chase along a physically constrained path; it constructs its instantaneous state for a coordinate-rate test. No JavaScript production functions are used to create these reference data.

| Criterion | Proposed controlled-case limit |
|---|---:|
| Kepler position norm | 1e-6 km (1 mm) |
| Kepler velocity norm | 1e-9 km/s (1 µm/s) |
| PD78 position norm | 1e-5 km (1 cm) |
| PD78 velocity norm | 1e-8 km/s (10 µm/s) |
| RK4 high-e test | 0.1 km position, 1e-4 km/s velocity |
| RIC position / rate | 1e-8 km / 1e-8 km/s |

These are fixture-specific provisional acceptance budgets defined in the reference generator before running the new JavaScript assertions. They are not a flight-accuracy specification. PD78 passing the selected cases does not verify its full tableau, formal order or adaptive-control behavior. RK4's eventual step-selection policy and performance/accuracy tradeoff require owner review. A failure of the position assertion can prevent a subsequent velocity assertion from running, but both discrepancy norms are logged for the high-e test. Both forward and inverse RIC checks are distinct tests.

## 4. Known defects independently reproduced

### CE-01 / INT-001 — high-eccentricity RK4 step selection

Source: `math/propagation/cowell.js`, `propagate`, lines 92–108. Case: rp=7000 km, e=0.99, dt=3600 s, pure central gravity. The speed at periapsis is set by vis-viva. Period-only timestep selection results in a single step.

| Profile | Steps | Position discrepancy (km) | Velocity discrepancy (km/s) |
|---|---:|---:|---:|
| course | 1 | 14247.623784695 | 5.781177480 |
| WGS84 | 1 | 14247.623851632 | 5.781177504 |

This defect belongs to step selection, not necessarily the RK4 stage formula itself. Test `TEST-RK4-HIGH-E` is an accuracy gate and currently fails both profiles. Proposed correction: independent local resolution/step-policy tests and bounded work, without changing the public integrator choice.

### CE-02 / FRM-002 and FRM-003 — RIC velocity transport

Source: `math/relative-motion/exact.js`, `basisFromRv`, lines 102–109; `relativeFromRv`, lines 138–146; `chaseRvFromRic`, lines 199–204. Target osculating circular r=7000 km, inclination 51.6°, argument of latitude 40°, J2 on. The 100 km cross-track offset is deliberately large enough to make the omitted term measurable. Course profile: reported in-track rate 9.0954334687e-5 km/s, inverse inertial velocity discrepancy 9.0954334687e-5 km/s. WGS84: 9.0954055890e-5 km/s in both directions. The target frame derivative includes rotation about R due to the cross-track acceleration; the source uses only the C component. This reproduces the earlier audit in a different geometry. Four assertions fail. Position geometry agrees. A forward/inverse round trip alone could conceal the shared error.

### CE-03 / ORB-001 — conic classification and radial singularity

Source: `math/elements.js`, `elementsFromRv`, lines 50–87. The escape-speed and 12 km/s tangential cases are reported as `elliptical equatorial`; escape-speed produces an enormous finite semimajor axis due to roundoff. The radial outward case is reported as `elliptical inclined`, with NaN argument of periapsis and true anomaly. Six tests fail (three cases × two profiles). The correct policy must distinguish unsupported or undefined classical elements from a physically valid state. Current elliptic/circular labels pass the selected cases. Exact diagnostic schema, singularity tolerances and parabolic reconstruction remain to be settled in M4.

## 5. Distinct roles of regression and scientific fixtures

`_tests/m2-tool-baseline.js` extracts each page's actual ordered math script list from the original HTML and evaluates it in a fresh Node VM with fixed epoch and simulated localStorage. The page-specific math module loads after its shared dependencies. It snapshots representative functions from the home page, 12 tool pages and two practice pages, with both profile settings. Practice math intentionally remains course-based. It also samples selected relative-motion outputs in rectilinear and curvilinear coordinates under Kepler, RK4, PD78 and PD78+J2, both constant profiles. The harness checks a settings switch, persistence on simulated reload, and temporary shared settings. Values are compared with an absolute + relative tolerance, not exact floating-point serialization. `m2-tool-baseline.json` is a behavior snapshot, not an independent oracle. Its inputs are defined in the generator; do not rewrite it to hide unexpected regressions. Intended scientific changes require review, a corresponding independent test, and an approved fixture update.

The harness does not run rendering, actual page script event handlers, animations, camera controls, UI interactions or the site's full loader in a browser. It reads real loader lists but does not execute their DOM loading code. The existing mocked relative-motion explorer tests complement this limited baseline, not substitute for actual browser verification.

## 6. Compatibility and documentation pilots

`m2-compatibility.mjs` provides one illustrative ES module function, specific mechanical energy, with explicit inputs. The test derives a classic-script facade from that one fixture and checks agreement with native ESM and the existing CommonJS-loaded engine for both profiles. The VM harness checks that synchronous evaluation makes the function available before the next dependent math script; a simulated deferred evaluation does not. The fixture-only string replacement is not a general-purpose transpiler and is not a proposed production build system. No production formulas were relocated. Native ESM is conditional; a synchronous legacy registry or generated classic compatibility layer remains the safest candidate under protected HTML loaders. Do not adopt a dynamic-import-only bridge under the assumption it initializes synchronously.

The equation comment pilot maps `@eq ORB-001` from pending to illustrative Eq. (14) in memory and confirms the comment sits immediately above the mathematical return statement. The original fixture remains pending. Final equation numbering, LaTeX/Markdown generation, exact line-range synchronization after comments, and a durable general comment tool remain open. `docs/traceability.json` establishes eight initial stable requirement records with source digests, function names, exact ranges, test IDs and explicit status. All final equation-number fields are null. These are initial records, not a comprehensive requirement/coverage matrix; do not report 100% traceability.

## 7. Browser blocker and release gate

A real Chromium 144.0.7559.96 run was attempted using Playwright 1.57.0. All 15 page navigations to a local static test server were blocked with `net::ERR_BLOCKED_BY_ADMINISTRATOR`. No renderer or browser settings check completed; the browser compatibility pilot also did not run. See `_tests/m2-browser-results.json` and `docs/m2-evidence/browser2.log`. Additionally Three.js is absent from the original archive, and the original site's CDN fallback cannot support a deterministic offline browser regression run unless the vendor dependency is available. The script defaults to offline mode; `--online` permits CDN requests where authorized. Its output is a smoke-test diagnostic, not a complete browser acceptance suite. To close this gate, run in an authorized browser environment with the pinned vendor dependency supplied in a test environment, review navigation/errors, and establish actual control/animation/rendering tests against unchanged tools before production migration. The source manifest does not allow adding vendor files to the M2 delivered tree.

## 8. Reproduction commands

From the extracted repository root (Node.js 22.16.0; Python 3.13 environment):

```sh
# Verify all original paths/digests and M2 addition policy
node --test _tests/m2-integrity.test.js
# New tests: known defects are TODO, NOT accepted scientific results
node --test --test-concurrency=1 _tests/m2-*.test.js
# Strict scientific gate: must fail until defects fixed (exit 1 on M2)
STRICT_SCIENCE=1 node --test _tests/m2-science.test.js
# Original + new tests, serial (known TODOs remain visible)
node --test --test-concurrency=1 _tests/*.test.js
CONSTANTS=wgs84 node --test --test-concurrency=1 _tests/*.test.js
# Independent verification environment; install into a virtual environment outside repository
python -m pip install -r _tests/requirements-m2.txt
python _tests/reference.py --check
# Tool math snapshot check; no production edits
node _tests/m2-tool-baseline.js
# Browser diagnostic, from authorized environment with Chromium installed
python _tests/m2-browser.py --chromium /path/to/chromium
```

Use `$env:STRICT_SCIENCE='1'` or `$env:CONSTANTS='wgs84'` in Windows PowerShell and clear the environment variables afterward. `reference.py` without `--check` and the snapshot command with `--write` intentionally regenerate fixtures; do not run those during ordinary regression checking. Known TODO tests are executed; strict mode requires all assertions. Remove TODO classification when defects are corrected and keep strict mode mandatory for scientific release. Existing performance tests may fail on slower hardware. Raw logs are supplied from this environment; they are evidence, not promised future results.

## 9. M2 exit checklist

| Requirement | Status |
|---|---|
| Source manifest verified | Complete |
| Original test suite reproduced | Complete; timing sensitivity documented |
| Deterministic tool math inputs/outputs | Complete for selected scenarios; not exhaustive |
| Three defects reproduced independently | Complete |
| Python reference calculations and fixtures | Complete for initial cases |
| Initial requirement traceability | Complete for eight starter records |
| Equation comment synchronization pilot | Complete on a fixture only |
| Node/VM compatibility pilot | Complete at limited proof-of-concept level |
| Actual browser baseline and compatibility | **Blocked** |
| Final packaging choice / owner review | **Open** |
| Complete scientific verification | Future milestones; not claimed |

Recommendation: authorize M3 only as a protected, isolated mathematical-foundations pilot or first close the browser gate locally. Do not begin a full production module migration before the compatibility gate is accepted. Keep the legacy interface and every visualization file unchanged. Complete the remaining frame, integrator, force, relative-motion and supporting-math verification in their respective milestones. No known scientific defect is closed by this work. No mathematical report sections have been drafted.
