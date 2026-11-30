# M4 — Time, Reference Frames and Osculating Orbital Elements

**Status:** portable modules implemented and independently tested; website activation pending. Original archive SHA-256 `b7ba0d15a1dbbaadd2adabef19be73bb8a185cdb367cb3535cd3ce365517bd43`. Accumulated M3 snapshot is the development input. No original file changed. No deployment required at this milestone.

## 1. Change log and API

| Path | Change |
|---|---|
| `math/time.mjs` | Explicit POSIX epoch parsing, conventional Julian date with optional UT1−UTC, split-day GMST polynomial and analytic angular rate. |
| `math/frames.mjs` | Right-handed rotations, PQW orientation, proper rotation validation, Earth frame and forward/inverse state transport, RIC basis and full angular velocity, relative and inverse reconstruction. |
| `math/elements.mjs` | Explicit gravitational parameter, angular momentum, energy, eccentricity vector, semilatus rectum, conic classification, canonical angles and p-based state reconstruction. |
| `math/index.mjs` | Exports the new modules alongside existing M3 exports. |
| `_tests/reference.py`, `_tests/reference-data.json` | Added `framesElements` with 26 independent conic cases, 5 epoch cases, 4 differentiated RIC cases. Prior fixture sections exactly equal as parsed JSON. |
| `_tests/frames-elements.test.js` | 39 tests, including four additional boundary/contract tests. Purpose-based naming preserved. |
| `_tests/browser-foundations.py` | Extended in-memory Chromium smoke test to cover new module graph. |
| `_tests/source-integrity.test.js`, `_tests/traceability.test.js` | Expanded allowed additions and reverse-comment audit; original-file hashes and existing checks retained. |
| `MATHEMATICS.md`, `docs/traceability.json` | 25 additional numbered equations (25–49), three worked examples, 25 additional traceability records with exact source ranges, hashes, test-file references and comments. |
| `docs/M4_FRAMES_ELEMENTS.md`, `docs/m4-evidence/` | This report and executed verification logs. |

Example explicit API:

```js
import { getProfile, elementsFromState, stateFromElements, ricFrame } from './math/index.mjs';
const { mu } = getProfile('wgs84');
const el = elementsFromState([7000,0,0],[0,12,0],mu);
const reconstructed = stateFromElements(el.canonical,mu);
const frame = ricFrame([7000,0,0],[0,7,0],[-0.008,0,0.00001]);
```

`elementsFromState` returns raw invariants, energy classification and physically defined angles; `canonical` contains reconstruction values, or null for radial/unresolved plane. `relativeRic` takes target `{r,v,a}` and chase `{r,v}` and returns `{r,v}` (relative position and rotating derivative). `chaseFromRic` returns inertial `{r,v}`. `earthRotation` accepts explicit epoch and optional DUT1 seconds; `earthFrame` returns Q and omega. All portable angles in radians. These are not drop-in replacements for the legacy degree-based return shapes; a compatibility adapter and actual acceleration plumbing remain to be implemented. The original website continues to use classic scripts.

## 2. Independent verification and criteria

Python 3 / NumPy 2.3.5 / SciPy 1.17.0: SciPy Rotation intrinsic ZXZ independently generates PQW orientation; radius and radial/transverse velocity generate state, with known conic energy, angular momentum and eccentricity vector. Both constant profiles include circular inclined/equatorial, retrograde, eccentric equatorial, high eccentricity, near-parabolic from both sides, parabola, hyperbola and near-singular but resolved geometry. Tests require position agreement within 1e-8 km per component on direct reconstruction, 1e-6 km per component on selected inverse reconstruction, velocity 1e-11 and 1e-9 km/s respectively, rotation orthogonality and determinant within 1e-12. Semimajor axis tolerance grows with magnitude in near-parabolic cases (relative 2e-9); raw energy compared to 1e-12 km²/s². Tests use independent expected states rather than relying solely on round trips.

Earth rotation: Python datetime and Decimal evaluate the specified legacy polynomial, with epochs 1960–2050, positive/negative supplied DUT1 and explicit UTC offsets. The GMST angle comparison is 2e-11 rad, analytic rate comparison 1e-17 rad/s, Earth-fixed position 2e-7 km/component and velocity 2e-10 km/s/component; a finite difference of the angle independently checks its derivative to 5e-12 rad/s. These budgets verify numerical evaluation, not physical fidelity. The polynomial is unchanged in mathematical meaning; the split-day evaluation avoids loss of precision. During test development the first split-day implementation omitted the half-day Julian epoch offset; the failing tests detected it and the corrected version passed. No threshold was loosened. UTC approximation, UT1 offsets, no leap seconds/TT conversion, and omission of precession, nutation, polar motion and Earth orientation data are explicit. Ephemerides remain for M6. Full GCRF/ITRF realization is not claimed.

RIC: DOP853 integrates two-body and J2 target trajectories; Richardson centered differences of the evolving basis and velocity independently supply the rotation derivative and actual acceleration. Specified relative position and rate construct inertial chase reference states without using the portable angular-velocity formula. Both profiles, with and without J2, pass forward and inverse transforms (1e-9 km and km/s per component) and angular-rate comparison (1e-12 rad/s). The previously omitted radial spin is nonzero in the J2 cases. The active legacy defect remains open. A separate worked example shows a 0.000142857 km/s = 0.142857 m/s (142.857 mm/s) spurious in-track velocity if the radial component is omitted. This is an illustrative instantaneous acceleration, not an actual J2 integration case.

