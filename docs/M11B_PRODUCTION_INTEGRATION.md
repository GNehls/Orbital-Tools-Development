# M11B — Core production integration and verification

## Scope and source baseline

Based on the delivered M11A architecture snapshot, not a fresh remote checkout. Remote Git access was unavailable; the update must pass `git apply --check` on the actual development branch. No remote changes were made. No existing visualization, study, HTML loader, CSS, or asset files were modified. Generated mathematical documentation was refreshed.

## Implemented changes

- Existing synchronous 15-script loader: generated canonical library embedded in the existing `math/propagation/solvers.js` bootstrap, with pinned TypeScript 5.8.3 build and source/output digest manifest. Native ESM remains the authoritative reusable source; classic representation is derived. No runtime compiler or network dependency added.
- Legacy adapters for vector/angle operations, time/GMST/approximate Sun and Moon, orbital state/element conversions, two-body propagation, RK4/PD78 Cowell, optional force accelerations and their sum, quintic interpolation, CW propagation/STM/targeting, RMOEs and RIC/curvilinear state conversion. Preserve degrees, typed output buffers, settings and classic function signatures where meaningful.
- Removed DP45/RKF45 from active tableaux. Settings may still recognize retired identifiers for migration to supported choices. The classical `rkStep` helper now rejects external/custom tableau or slope reuse; canonical RK4/PD78 only. PD78 counts every stage evaluation, including rejected trials, without reuse of the first slope.
- Prepared Cowell stepper reuses fixed force configuration over cached arcs. Canonical vector/force/stage computations optimized without changing governing formulas; numerical ordering changes may alter final rounding. RK4 classic adapter preserves its prior 0.9 periapsis/local step safety factor.
- Updated tested source ranges and hashes, generated chapters and static HTML. Equation numbering 1–207 and 218 traceability records retained. Removed one obsolete inline expression in a legacy implementation-reference sentence (909 expressions now, 219 display/690 inline). Source comments remain verified.

## Verification performed

| Check | Result |
|---|---|
| Course profile full regression | 703/703 passing, zero failures/TODOs |
| WGS84 profile full regression | 703/703 passing, zero failures/TODOs |
| Strict science | 74/74 passing |
| Original source scope | 215 of 232 unchanged; 17 reviewed cumulative math, documentation, test and deployment changes |
| Five-orbit all-forces animation budget | Course median 38.4 ms, WGS84 median 40.0 ms; both below unchanged 50 ms threshold (individual runs may exceed threshold) |
| Independent Python reference | Existing fixtures reproduced within numerical comparison tolerances |
| Generated library | Byte-for-byte reproducible using pinned compiler; 174 native and classic exports match |
| Isolated Chromium | Native ESM and classic loader smoke tests pass; both constant profiles tested; no live page or interactive-render acceptance implied |
| Static mathematical HTML | 909 SVG expressions; 207 numbered anchors in Chromium |
| MathJax 3.2.1 | 909/909 expressions rendered |
| Traceability | All 218 records and 207 numbered equations pass range/hash/comment checks |

Logs in `docs/m11b-evidence/`. No external GMAT comparison performed. Timing is environment-dependent. The initial full suite detected failure-injection tests still patching the obsolete per-arc entry point; updated to inject the same failure at the actual prepared-stepper boundary with all assertions unchanged. Updated two obsolete vector behavior checks (tiny-angle preservation and zero-vector normalization rejection) and tests for retirement of the two unsupported integrators; independent lower-order weight test retained. No numerical tolerances or stored tool/reference fixtures were relaxed.

## Remaining integration work / release blockers

M11B core activation is complete locally; **complete deduplication is not yet achieved**. Classic cache/service/termination policies, scalar anomaly solving, COE/RMOE mapping and application-specific maneuver/supplementary lesson calculations still exist separately. The application-level math and practice files were not modified. Canonical supplemental APIs are available but not necessarily used by corresponding visualizations. The canonical and classic settings/constant representations remain separate by design and are checked against each other. Classic physical-acceleration queries convert through JD, whereas the canonical integrator operates directly on POSIX milliseconds; small epoch quantization is possible. Extreme floating-point domains and every UI input branch are not certified by the existing fixtures. Continuous Cowell event detection, stricter multi-orbit accuracy, independent external comparisons, live full-browser tool behavior and final LaTeX/PDF remain open. Do not merge to main as a final release until remaining gates are resolved.
