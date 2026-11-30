# M5 — Analytical Kepler propagation and manuscript revision

**Status:** portable implementation and independent verification delivered; production activation and live GitHub/website acceptance pending. All original files remain frozen.

## 1. Design and implementation

`math/propagation/kepler.mjs` implements the elliptical difference equation, the universal-variable time equation and a dispatcher with explicit gravitational parameter. It uses initial-radius scaling, signed remainder of the bound period, stable sine differences, Stumpff series near zero, and bracketed Newton steps. Root acceptance requires both a small residual and small correction, except a computed zero; stagnation and iteration-limit failures throw. Exact zero time returns copies. Radial motion is valid before point-mass collision; an analytical flight-time guard and anomaly cap prevent stepping through the central singularity. A physical Earth-surface event is not implemented here. Explicit elliptical requests reject radial/open states and delegate near-parabolic bound states (0 < A < 1e-4) to universal variables. The threshold is a numerical choice, not a new orbital classification.

`math/index.mjs` exposes the new module. No classic loader, tool, settings, original math source, HTML, CSS or rendering file was modified. The isolated native module Chromium check is evidence of engine compatibility, not website integration. Actual site browser acceptance remains blocked from earlier milestones. Nine GMAT comparisons remain unverified.

## 2. Independent verification

| Verification | Executed result |
|---|---|
| New Kepler cases | 70/70 passed |
| Reference regeneration | Passed; previous reference fields identical |
| Course environment full serial suite | 261 pass, 12 TODO, 0 unexpected failures; 273 results |
| WGS84 environment full serial suite | 261 pass, 12 TODO, 0 unexpected failures; 273 results |
| Strict legacy science | 56 pass, 12 fail, nonzero exit expected |
| Isolated Chromium module smoke test | Passed for both Kepler formulations and prior foundations |
| Traceability | 74 records, 65 numbered equations; source hashes and ranges checked |
| Markdown math syntax | 71 display and 330 inline expressions passed static checks |
| MathJax 3.2.1, base and AMS packages | All 401 expressions converted to SVG without a TeX error |

The combined suite runs both explicit constant-profile reference cases; some legacy tests do not consume the environment selector. Runner counts do not count internal assertions separately. Independent state cases use SciPy DOP853 with a second tolerance configuration; earlier fixtures include exact circular solutions. New cases add inclined backward propagation, near-parabolic bound and open states, radial inward/outward/rest/escape, short intervals, and collision rejection. Stumpff reference values use 60-digit mpmath series. Radial collision times use SciPy quadrature of the radial speed relation rather than the implementation's closed forms. Tests check Lagrange identity, energy, angular momentum, eccentricity, reversibility, 1,000 signed periods, invalid inputs and explicit nonconvergence. Absolute Euclidean state tolerances in reference cases are 1e-6 km (1 mm) and 1e-9 km/s (1 micrometer/s); many-period checks use relaxed 1e-5 km and 1e-8 km/s budgets. These are case-specific, not universal accuracy guarantees. Extreme hyperbolic arguments and near-collision numerical conditioning remain limitations.

The shared 1,800-second example uses the original report's initial state (7000,0,0) km, (0,8,0) km/s and mu=398600.4418 km³/s². The choice of elapsed time is an editorial decision. A separate mpmath computation solves the ordinary elliptical time equation and directly reconstructs position/velocity from the ellipse geometry (not Lagrange coefficients). Both portable methods agree with the independently integrated reference and direct high-precision solution. The raw output is in `m5-evidence/worked-example.log`.

## 3. Audit status

| Finding | Classification |
|---|---|
| Original Kepler `c2/c3` lines 18–39 use constants near zero; series omit nonzero higher terms | Confirmed mathematical approximation; accuracy impact depends on case, portable corrected series verified; legacy unchanged |
| Original `universal` lines 73–99 and `kepler` lines 120–139 lack explicit final two-part acceptance | Potential Concern; portable guards verified, legacy unchanged |
| Original RK4 high-e step selection | Confirmed Error, open until M6/integration |
| Original RIC rotating-plane term and COE open conic classification | Confirmed Error, portable replacements tested, active fixes pending |
| Portable Kepler equations 50–65 | Confirmed Correct for stated relationships/tested domains; extreme regimes and activation unverified |
| Actual website and live GitHub rendering | Unverified |

## 4. Manuscript standard approved by user

Target GitHub Markdown. Reader: undergraduate with algebra, trigonometry and introductory calculus but no prior astrodynamics. Define physical meaning before derivations and introduce terminology in simple language. Derive non-obvious orbital relationships; do not derive routine algebra from first principles. Remove standalone examples of basic math; retain one shared Kepler example (both methods), and later one Cowell example (RK4 and PD78) with the same state and duration. Preserve exact implementation references and provisional numbers 1–49, append 50–65. All new mathematical formula groups include corresponding source comments. The pre-existing three derived constant equations still have deferred legacy comments.

The entire accumulated manuscript was revised; ten earlier standalone worked examples were removed. The Kepler chapter contains the one comprehensive example. The later Cowell example remains pending M6. Equation numbers and requirement IDs are maintained. `operatorname` was removed and function names use `mathrm`. Greek vector symbols use arrows, avoiding the `boldsymbol` macro (which failed the conservative base/AMS local test). Multiline matrices, cases, and aligned equations use GitHub's documented fenced `math` syntax; scalar display equations retain dollar delimiters. See https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/writing-mathematical-expressions. The static test detects prohibited macros and unprotected multiline math. Local MathJax conversion is not a live GitHub renderer check; GitHub sanitizer behavior, page layout and hosted rendering remain to be verified. PDF/LaTeX are deferred to the globally reconciled manuscript.

## 5. Reproduction

From repository root (Python dependencies in `_tests/requirements-reference.txt`):

```sh
python _tests/reference.py --check
python _tests/kepler-example.py
node --test _tests/kepler.test.js _tests/markdown-math.test.js _tests/traceability.test.js
CONSTANTS=course node --test --test-concurrency=1 _tests/*.test.js
CONSTANTS=wgs84 node --test --test-concurrency=1 _tests/*.test.js
STRICT_SCIENCE=1 node --test _tests/scientific-regression.test.js
python _tests/browser-foundations.py
```

The strict command is expected to fail until the original engine defects are corrected. The optional `_tests/render-math.js` requires MathJax 3 (`mathjax-full` installed separately or `MATHJAX_MODULE` pointing to its package directory). It checks math conversion with base/AMS packages, not GitHub's page HTML. Example: `MATHJAX_MODULE=/path/to/mathjax-full node _tests/render-math.js`. The normal Node suite includes the dependency-free Markdown syntax checks. Raw logs in `docs/m5-evidence/`.

## 6. Change log and next steps

Added `math/propagation/kepler.mjs`, `_tests/kepler.test.js`, `_tests/kepler-example.py`, `_tests/markdown-math.test.js`, `_tests/render-math.js`, and this report/evidence. Expanded `math/index.mjs`, reference fixtures/generator, Python dependencies, isolated browser pilot, integrity additions allowlist, and traceability test/register. Revised root `MATHEMATICS.md`. No original source files changed. M6 will develop Cowell force models and the RK4/PD78 integrators, with the second shared worked example. Original solver removal and activation are pending; production scope remains math-only. Keep the protected-file checks and final browser gate. Do not install milestone snapshots separately; accumulate all changes into the integrated final repository.