Boundary tests: zero and negative/positive radial velocity, parabolic/hyperbolic radial energies, unresolved near-radial geometry, zero radius, zero mu, invalid p, invalid anomaly branch, missing actual acceleration, invalid calendar, leap second literal, invalid rotation/reflection. Angle extraction is numerically ill conditioned near degenerate geometry. The selected circular/equatorial thresholds (1e-10) intentionally snap canonical eccentricity/inclination; raw quantities are preserved. Computed zero angular momentum is radial; unresolved nonzero angular momentum is near-radial. Near-zero relative energy within 32 binary64 epsilon is labeled parabolic and a=null; this is a classification convention, not a claim that the exact energy is zero. Extreme numeric magnitudes and arbitrarily close asymptotes are unverified. Generic rotation validity uses absolute entrywise and determinant tolerance 1e-12.

## 3. Actual execution results

| Check | Result |
|---|---|
| New frame/time/element tests | 39 pass / 0 fail |
| Full course serial suite | 202 results: 190 pass, 12 TODO, 0 unexpected fail |
| Full WGS84 serial suite | 202 results: 190 pass, 12 TODO, 0 unexpected fail |
| Legacy strict scientific suite | 68: 56 pass, 12 fail (expected known defects) |
| Independent fixture regeneration | Passed; prior fixture sections unchanged |
| Chromium 144.0.7559.96 isolated module smoke test | Passed; not actual website rendering |
| Original tool-loader and M3 in-memory foundation snapshots | Passed as part of combined suite |
| Traceability test | 58 records, 49 provisional equation numbers; source hashes, ranges, equation comments checked |
| Original file protection | 232 original files verified; archive integrity rechecked at packaging |
| Worked examples | Independent Decimal/NumPy arithmetic in `m4-evidence/worked-examples.log` |

Raw logs in `docs/m4-evidence/`. The existing test suite includes internally grouped assertions; counts are runner results, not unique equations or total mathematical assertions. Existing benchmarks can be sensitive to load; runs serial. Some legacy test files do not read the constant environment selector. New independent conic/RIC cases explicitly cover both profiles. Actual browser website loading, rendering, animation, camera controls and interaction remain unverified. The earlier local-server navigation restriction is not resolved by the isolated Blob-module smoke test.

Reproduction from repository root:

```sh
python _tests/reference.py --check
node --test _tests/frames-elements.test.js
CONSTANTS=course node --test --test-concurrency=1 _tests/*.test.js
CONSTANTS=wgs84 node --test --test-concurrency=1 _tests/*.test.js
STRICT_SCIENCE=1 node --test _tests/scientific-regression.test.js
python _tests/browser-foundations.py
node --test _tests/source-integrity.test.js _tests/traceability.test.js
```

Strict mode intentionally exits nonzero until original defects are corrected. On Windows PowerShell set environment variables with `$env:CONSTANTS` or `$env:STRICT_SCIENCE`; clear strict variable when finished. Python dependency pins in `_tests/requirements-reference.txt`.

## 4. Audit and traceability status

| Finding | Status |
|---|---|
| Active legacy conic classification / radial undefined angles (ORB-001) | Confirmed Error; portable counterpart verified in tested domain; active correction pending. |
| Active RIC plane rate and velocity transport (FRM-002/003) | Confirmed Error; portable counterpart verified in tested domain; actual acceleration and compatibility integration pending. |
| RK4 high-eccentricity step selection (INT-001) | Confirmed Error; unchanged, M6. |
| Legacy time model approximates UT1/TT using UTC | Potential Concern; portable optional DUT1 and explicit time model, no precision astronomy certification. |
| Portable rotations, states, conic invariants, angle extraction | Confirmed Correct for stated tested relationships/domains; broader conditioning and actual website integration unverified. |
| Nine GMAT external comparison fixtures | Unverified; no new external results. |
| Legacy degree and reference-slider conventions | Potential Concern for adapter compatibility; not migrated. |

Permanent requirement IDs on new portable equations are COE-001–011, TIM-001–004 and FRM-004–013. The prior coarse legacy records remain distinct and open. All 25 new equation records have inline source comments and immediate Markdown references. Equation numbering is provisional; source line references and manuscript numbering are regenerated at integration. No production `.tex` or PDF generated yet; canonical Markdown is partial and must be reconciled before the final report.

## 5. Next milestone and decisions requiring review

M5 will develop the elliptical and universal-variable Kepler solvers using explicit mu, robust convergence diagnostics and independent forward/backward trajectory cases. M6 will address RK4 resolution, PD78, force-model provenance and ephemerides. M7/M8 must supply actual target acceleration and integrate the corrected RIC and conic interfaces with legacy contracts. Curvilinear relative coordinates and CW are deferred to M8. Keep all original application files frozen until separately authorized integration. The eventual adapter must preserve degree-based inputs, legacy result shapes, reference-angle behavior and settings; no protected tool change is authorized. Native-module production activation remains conditional on full browser verification. At final delivery, merge into one integrated repository, not separate user-installed milestones.
