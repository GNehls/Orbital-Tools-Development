# Mathematical Architecture and Verification Baseline

**Orbital Tools / reusable astrodynamics engine**  
**Revision:** 1.0 — M1 design baseline, 27 November 2026  
**Status:** incorporates owner approval of the architectural direction and subsequent scope constraints; technical design conditions remain open as specified. Not an implementation or scientific certification.

## 1. Purpose and authority

Build a readable, independently testable JavaScript astrodynamics library that supports the existing instructional website and can be reused by Burn. The software must distinguish correct equations, numerical error, physical approximations and unsupported domains. Preserve the instructional interfaces, the owner's editorial control, and the approved report's academic presentation. Support only RK4 and Prince–Dormand 8(7) (PD78) as production Cowell integrators in the target revision. Retain both elliptical and universal-variable analytical Kepler propagation. Do not require CW to handle noncircular reference orbits. Use a root-level `MATHEMATICS.md` as the canonical technical narrative; retain an editable generated LaTeX manuscript and PDF. Use permanent requirement IDs and a machine-readable traceability register. Keep independent reference calculations in `_tests/`.

This baseline supersedes revision 0.1. It records the owner’s agreed direction, including the subsequent requirements for visible equation-number comments in code and protection of all visualization/tool files. Target paths and API names are design specifications, not existing code. Numerical tolerances remain provisional case-specific budgets. The full manuscript is deferred; existing findings remain open until evidence closes them. No production file has been changed. Architecture approval does not constitute blanket permission to edit production source.

### 1.1 Scope and change control (binding)

| Area | Change policy |
|---|---|
| Shared mathematical engine under `math/` | In scope for subsequent explicitly authorized implementation; preserve public legacy interfaces and user-facing setting behavior. |
| `math/settings.js` and compatibility exports | Integration-sensitive: preserve defaults, keys, choices, notifications, saved links and existing control behavior; any necessary mathematical compatibility change must be separately reviewed. Only RK4/PD78 are supported in the target core; no new controls. |
| `tools/`, `study/`, `assets/`, all website HTML, CSS, renderers, camera/animation logic and vendor code | Protected, including embedded mathematical routines and `*-math.js` files in these paths. Do not change, rename, remove or regenerate them without explicit file-specific approval. |
| `_tests/`, new verification-only scripts and `docs/` | In scope for M2 test infrastructure and evidence, with no changes to existing application behavior or weakened acceptance tests. |
| Root `MATHEMATICS.md` | Canonical technical manuscript, to be developed section by section; not created during M1. |
| Existing README, license, deployment or production scripts | Preserve unless an explicitly approved, narrowly scoped documentation or integration change is necessary. |

Maintain compatibility at existing script paths and public function/return contracts. The physical numbers and trajectories may intentionally change after a separately approved scientific correction; the visualizers, controls, layouts, camera behavior and educational restrictions must remain unchanged. A compatibility adapter is not permission to change a consumer. If the only way to correct a mathematical error is to touch a protected file, document the exact location, impact and smallest possible patch; stop that migration and obtain approval. If approval is withheld, leave the file untouched, record the unresolved finding, and do not certify that affected functionality as correct. No blanket exceptions for loaders, templates, practice modules or rendering transforms.

The archive-wide checksum manifest accompanying this baseline (`Architecture_Source_Manifest.json`) records every original file and its change-control class. Every milestone must compare existing protected paths and their contents against it, flag additions to protected application areas, and report any separately authorized exceptions. A checksum verifies file preservation, not runtime behavior; browser and numerical regression tests are also required.

## 2. Frozen source and baseline

- Archive: `OTC-OW-Pages-main.zip`.
- SHA-256: `b7ba0d15a1dbbaadd2adabef19be73bb8a185cdb367cb3535cd3ce365517bd43`.
- ZIP archive comment: `09cd8790a7a1f9604341f5cbfcb88c56d3769724` (looks like a Git commit ID; not independently authenticated as a Git revision; no `.git` directory). Use SHA-256 as the verified snapshot ID.
- Reference manuscript: `Example_Report.pdf` (10 pages, 22 November 2026); initial audit: `Phase1_Codebase_Audit_and_Report_Outline.md`.
- Baseline command, executed in a temporary extraction: `node --test _tests/*.test.js`; Node v22.16.0; 14 top-level test files passed, 0 failed, 0 skipped at runner level. The nine GMAT scenarios are pending because `gmat: null` (`_tests/gmat-cases.test.js:35–56`); they are not nine successful external comparisons. Browser tests, fresh independent propagation comparisons and exhaustive input-space tests were not run in this step.
- M1 baseline reconciliation: the archive SHA-256 was rechecked against the previous plan, and all 232 original files were hashed (194 protected; 19 math/compatibility; 19 verification). This is an integrity inventory, not a runtime test. The recorded Node run is from the previous M1 review; no new tests were run for revision 1.0.
- Existing website is framework-free, classic scripts, no package/build pipeline needed for deployment (`README.md`, architecture section). Three.js is not bundled in the archive; browser tests need pinned local Three.js or working CDN. Existing `_tests/views-check.html` is a browser check harness, not evidence that a browser test has been executed.

### 2.1 Architectural dependencies observed

`math/index.js` defines `FILES` (15 scripts) and `PRACTICE_FILES` (six scripts). `math/common.js:37–74` registers sections and builds/binds a constant set; `:77–132` implements vectors, angles and the scalar elliptic Kepler solver; `:135–141` binds settings and exports the global. `math/settings.js:14–67` defines and normalizes user options; the live store uses browser storage. `math/propagation/propagate.js:21–51` subscribes to settings, creates satellites and sets Cowell options. `math/propagation/cowell.js:21–40,79–159` obtains solver and force configuration and advances states. The loader order is enforced by `_tests/cache-busting.test.js`. `_tests/load-math.js` additionally discovers page math by its existing folder/name convention.

Seventeen HTML files contain recognizable math loader lists: 12 production tools, the template, the browser test harness, two practice pages, and the home page. Fourteen load the full list, two load the practice list, and the home page loads the five-file constants/settings prefix. The existing production tool loader appends classic scripts with `async=false` and timestamp cache busting (e.g. `tools/inertial-frame/orbital-elements/index.html:510–537`). The home page uses `document.write` for its short list (`index.html:1798–1805`). A blanket rename or introduction of `import` into those classic files would break the loader.

## 3. Proposed architecture and simple file tree

Native ECMAScript modules (`.mjs`) are the preferred portable-engine format, conditional on the compatibility pilot. Existing classic scripts load synchronously in a prescribed order from the perspective of dependent classic code; merely starting a dynamic import does not guarantee the engine will be ready. Preserve every existing application loader and path. Test, in a standalone verification harness, either the existing registry as the canonical implementation with an ESM export facade, or a canonical ESM implementation with reproducibly generated classic compatibility files under `math/`. The second option requires a proven build that preserves registration order, initialization timing and cache semantics; a development-only generation step is acceptable if approved, but no new production server or runtime dependency is implied. Do not introduce duplicate handwritten mathematical formulas. If neither route satisfies the existing loaders, retain the registry and defer the ESM migration until a specific exception is approved. The `.mjs` tree below is a conditional target, not a deletion or renaming plan.

```text
OTC-OW-Pages/
├── README.md
├── MATHEMATICS.md                 # canonical report, root-level
├── LICENSE                        # existing GPL-3.0; review reuse terms for Burn
├── math/
│   ├── index.mjs                  # portable public API (target)
│   ├── index.js                   # existing Node/OrbitMath compatibility during migration
│   ├── vectors.mjs                # vector and small-matrix operations, angles
│   ├── time.mjs                   # explicit epoch, GMST and approximate ephemerides
│   ├── frames.mjs                 # PQW, ECI, ECEF, RIC and rate transport
│   ├── elements.mjs               # invariants, geometry, conic-safe conversions
│   ├── numerics.mjs               # scalar root solving, interpolation, tolerances
│   ├── maneuvers.mjs              # arbitrary impulses, Gauss, transfer, rendezvous
│   ├── propulsion.mjs             # ideal rocket and mass/thrust estimates
│   ├── ground-track.mjs           # ground geometry and orbit design
│   ├── secular.mjs                # averaged models (distinct from Cowell)
│   ├── constants/                 # existing three sets; portable exports
│   ├── propagation/
│   │   ├── kepler.mjs             # elliptical/universal state propagation and anomalies
│   │   ├── integrators.mjs        # RK4, PD78 tableau and numerical stepper
│   │   ├── forces.mjs             # instantaneous accelerations
│   │   ├── cowell.mjs             # six-state ODE and integration orchestration
│   │   └── propagate.mjs          # method selection, trajectories, optional sampler
│   └── relative-motion/
│       ├── cw.mjs                 # analytical linear propagation and STM
│       ├── exact.mjs              # propagated relative states
│       ├── rmoe.mjs               # local relative orbital elements
│       └── maneuvers.mjs          # CW waypoint planning and nonlinear replay
├── _tests/                        # retain existing test files; add only needed ones
│   ├── reference.py               # independent analytic/numeric reference calculations
│   ├── reference-data.json        # independent fixtures and provenance
│   ├── frames.test.js             # new tests where coverage is missing
│   ├── integrators.test.js         # standalone convergence and stage tests
│   ├── browser.test.js            # browser regression entry (name/tool provisional)
│   └── ...                        # existing tests, golden fixtures, helpers
├── docs/
│   ├── ARCHITECTURE.md             # this baseline
│   ├── Architecture_Source_Manifest.json # frozen source checksums
│   ├── AUDIT.md                    # finding register and limitations
│   ├── traceability.json           # permanent mathematical requirement IDs
│   ├── MATHEMATICS.tex             # generated, editable manuscript
│   └── MATHEMATICS.pdf             # generated formal report
├── scripts/                       # existing scripts; add verify-docs/build-docs as needed
├── .github/workflows/verify.yml    # proposed continuous integration
├── tools/                         # existing site structure and UI preserved
├── study/                         # course practice math retained deliberately
├── assets/                        # protected UI and rendering; adapter changes stay under math/
└── ...                            # remaining existing website files unchanged
```

No new directory per force or per function. Split a file only when it contains independent scientific responsibilities or becomes difficult to review. `ground-track.mjs` and `secular.mjs` are included because the archive contains substantive standalone mathematical models; do not discard them. If they are small after migration they may be merged with the closest cohesive module, with owner review. Retain the old `.js` locations during migration; the tree is a target view, not a deletion list. Retain the original practice files unchanged, and document/test their intentionally independent course formulas rather than automatically replacing them with the production equations. The scope rules in §1.1 override any migration target below.

### 3.1 Dependency rules (target)

| Module | Direct dependencies permitted | Responsibility |
|---|---|---|
| constants | none | immutable, source-attributed physical and course constants |
| vectors | none | generic vector and small-matrix operations; no orbital semantics |
| numerics | vectors if needed | root solving, polynomial interpolation, linear solves; no website settings |
| time | constants | explicit UTC/UT1/TT inputs according to supported fidelity; approximate ephemeris functions |
| frames | vectors, time, constants | rotations, origins, velocity transport, curvilinear charts; no propagation calls |
| elements | vectors, frames, constants, numerics if needed | conic geometry, element conventions and conversions |
| kepler | vectors, numerics, elements as needed | anomalies and analytic two-body states |
| integrators | numerics if needed | generic ODE advancement; no gravity or spacecraft knowledge |
| forces | vectors, frames, time, constants | acceleration composition and environment models |
| cowell | integrators, forces, time, vectors | Cartesian ODE and interval integration |
| propagate | kepler, cowell, numerics, elements | method dispatch, trajectory and optional controlled sampling |
| cw | numerics, vectors | linear analytical CW state and transfer solution |
| rmoe | cw, elements, frames, vectors | local relative element maps; no inverse dependency from cw |
| exact | propagate, frames, vectors | co-epoch target/chase states and relative motion |
| propulsion | vectors | ideal rocket equation and thrust estimates |
| maneuvers | elements, vectors, frames, numerics, propagate, propulsion | arbitrary impulses, Gauss, transfer planning and execution |
| relative-motion/maneuvers | cw, rmoe, frames, propagate, maneuvers | CW targeting, periodic trajectories and nonlinear replay |
| ground-track | elements, frames, time, kepler | sub-satellite geometry, orbit design |
| secular | elements, forces, integrators/numerics if needed | averaged and illustrative perturbation models |
| index | public modules | export only; modules never import index internally |
| website adapter | public API, browser settings | legacy `OrbitMath` sections, presentation-specific compatibility and cache policy |

Enforce absence of dependency cycles and prohibit DOM, WebGL, browser storage, ambient current time, UI settings, network or random inputs in the portable engine. A model object or callback supplied by the caller is allowed. Do not use `Date.now()` as an implicit epoch inside a numerical routine. No global mutable physical constants. Use JS functions and immutable configuration values; introduce classes only if stateful caching or another meaningful responsibility requires them. Clear local names and stable equation IDs plus synchronized visible equation-number comments are required (see §8.1).

## 4. Mathematical interface contracts

These are proposed function names/signatures, to be refined with compatibility tests before implementation. Document every public argument, return value, domain, units, numerical limitations and failure behavior using JSDoc. Prefer explicit inputs, named configuration objects and finite arrays. A vector is a three-element numeric array; generic integrators operate on arbitrary finite numeric arrays, not three-vector-only helpers.

| Quantity | Core convention | Legacy compatibility |
|---|---|---|
| Position, velocity, acceleration | km, km/s, km/s² | convert any existing m or m/s output in adapter only |
| Gravitational parameter | km³/s², positive finite | preserve exact course and WGS84 selected values |
| Angle, angular rate | rad, rad/s | current COE `i,raan,argp,nu` fields use degrees; adapter converts explicitly |
| Cartesian state | `{r:[x,y,z], v:[vx,vy,vz]}` in declared inertial frame | current `{r,v,t,props}` preserved by adapter |
| Time | signed seconds from explicit epoch; epoch is UTC Unix milliseconds at boundary | convert Date and ISO string in adapter; reject invalid timestamp |
| Spacecraft | area-to-mass m²/kg, Cd/Cr dimensionless; force-local conversions explicit | existing `spacecraft` settings preserved |
| Density and pressure | kg/m³ and N/m² | force implementation converts to km/s² once |
| Frame | right-handed, column vector convention; identify origin, axes, epoch and realization | display axes are not physical frames |
| Tolerances | separate absolute position (km) and velocity (km/s), relative dimensionless | legacy scalar atol can map to two separate numerical values |
| Return ownership | no mutation of supplied state or options | cache uses independent snapshots and explicit keys |

### 4.1 Proposed API surface by module

| Module | Proposed public functions (minimum, not exhaustive) | Conditions / output |
|---|---|---|
| vectors | `dot`, `cross`, `norm`, `unit`, `add`, `subtract`, `scale`, `matVec`, `transpose`, `matMul` | finite compatible dimensions; normalization rejects zero; use general array operations in integrator |
| time | `julianDateUtc`, `gmst`, `sunPosition`, `moonPosition` | explicit time scale or documented UTC proxy; time-dependent functions carry valid date range |
| frames | `rotationX/Y/Z`, `pqwToInertialMatrix`, `inertialToFixedMatrix`, `ricBasis`, `ricAngularVelocity`, `inertialToRicState`, `ricToInertialState`, `rectToCurvilinear`, `curvilinearToRect` | distinguish vector rotation from state transformation; coincident epoch and central origin; reject degenerate frames and chart singularities |
| elements | `specificEnergy`, `angularMomentum`, `eccentricityVector`, `classifyConic`, `elementsFromRv`, `rvFromElements`, `meanMotion`, `period`, `visViva` | conic classification with scaled tolerances; p representation for parabola; period only for bound nondegenerate orbits; explicit undefined angles |
| numerics | `solveBracketed`, `quinticHermite`, `solveLinear` | bracket/termination diagnostics; endpoint consistency; reject singular/ill-conditioned solve as appropriate |
| kepler | `solveEllipticAnomaly`, `stumpffC`, `stumpffS`, `propagateElliptic`, `propagateUniversal`, `propagateKepler` | initial state, mu, signed dt; optional solver control; return successful state or explicit failure |
| integrators | `rk4Step(f,t,y,h)`, `pd78Step(f,t,y,h)`, `integrateRk4`, `integratePd78` | f returns same-length derivative; signed step; no settings; finite stages; bounded attempts |
| forces | `twoBody`, `j2Accel`, `j3Accel`, `j4Accel`, `tesseralAccel`, `density`, `dragAccel`, `thirdBodyAccel`, `inShadow`, `srpAccel`, `makeAcceleration` | explicit body/environment configuration and epoch; reject undefined/unsupported inputs |
| cowell | `makeDerivative`, `propagateCowell` | state, dt, explicit model/epoch/solver/tolerances, event policy; diagnostics |
| propagate | `propagateState`, `trajectory`, `createSampler` | select model explicitly; optional cache, never mark stale state as current |
| cw | `cwPropagate`, `cwStm`, `transferVelocity`, `applyBurn` | n>0, constant circular unperturbed reference; rectilinear RIC; transfer singularity diagnostics |
| rmoe | `rmoeFromState`, `stateFromRmoe`, `rmoeFromElements`, `elementsFromRmoe` | preserve course-specific definitions; distinguish exact algebraic CW state map from approximate COE map |
| exact | `relativeState`, `propagateRelative`, `chaseFromRic` | independent co-epoch states and actual target acceleration; chart/domain restrictions |
| maneuvers | `hohmannTransfer`, `planeChange`, `combinedTransfer`, `coplanarRendezvous`, `coorbitalRendezvous` | idealized impulsive assumptions and explicit feasibility checks |
| ground-track | `subSatellitePoint`, `groundTrack`, `sunSyncInclination` | distinguish geocentric/geodetic coordinates; supported latitude/longitude and gravity model |
| secular | `j2Rates`, `dragRates`, `decayHistory`, `geoLibrationPeriod` and remaining teaching model operations | model assumptions and averaging domain explicit; not full force integration |

A low-level function such as `specificEnergy` returns a scalar or rejects invalid input. A propagation operation needs a richer status, e.g. `{status:'ok', state:{r,v}, elapsedS:requestedDt, diagnostics:{...}}`, `{status:'event', state:{r,v}, elapsedS:actualEventTime, event:{kind:'impact'}}`, or `{status:'failed', reason:'NONCONVERGENCE', lastGood:{state,elapsedS}, diagnostics:{...}}`. These are proposed object shapes. Do not attach a requested time to a last-good state unless its actual time equals that request. Use one failure convention at public propagation boundary, with documented validation exceptions for programmer misuse at low level. Error categories: invalid input, unsupported model/domain, undefined geometry, nonconvergence, nonfinite result, step limit/underflow, event termination, unsupported model parameters. Adapters preserve existing consumer contracts and expose failure through existing supported mechanisms; no silent fallback from one scientific model to another. If a tool cannot correctly display or stop on failure without a protected-file change, record the blocker and request approval; never claim the interface handles it correctly without testing. A saved obsolete solver selection may normalize to PD78 at UI settings boundary with explicit migration policy, not in core API.

### 4.2 Example conceptual use (not yet runnable)

```js
import { propagateKepler, propagateCowell } from './math/index.mjs';
const state = { r: [7000, 0, 0], v: [0, 8, 0] };
const a = propagateKepler(state, 600, { mu: 398600.4418 });
const b = propagateCowell(state, 600, {
  model: { mu: 398600.4418, forces: {} },
  epochUtcMs: Date.UTC(2026, 10, 20), solver: 'PD78',
  rtol: 1e-12, atolPositionKm: 1e-10, atolVelocityKmS: 1e-12
});
```

The example illustrates interfaces only; numbers are not new validated tolerances or test results. Two-body physics has no dependence on calendar date. Noncentral time-dependent models must use explicit epochs. Separate a reusable exact one-interval operation from optional simulation caching.

## 5. Model domains, precision and nonnegotiable scientific rules

### 5.1 Orbit domain

| Case | Elliptic Kepler | Universal Kepler / central Cowell | Elements and RIC | CW |
|---|---|---|---|---|
| circular / inclined / equatorial / retrograde | yes | yes | singular classical angles represented by explicit alternatives, not invented directions | circular reference, small separation |
| elliptical, including high e | yes | yes | nonradial, periapsis outside body for operational trajectory | near-circular approximation only if explicitly characterized |
| near parabolic | conditional on stable formulation | yes, tested on both sides of zero energy | scale-aware classification | no |
| parabolic | no | yes, before collision | use p and e=1; no finite a or period | no |
| hyperbolic | no | yes, before collision | a<0, p>0, physical true-anomaly branch | no |
| radial | no | conditional, before central singularity/collision | RIC and orbital plane undefined; classical angles not returned as valid | no |

Target support, not current verified support. All models require finite states and a nonzero initial radius. RIC requires a nondegenerate angular momentum vector. Curvilinear longitude has a branch cut and pole singularity; explicit wrapping/unwrapping policy and rejection at singularities are required. A parabolic orbit cannot be reconstructed using `a*(1-e*e)` with an infinite a. Use p explicitly. Circular/equatorial cases preserve physically meaningful longitude/argument-of-latitude alternatives including retrograde conventions. A near-circular reference orbit does not make arbitrary relative distances valid for CW; define an educational validity envelope by testing nonlinear error versus separation and duration. Direct low-level CW n-based routines may mathematically evaluate any supplied n>0; model selection validates physical context separately. Never apply CW to hyperbolic or parabolic reference trajectories.

For mathematical point-mass studies, allow propagation until singularity if no body boundary is specified. For operational/educational spacecraft propagation, recommend terminal surface intersection policy with configurable body radius, including initial-inside/on-surface behavior, backward intervals, grazing and between-output-sample crossings; event detection must be tested, not simply check end radius. A body shape or geodetic altitude model is a distinct approved feature. Explicitly restrict Earth-only force models to Earth-compatible constants/environment. Burn may use arbitrary mu for central gravity without inheriting Earth's atmosphere or harmonics. No N-body, higher-order geopotential, or high-accuracy Earth orientation support is implied by this plan.

### 5.2 Frame/time contract

For a rotation Q mapping source-frame components to destination-frame components and origins O_A, O_B, first subtract the destination origin displacement d (from O_A to O_B, in source coordinates); rotate the displacement. For moving origins, r_B=Q(r_A−d) and v_B=Q(v_A−dDot)+Qdot(r_A−d). For the coincident-origin case, r_B=Q r_A and v_B=Q v_A+Qdot r_A. For relative RIC, rho=Q(r_chase-r_target), rhoDot=Q(v_chase-v_target)-omega_RIC x rho. The RIC angular velocity is (r*a_C/h,0,h/r²) in RIC components, where a_C is the target acceleration normal to its orbital plane, h=|r×v|. For central force a_C=0. Inverse state reconstruction must use the same rate and basis. Test independently by differentiating basis vectors and relative positions, not only by forward/inverse round trips.

The current time model uses UTC as UT1 and TT proxies and low-precision geocentric Sun/Moon ephemerides (`math/time.js:15–64`). Do not silently rebrand this as rigorous GCRF/J2000/ITRF or true-of-date. Proposed initial release retains a clearly named educational equatorial inertial/GMST-only approximation. Verify orientation convention, angle derivative consistency, epoch, and coefficient sources. GMST and constant Earth angular rate may differ; use the same rotation and derivative within a state transform. Explicitly distinguish epoch-driven Earth rotation from teaching animations with chosen initial angles. A higher-fidelity astronomical frame/time model requires a separate decision, reference data (EOP, leap seconds), and independent verification. Do not claim precise external frame equivalence without those.

### 5.3 Integrator architecture

RK4: expose the four classical stages explicitly or through a single mathematically equivalent verified evaluator; require exact endpoint alignment. The fixed-step operation is educational and caller-controlled. Production interval driver must not choose step size based on orbital period alone. Proposed default: conservative periapsis/local dynamical resolution plus bounded step count, explicit max step and independently measured step-doubling/convergence checks for high-eccentricity cases; if the implementation changes step size within an interval, call it variable-step RK4 rather than fixed-step RK4. Decide default policy after baseline tests, not by claiming a universal accuracy from a step count. Expose actual steps and diagnostics; reject or warn when configured accuracy cannot be supported by a fixed-step policy. PD78: retain the 13-stage 8(7) pair from `solvers.js`, verify against original coefficient source; accepted eighth-order solution and seventh-order embedded estimate, normalized componentwise error, separate position/velocity absolute scales, signed time, finite stage checks, step rejection, bounded attempts, min/max step, endpoint alignment, and explicit failure. Do not treat local error tolerance as a proof of global error. Split or resolve discontinuities (eclipse, model boundaries and burns) where needed; smooth-problem formal convergence does not apply across discontinuities.

DP45 and RKF45 are currently hidden in `math/settings.js:25–36`, but direct core calls and tests support them. Removal must deliberately change the public solver domain to exactly RK4/PD78. References found in `math/propagation/solvers.js`, `math/settings.js`, `math/SETTINGS-EFFECTS.md`, `README.md` (four-integrator description), `_tests/cowell.test.js` (tableau validation, solver enumeration, old convergence limits and DP45 FSAL), `_tests/perturbations.test.js` (solver comparison). Preserve original version in Git. Replace old solver-specific tests with RK4/PD78-specific tests, keep comparable coverage; test unsupported direct calls and old saved links. Do not delete tests solely because they expose a defect. PD78 is not FSAL; verify slope reuse only where valid (same state after rejection). J3/J4 remains implemented but hidden; retain unless explicitly approved for removal.

## 6. Migration map from inspected files

| Existing source | Target / treatment |
|---|---|
| `math/constants/{shared,course,wgs84}.js` | explicit immutable constant exports; preserve both exact numerical profiles and sources; verify mixed model provenance (including EGM-96 coefficients) |
| `math/common.js` | vectors/angles → vectors; scalar Kepler solve → kepler; registry → compatibility adapter; do not conflate scalar anomaly and state propagator |
| `math/settings.js` | compatibility/settings adapter; preserve storage, normalization, URL settings and notification ordering |
| `math/time.js` | time and ephemerides, explicit input epoch |
| `math/elements.js` | elements + shared PQW basis in frames; preserve reference-angle display behavior at adapter |
| `math/propagation/kepler.js` | kepler; repair convergence and Stumpff stability separately |
| `math/propagation/solvers.js`, `cowell.js` | tableaus and `rkStep` → integrators; `makeDerivative`, interval dispatch → cowell |
| `math/propagation/perturbations.js` | forces; tesseral rotation delegates to frames, time dependencies explicit |
| `math/propagation/propagate.js` | propagation dispatcher/trajectory and independent sampler; settings subscription/cache lifecycle in adapter |
| `math/relative-motion/cw.js` | cw propagation, STM and burns; RMOE maps to rmoe; keep display/classification adapter as needed |
| `math/relative-motion/exact.js` | shared PQW/COE routines → elements/kepler; RIC basis, rate and chart → frames; co-epoch propagation → exact |
| `math/relative-motion/rpo.js` | rmoe mappings and shared relative model facade in compatibility adapter |
| `math/practice-common.js`, `study/test-1-practice/test-1-practice-math.js`, `study/test-2-practice/test-2-practice-math.js` and their problem generators | intentionally independent course calculations retained; inventory and cross-check; any duplicate correction reviewed separately |

Page-specific inventory and conditional reuse targets (`tools/` paths below are relative to `tools/`; all named files exist). These rows identify mathematical responsibilities and possible future centralization, not permission to edit protected files:

| Page math file | Reusable mathematics | Page-only responsibility kept |
|---|---|---|
| `frames-and-time/frame-observatory/frame-observatory-math.js` | frames, elements, time and propagation | scene presets, display coordinates, teaching initial orientation |
| `frames-and-time/solar-sidereal-day/solar-sidereal-day-math.js` | solar/sidereal period relations → time | teaching animation and scale |
| `inertial-frame/ground-track/ground-track-math.js` | anomaly/time, orbital basis and sub-satellite points → kepler, frames, ground-track | track sampling presentation, graphics buffers |
| `inertial-frame/inertial-rendezvous/inertial-rendezvous-math.js` | coplanar/co-orbital targeting, ideal transfer geometry → maneuvers | lesson presets, trajectory drawing |
| `inertial-frame/mechanical-energy/mechanical-energy-math.js` | energy, ellipse geometry, anomaly → elements/kepler | teaching presentation |
| `inertial-frame/orbit-equation/orbit-equation-math.js` | p/r relation, vis-viva, geometry → elements | plotting and labels |
| `inertial-frame/orbital-elements/orbital-elements-math.js` | PQW basis, state conversion → frames/elements | controls and scene geometry |
| `inertial-frame/orbital-maneuvers/orbital-maneuvers-math.js` | Hohmann, inclination/RAAN/combined change → maneuvers | lesson option presentation |
| `inertial-frame/perturbations/perturbations-math.js` | orbit-averaged drag, J2 rates, tesseral libration, elliptic integral AGM, Verlet, approximate third-body/SRP teaching models → secular/numerics | plot buffers, educational comparisons; never equate averaged model with Cowell force model |
| `inertial-frame/sun-synchronous/sun-synchronous-math.js` | J2 nodal precession and circular orbit design → secular/ground-track | visualization configuration |
| `relative-frame/burn-sandbox/burn-sandbox-math.js` | CW coast/burn sequencing and path math → cw/maneuvers | named educational demonstrations |
| `relative-frame/relative-motion-explorer/` (uses shared rpo/exact/cw; no own `*-math.js` found) | consume shared relative-motion engine | controls, overlays and graphics |
| `assets/rpo-views.js`, `assets/earth-scene.js`, other page scripts | inspect for embedded substantive rotations/geometry; centralize physical math when equivalent | coordinate display mapping, rendering and animation remain UI |

Template `tools/_template/tool-template/tool-template-math.js` remains protected. Keep legacy filenames/functions and script lists unchanged; verify imports, compatibility exports, settings effects and browser tests. Some page math methods compute pedagogically simplified models; audit and document them as implemented. Any migration of embedded mathematics in a protected file requires separate approval even if the equations are equivalent. Unapproved defects cannot be silently ignored or labeled verified.

## 7. Verification design and acceptance criteria

### 7.1 Three distinct baselines

1. **Behavior baseline:** capture outputs of original tools, settings and practice problems before refactor. These are regression fixtures, not proof of correct mathematics. Record all constants, epoch, units, inputs, settings, output fields, and the source snapshot. Preserve known-defect examples as failing scientific tests or explicitly tracked expected failures; do not require incorrect output in the final release.
2. **Scientific reference baseline:** independently derived exact solutions, high-precision scalar roots, and independent numerical integration. Generate deterministic fixtures from `_tests/reference.py`; store reference method/version, constants, tolerances, date, and inputs in `_tests/reference-data.json`. Do not obtain expected numbers by calling the production implementation. Use SciPy DOP853 for matched Cartesian force equations, mpmath for difficult roots, SymPy or manual derivation for gradients, and independent analytic cases. Pin dependency versions once verified.
3. **External model validation:** matched GMAT/Orekit cases, plus frame/time references as appropriate. Complete the nine existing GMAT cases only after reviewing actual model/frame equivalence; comparisons with intentionally different force/ephemeris models are sensitivity checks, not strict implementation oracles. Record software version, script/configuration, frame, units, epochs and raw outputs. Do not mark a pending case as passed.

### 7.2 Verification matrix — minimum test families

| Requirement family | Independent checks / required test cases | Existing tests to extend |
|---|---|---|
| VEC / NUM | basis vectors, orientation, arbitrary dimensions where applicable, zero norm, singular matrix, scaled root residual, endpoint interpolation polynomial reproduction | new foundation tests |
| TIME / FRM | J2000 date, UTC parsing, negative times, GMST independent calculation, rotations at 0/90/180°, orthogonality and determinant, known PQW orientations, rate finite differences, epoch consistency, moving origins, RIC normal acceleration and curvilinear poles/branch cuts | `ric-model.test.js`, `orbits-math.test.js`, new frames tests |
| ORB | circular/equatorial/retrograde/polar, moderate/high eccentricity, near-zero energy on both sides, parabola with p, hyperbolic asymptote, radial diagnostic; compare state round trips not undefined angles | `elements-propagate.test.js`, `orbits-math.test.js` |
| KEP | exact circular phase, initial state identity, peri/apoapsis, independent anomaly roots, Lagrange identity, energy/h/e invariants, time reversal, many revolutions, high-e periapsis, parabolic/hyperbolic/radial before impact, Stumpff continuity at switches, finite results or explicit failure | `elements-propagate.test.js`, `cowell.test.js` |
| INT | independent coefficient source, fourth/eighth-order convergence (and seventh-order embedded output), nonautonomous manufactured ODE, generic dimensions, negative and zero intervals, rejection, underflow, finite checks, endpoint alignment, invalid options, bounded work, RK4 high-e resolution | `cowell.test.js`, new integrators tests |
| FOR | independently evaluated acceleration, J2/J3/J4 and C22/S22 potential gradients with coefficient normalization/sign conventions, rotating tesseral field, drag relative-wind direction/unit conversion, density layer boundaries, third-body indirect term, SRP direction and eclipse boundaries; each force alone and combinations | `perturbations.test.js` |
| COW | force composition, stage epochs, analytic two-body comparison, matched independent force integrations, high-e case, backward steps, physical termination between samples, PD78 tolerance sweep, RK4 step sweep, work limits | `cowell.test.js`, `perturbations.test.js`, `gmat-cases.test.js` |
| PRP | quintic Hermite r/v/a endpoints and midpoint error vs direct integration, cache invalidation on model/epoch/spacecraft/state change, query order, backward sampling, actual timestamp on failure, burns between samples | `elements-propagate.test.js`, `propagator-setting.test.js` |
| CW | closed-form vs independently integrated linear ODE, STM composition/inverse, cross-track harmonic, bounded NMC, secular drift, transfer endpoint and singular times, velocity impulse | `rpo-math.test.js`, `relative-motion-explorer.test.js`, `cw-error-table.js` |
| REL / RMOE | independent target/chase inertial differences, finite-differenced rotating axes and coordinate rates with J2, moving target epoch, rectilinear/curvilinear round trips away from singularities, CW nonlinear small-separation convergence, local COE approximation bounds, drift/phase sign | `ric-model.test.js`, `rpo-math.test.js`, `relative-motion-explorer.test.js` |
| MAN / GND / SEC | Hohmann energy/time/Δv, plane-change vector geometry, rendezvous arrival, ground-track longitude sign and wrapping, sun-sync secular node rate, averaged drag quadrature convergence, GEO libration/AGM independent quadrature and limiting periods, distinguish approximate from integrated force models | `orbits-math.test.js`, `perturbations.test.js` |
| EDU | original course constants, seeded generated questions, answer rounding and units, compare equivalent practice/shared formulas; verify intentional differences | `review-math-cross-check.test.js`, `test-1-problems.test.js`, `test-2-problems.test.js`, `_tests/golden/` |
| APP | all 12 tool pages, home settings, two practice pages, template/loader, changed constants and model settings, saved links, no console errors, deterministic epoch and animations, user controls, visual axes and burn controls, cache invalidation | `cache-busting.test.js`, `settings.test.js`, `propagator-setting.test.js`, `_tests/views-check.html`; add automated real-browser tests |

All test families must specify an input envelope and expected outcomes, including expected rejections. Cover ordinary classroom cases first, then boundary cases independent of UI slider limits. Seed randomized tests using specified ranges over conic type, inclination, orientation, anomaly, epoch, separation, propagation time and force combinations; record seeds and reproducible failing states. Include deliberately incorrect sign/coefficient mutants to demonstrate sensitivity of key scientific tests. Track requirement coverage, not just statement/branch coverage.

### 7.3 Proposed numeric acceptance targets (controlled cases)

The following are starting acceptance budgets for representative well-conditioned, matched-model tests. They are not a universal statement of accuracy and are not current measured results. Define exact inputs, propagation durations, nondimensional conditioning and reference uncertainty before enabling each gate. Error is Euclidean unless noted; do not compare with lower-precision rounded display values.

| Test class | Provisional target / criterion |
|---|---|
| Proper rotation | max absolute entry of Q^T Q-I <= 1e-12; abs(det Q-1) <= 1e-12 |
| Exact Kepler, ordinary LEO/GEO and moderate ellipse, up to one orbit | position <= 1e-6 km (1 mm); velocity <= 1e-9 km/s (1 micrometre/s) against independent reference |
| COE/Cartesian and RIC round trip, well-conditioned state | same state error budget as above; separate rate derivative oracle; singular angles excluded from angle comparison |
| CW analytic vs independent linear ODE, ordinary bounded scenarios | <= 1e-6 km and <= 1e-9 km/s; fixed n and defined relative state envelope |
| PD78, controlled short-duration matched force integration | <= 1e-5 km and <= 1e-8 km/s; verify tolerance sweep and reference convergence separately |
| RK4 | measured fourth-order convergence over multiple step sizes before roundoff; define allowable global state error by scenario and explicit step size; cannot adopt PD78 target for arbitrary h |
| Embedded PD78 pair | observe orders of both formulas in smooth manufactured problems over a suitable truncation-dominated range; target empirical orders around 8 and 7 with predeclared window and adequate precision; compare tableau coefficients independently |
| Failure/event | every enumerated invalid/domain/event case yields prescribed status and actual elapsed time, no unreported NaN or stale state; event-time/position budgets specified by case |
| Force components | mixed absolute/relative component budgets based on independent oracle uncertainty, avoiding relative error at zero; verify dimension/direction independently |
| High-e/open/long-span cases | case-specific scaled errors and reference precision, no blanket millimetre target or silent relaxation of budgets; require successful convergence or diagnostic |
| Scientific release | zero open confirmed defects in supported domains; 100% requirements mapped to code or theory-only designation, passing evidence or explicitly unsupported scope; no unknowns hidden by UI limits |

Use `max(absBudget, relBudget*scale)` or equivalent documented absolute-plus-relative comparison where appropriate. Require reference error appreciably smaller than acceptance budget (prefer at least 10x smaller where feasible); tighten independent reference settings to demonstrate stability. Use invariants only when applicable: e.g., central-force mechanical energy conservation is not a valid requirement under drag. Numerical test budget adjustments require documented technical justification and review, not adjustment after failure for convenience. For relative nonlinear vs CW, compare against a declared approximation envelope, not zero model error. For ephemeris/atmosphere approximations, separate implementation error against identical equations from physical-fidelity error against higher-fidelity references.

### 7.4 Minimal test workflow

Keep `node --test _tests/*.test.js` as the primary fast gate initially. Add a documented command to run the independent fixture generator, a comparison test, and a browser test command when dependencies are selected. Prefer Node built-in assertions and test runner; do not adopt a framework for mathematical tests unnecessarily. Use Playwright (proposed) in development only for real browser checks, with deterministic time, viewport, pinned local dependencies and numerical assertions alongside screenshots. Record the baseline for all tools before migrating; no visual regression pass can substitute for scientific tests. Set up a Git branch and CI that runs tests and doc checks per pull request, with browser tests before merge and longer randomized/external validations before releases. No new CI or reference-generator implementation is included in this baseline. Add a protected-file integrity gate using the original manifest, checking missing or altered files and unexpected additions under protected application paths. Report exceptions by path and approved change ID. For browser regression, test input/output behavior and rendered states, not just screenshots: unchanged physics should remain within the declared regression budget; separately approved corrections should match independent scientific references rather than reproduce defective historical values.

## 8. Mathematical Requirements and Verification Traceability Matrix (MRVTM)

Use `docs/traceability.json` for durable IDs. The following seed families are a planning inventory, not a complete equation-level register. During migration, split coherent groups into stable equation IDs and link every substantive current implementation, including practice copies and library behavior where applicable. No final equation number assigned yet.

| Stable seed ID | Relationship | Current inspected source and symbol | Planned evidence |
|---|---|---|---|
| VEC-001 | vector arithmetic / dot/cross/norm | `math/common.js:77–89`, vec section | exact basis and vector tests |
| NUM-001 | scalar anomaly iteration | `math/common.js:116–132`, `solve` | high precision independent root |
| TIME-001 | Julian date / GMST | `math/time.js:20–36`, `julianDate`, `gmst` | date and independent sidereal comparison |
| TIME-002 | geocentric Sun/Moon | `math/time.js:38–64`, `sunPosition`, `moonPosition` | series reproduction and external fidelity characterization |
| ORB-001 | Cartesian invariants / conic classification | `math/elements.js:50–87`, `elementsFromRv` | closed-form, conic/radial regressions |
| FRM-001 | PQW basis and conic state | `math/elements.js:35–48`, `rvFromElements` | independent rotation matrices and state |
| KEP-001 | delta eccentric anomaly and f-g reconstruction | `math/propagation/kepler.js:103–139`, `kepler` | independent elliptic solver, invariants |
| KEP-002 | Stumpff functions and universal anomaly | `math/propagation/kepler.js:18–99`, `c2`, `c3`, `universal` | high-precision roots, conic regimes, failure |
| INT-001 | RK4 stages/weights | `math/propagation/cowell.js:47–70,92–108`, `rkStep`, `propagate`; `solvers.js` RK4 tableau | stage and order tests, high-e regression |
| INT-002 | PD78 embedded pair/control | `math/propagation/solvers.js:15–54`, PD78; `cowell.js:47–70,110–137`, `rkStep`, `propagate` | coefficient reference, order and rejection |
| FOR-001 | point mass | `math/propagation/perturbations.js:47–51`, `twoBody` | analytic acceleration |
| FOR-002 | zonal and tesseral gravity | same file `:52–85`, `j2Accel`, `j34Accel`, `j22Accel` | potential gradient and frame checks |
| FOR-003 | density / drag | same file `:33–46,87–96`, `density`, `dragAccel` | layers and relative wind |
| FOR-004 | third-body / SRP / shadow | same file `:97–120`, `thirdBodyAccel`, `inShadow`, `srpAccel` | independent equations and geometry |
| COW-001 | six-state derivative | `math/propagation/cowell.js:34–41`, `makeDerivative` | stage time and force composition |
| PRP-001 | cache and quintic interpolation | `math/propagation/propagate.js:51–134`, `gridFor`, `extend`, `hermite`, `cowell`, `stateAt` | interpolation and stale-state regression |
| FRM-002 | RIC basis and angular velocity | `math/relative-motion/exact.js:102–108`, `basisFromRv` | basis derivative with out-of-plane acceleration |
| FRM-003 | rectilinear/curvilinear position and rates | same file `:118–145,199–203`, coordinate transforms, `relativeFromRv`, `chaseRvFromRic` | independent rotating-rate finite differences |
| CW-001 | linear state equations / STM | `math/relative-motion/cw.js:107–131`, `cwPropagate`, `stm` | linear ODE and composition |
| CW-002 | transfer / impulse | same file `:133–161`, `transferVelocity`, `applyBurn` | endpoint and singularities |
| REL-001 | independent target/chase states | `math/relative-motion/exact.js:150–188`, `relativeStateSats`, `chaseSatFromRic` | independent inertial reference and exact relative rate |
| RMOE-001 | relative element mapping | `math/relative-motion/cw.js:19–92`; `rpo.js:29–104`, `rmoeFromCoes`, `coesFromRmoe` | inverse map and approximation limit |
| MAN-001 / GND-001 / SEC-001 / EDU-001 | supporting teaching and practice models | exact page files in §6; per-function/line expansion required | independent references by equation group |

Suggested record schema: `id`, `title`, `modelAssumptions`, `domain`, `inputUnits`, `outputUnits`, `equationLabels[]`, `implementationLocations[{path,symbol,startLine,endLine,revision,relation}]`, `verificationTests[]`, `referenceMethod`, `acceptanceCriteria`, `auditStatus`, `evidence`, `limitations`, `reviewer`. Status values: Confirmed Correct, Confirmed Error, Potential Concern, Unverified, Optional Improvement; a separate workflow field can record Proposed/In Progress/Reviewed. Do not automatically promote a record to Confirmed Correct just because a test passes. Equation-to-code mapping requires scientific review. Exact line numbers in this seed map refer only to original archive; recheck at frozen release revision. Theory-only derivations explicitly marked; never fabricate source locations. Maintain stable IDs through renumbering and file moves.

### 8.1 Mandatory code-side equation references

Every substantive implemented mathematical relationship must have a readable comment immediately above the implementing expression or coherent block in the canonical source. The visible equation number must match both reports; include a permanent requirement ID and descriptive name. In multi-stage algorithms, label the individual substantive expressions or the exact equation range for a coherent group. If a formula is implemented in multiple places, annotate each in-scope location and record its implementation relation (direct, equivalent, distributed, or library operation). Do not assign an implementation number to theory-only derivations. Protected source files are not edited to add comments without separate authorization; the traceability register must list those locations and the comment-coverage exception. If the owner requires full source-comment coverage including those files, that is an explicit scope exception to resolve before final acceptance.

During development use stable IDs before final numbering, e.g. `// @eq KEP-001-F — Lagrange position coefficient`. After numbering, the synchronization step produces a comment of the following form (31 is illustrative, not an assigned number):

```js
// Equation (31) — Lagrange position coefficient f. [KEP-001-F]
const f = 1 - (a / r0) * (1 - Math.cos(deltaE));
```

The canonical Markdown and its stable equation labels determine the final numbering. The register stores labels, resolved display numbers, code anchors, source paths/symbols, line ranges and test evidence. A controlled synchronization command updates only designated comments in authorized files, then recomputes source line ranges because inserting comments can shift them; regenerate Markdown implementation-reference blocks and LaTeX/PDF from those finalized locations. Run the process twice and require no further change (idempotence). Preserve runtime expressions; verify the comment-only diff and run tests. Check missing, stale, duplicated or orphaned IDs; check comments against resolved labels, exact path/symbol and final revision. A machine check establishes consistency, not mathematical equivalence, which must be reviewed. Final acceptance requires complete equation coverage and zero unexplained missing comments; any protected-file exception must be explicitly approved and visibly reported. No final equation numbers are assigned in M1.

## 9. Documentation architecture

Root `MATHEMATICS.md` is the canonical prose/equation source. Keep equations in `$...$` and `$$...$$`; use stable labels/IDs in adjacent machine-readable comments or metadata; let a tested generator resolve matching visible numbers. Maintain generated implementation-reference blocks immediately following implemented equation groups; source data from `traceability.json`. The generator emits the complete editable `docs/MATHEMATICS.tex`, removes or formats implementation-only references as agreed for the formal PDF, compiles twice (or until resolved), and records the verified source revision. Preserve example report's academic layout, derivations, variable definitions and units, equation-number references in every numerical substitution, and worked examples; retain the full manuscript, not just a catalogue. Do not hand-edit generated LaTeX without reconciling permanent edits back into Markdown. Pilot one representative equation group, table and worked example before choosing a Markdown-to-LaTeX conversion mechanism (custom script or Pandoc/template); do not assume the conversion preserves mathematical typography. Use test-generated examples from independent unrounded calculations, show rounded values with units and equation references. Check all labels, line ranges, equation coverage and numbering automatically; compare PDF rendered pages manually. Cite authoritative sources and identify original/derived results separately. Final audit matrix links PDF equation → Markdown equation → exact source path and function/lines → test evidence → status. Record model approximations, unsupported domains, unresolved concerns and change log. This step does not create the manuscript or assign final numbers.

## 10. Migration milestones and review gates

| Milestone | Work and dependencies | Required exit evidence |
|---|---|---|
| M1 architecture (this document) | record agreed design and binding scope; identify conditional details | baseline issued; implementation details in §12 remain gated |
| M2 baseline/test infrastructure | freeze Git baseline; record existing output and settings fixtures; write scientific failing regressions for known issues; set up independent fixtures; standalone real-browser loader proof with protected files intact | reproducible baseline; explicit known failures; no source changes except approved test infrastructure |
| M3 foundations and compatibility | prove `.mjs` import in Node and browser; bridge to legacy API; migrate constants, vector, angle and numerical helpers within authorized math files | same outputs for valid legacy cases; multiple model configurations independent; no dependency cycles |
| M4 time/frames/elements | migrate time, rotation, rates, COE/invariants; correct singularities separately | independent frame-rate and conic tests; both constant profiles and tool controls verified |
| M5 analytical Kepler | migrate scalar, elliptical and universal branches; repair root checks/Stumpff stability | analytic/independent tests in all declared conic regimes; failures explicit |
| M6 integrators and Cowell forces | generic RK4/PD78, remove DP45/RKF45 deliberately, migrate force models and ODE | coefficient/order/acceleration checks; high-e RK4 test; obsolete solver compatibility |
| M7 propagation service | dispatcher, trajectory, optional interpolation and events; repair stale-state problem | direct-vs-cached accuracy, cache invalidation, event tests |
| M8 relative motion | migrate CW, RMOE, nonlinear relative models; correct perturbed RIC rates | STM, targeting, exact-rate, CW applicability tests |
| M9 orbital maneuvers, transfers and rendezvous | arbitrary ECI/RIC impulses, Gauss first-order analysis and targeting, exact post-burn elements, transfer and relative planning, propulsion, sequence execution | independent endpoint, sensitivity, fuel and failure tests; no state snapping |
| M10 Supplementary Orbital Mathematics | ground tracks, averaged models, Sun-synchronous geometry, and educational/practice mathematics; audit protected embedded mathematics | practice cross-verification and complete formula inventory; protected exceptions explicitly accounted for |
| M11 production integration and scientific verification | independent and external checks, random campaigns, all known defects resolved, requirement register complete | approved numerical envelopes and test results; no false pass on pending external tests |
| M12 final mathematical documentation | section-by-section owner review throughout M3–M11, final canonical Markdown/LaTeX/PDF compilation | synchronized complete report, code-side equation comments, exact references, independently reproduced examples and visually reviewed PDF |

For each migration, first add or confirm regression and scientific tests, then move code without changing equations, compare behavior, then make a separate scientific correction commit with expected changes and new evidence. Where an existing defect prevents a safe migration, fix it in an isolated reviewed commit first. Do not change scientific formulas, user constraints, defaults or educational behavior merely because a different model seems preferable. Avoid a big-bang replacement. Preserve both old and new APIs during migration without maintaining two handwritten production formulas indefinitely.

### 10.1 Packaging and loader proof of concept (M2/M3)

Create a standalone test harness under `_tests/` and reproduce the orbital-elements page’s existing classic script loading sequence without editing the page. Test the two packaging options in §3 using isolated candidate files or a temporary worktree. Check that `OrbitMath` is fully initialized before dependent classic scripts execute, and that the existing HTML loaders (including the home page’s short list and practice list) work unmodified. Test Node CommonJS and ESM consumers against identical mathematical results. Do not add a root `package.json` with `type: module` or replace protected HTML loaders. Test a fresh page load, reload, saved/shared settings, constants switching, cache/version consistency and multiple tools served from their existing static paths. A generated classic adapter, if selected, must have one canonical implementation, reproducible output and approved build procedure. If a candidate requires protected application edits, reject it under current scope and report the smallest necessary exception, or retain the legacy registry. Browser dependencies and the final packaging route remain open until demonstrated.

## 11. Prioritized audit register and scientific acceptance

| ID | Original location | Required action / closure |
|---|---|---|
| CE-01 Confirmed Error | `math/propagation/cowell.js:92–108`, `propagate` | replace period-only RK4 interval resolution; reproduce initial audit e=0.99, rp=7000 km, dt=3600 s defect; predeclare error budget and independent oracle; document fixed vs variable step policy |
| CE-02 Confirmed Error | `math/relative-motion/exact.js:102–108,138–145,199–203` | include radial component of RIC angular velocity; forward and inverse rate tests from independent basis differentiation with out-of-plane force |
| CE-03 Confirmed Error | `math/elements.js:50–87`, `elementsFromRv` | classify bound/open/radial correctly; p-based parabolic reconstruction and explicit undefined geometry; independent state tests |
| PC-01 Potential Concern | `math/propagation/kepler.js:73–99,120–139` and `math/common.js:121–131` | enforce root convergence, residual and finite-state acceptance; independent adversarial root tests |
| PC-02 Potential Concern | `math/propagation/kepler.js:18–39` | stable Stumpff evaluation and continuity / cancellation tests |
| PC-03 Potential Concern | `math/propagation/propagate.js:97–131` | preserve actual timestamp and explicit stopped state; tests for integration failure, cache and consumer behavior |
| PC-04 Potential Concern | `math/time.js:15–64` | verify declared approximation and consistent derivative/frame/epoch; no implied high-precision model |
| PC-05 Potential Concern | force/propagation modules | collision/event, discontinuity, input checks, scale-dependent tolerances and finite work limits; verify each supported model separately |
| U-01 Unverified | `_tests/gmat-cases.test.js:35–56` | populate actual independently run reference cases; document model differences; pending is not pass |
| U-02 Unverified | tools and study pages | run browser/UI regression; verify all substantive mathematical functions and intentional practice differences |

Status assignments for CE and PC items follow the initial audit; this step re-ran existing suite but did not reproduce every prior independent calculation. Close issues using new reproducible tests and reviewed mathematics, not by moving files. For release, every declared requirement has evidence or is explicitly excluded from supported scope; known defects in supported domains are not permitted. Formal validation limits and reference-model differences remain visible. An independent human astrodynamics review is recommended before institutional adoption. Never claim unlimited mathematical accuracy or flight qualification.

## 12. Baseline decisions and remaining implementation gates

| Decision | Recommendation | Why / what remains open |
|---|---|---|
| D1 module system | conditional native `.mjs`; existing classic interface mandatory | prove unchanged browser loaders and Node compatibility; choose registry facade or generated classic compatibility after pilot |
| D2 numerical integrators | RK4 and PD78 only; retire DP45/RKF45 after dependency audit | owner already specified; exact RK4 interval policy and PD78 tolerances require case tests |
| D3 astronomical fidelity | initial baseline retains and verifies approximate educational GMST/UTC and Sun/Moon models; explicit frame labels | higher-fidelity IAU/EOP/time-scale implementation is a separate scientific scope decision |
| D4 conic and impact policy | universal/Cowell for all nonsingular conics including radial prior to impact; distinguish point-mass math vs optional body surface termination | define impact shape, event tolerances, initial inside/on-surface and backwards policy before implementing |
| D5 core units and angle API | km/s, radians at portable boundary; explicit legacy degree conversion | preserves existing pages; no silent angle inference |
| D6 independent verification | existing `_tests/`, Python reference script/fixtures, GMAT/Orekit where appropriate | pin versions, obtain executable references, define case budgets at M2 |
| D7 report generation | canonical root `MATHEMATICS.md`, JSON traceability, generated LaTeX/PDF | pilot conversion before final generator choice; owner approves styling |
| D8 scientific teaching scope | keep course/WGS84 choices, existing UI limits and distinct averaged/practice models; no arbitrary UI restrictions in portable math | decide which teaching approximations merit their own model names; J3/J4 stays hidden unless owner approves display |
| D9 Burn portability/license | explicit parameters, no DOM/settings; defer publishing a separate package; review GPL-3.0 and third-party licensing before distributing reused engine | archive includes GPL-3.0 license; ownership/contributor and future Burn distribution/licensing intentions not established; seek qualified advice if necessary |
| D10 project process | isolated commits and review gates, no production edits until approval | original archive preserved; baseline fixtures before migration |
| D11 protected application | binding: no changes to visualization/tools, loaders, controls or protected files without explicit path-specific approval | checksum manifest plus browser regression; embedded mathematics may block full migration |
| D12 equation comments | binding: final equation numbers and permanent IDs immediately above implementation | generator pilot, final numbering, comment synchronization, line-range regeneration and protected-file exception review |

## 13. M2 entry and exit criteria

M1 design baseline is issued on the basis of the owner's approval of the direction and stated constraints. M2 is test infrastructure, not a production refactor. The approved design is not evidence that any of its target modules are implemented.

M2 work package:

1. Preserve the original archive and compare all original paths and digests against the accompanying manifest; establish a Git baseline if repository access is supplied, otherwise use the immutable archive and an isolated candidate copy.
2. Re-run the existing suite and record runtime, command, results and pending external cases. Capture deterministic tool inputs/outputs, both constants profiles, settings and browser behavior without changing production files.
3. Add independent regression cases for CE-01 (high-e RK4), CE-02 (perturbed RIC rates) and CE-03 (open/radial elements). Record scientific failures separately from existing passing tests. Do not treat expected failures as scientific success; ensure the assertions actually detect the defect. Do not loosen tests to match defective outputs.
4. Establish `_tests/reference.py` and reference fixtures under `_tests/` with provenance and predeclared case tolerances. Start with analytic two-body cases and independently calculated frame rates; expand to all requirement families later.
5. Prototype compatibility in the isolated harness, not in protected application files. Compare candidate module-loading routes; if browser dependencies cannot be obtained, mark the browser gate blocked, not passed.
6. Create the first structured traceability records, with stable IDs and no fabricated final equation numbers; demonstrate a comment/number synchronization prototype on a test fixture only.

M2 exit requires reproducible test commands, versioned numerical fixtures, known-defect reproduction evidence or a documented discrepancy, baseline tool coverage and explicit untested/blocked cases, zero unauthorized production or protected-file changes, and an owner-reviewed recommendation for the compatibility architecture. No scientific correction, solver removal or production module migration is part of M2. Production implementation requires a separately approved work package. Final tolerances, impact policy, high-fidelity time/frame scope, packaging choice and documentation toolchain remain technical decisions to validate before their respective implementation phases.

### Revision record

Revision 1.0: carried forward the repository-specific inventory, API proposals, audit register, scientific requirements and verification design from 0.1; made visualization protection and equation-number comments binding; reconciled the module pilot with existing protected HTML loaders; created an archive-wide checksum manifest; clarified M2 authorization and exit evidence. No manuscript section was drafted and no source files were modified.


### M3 implementation addendum (owner-directed naming and staged integration)

The owner requested purpose-based permanent test filenames instead of `m2-` prefixes, and one accumulated repository for eventual deployment. The M3 rename map and current commands are in `M3_FOUNDATIONS.md`. Historical milestone evidence retains its original identifiers. The portable foundation files are added under `math/` but not loaded by the website. Native ESM ran in Node and in isolated Chromium via Blob URLs; the actual classic registry adapter using the portable vectors source passed a VM snapshot comparison. This does not establish real-site browser compatibility. No existing production script was replaced or changed, and all original files remain frozen. A production bridge still requires a durable generation mechanism or approved alternative plus real-site validation. M3's first 24 manuscript equation numbers are provisional; source comments and traceability are checked, with legacy-derived constant comments deferred to approved migration. See M3 report for the precise remaining gates.

### M4 implementation addendum

Portable `time.mjs`, `frames.mjs` and `elements.mjs` are now implemented and exported by `math/index.mjs`. See `docs/M4_FRAMES_ELEMENTS.md`. The adopted policies are explicit POSIX epoch and optional DUT1; GMST-only educational rotation; actual acceleration required for full RIC rate; p-based conic reconstruction; null undefined classical angles; separate canonical stand-ins with configurable near-singular tolerances. These are staged API decisions, not changed website contracts. The old degree-based APIs, slider conventions, implicit epoch behavior and frame consumers remain untouched. The 39 new tests passed; all original files frozen, all original defects remain open in active legacy strict tests. Full browser gate remains open. No production migration or report certification is authorized by this addendum.


### M9 architecture refinement

The dedicated portable modules are `math/maneuvers.mjs`, `math/propulsion.mjs`, and `math/relative-motion/maneuvers.mjs`. Maneuver plans contain timed impulse vectors; execution uses actual propagated states and independently verifies residuals. Gauss changes are first-order estimates, not substitutes for exact Cartesian orbit reconstruction. The mathematical manuscript contains theory, implementation and scientific limitations only; migration, audit, and release commentary belongs in engineering and verification reports. Future Lambert targeting, finite thrust and nonlinear optimization are distinct extensions.

### M9 completion — NMC targeting refinement (M9.1)

The relative-maneuver interface now includes timed and phase-triggered CW impulses, signed R/I/C axis commands, paired before/after trajectories, inverse modal targeting (absolute values and signed changes), constrained planar R-bar/V-bar hops, and a nonlinear timed target-RIC impulse preview. Keep these operations in the existing `math/relative-motion/rmoe.mjs` and `math/relative-motion/maneuvers.mjs` modules; the existing `math/index.mjs` exports them. Do not duplicate the CW or inertial propagators in a visualization or game.

Use the chase semimajor axis for the separately named course approximation `chaseOrbitCharacteristics`: zmax ≈ a_chase × plane angle. Preserve the existing target-radius COE mapping and instantaneous-state RMOEs as separately documented conventions. In-plane phase 0/90/180/270 degrees corresponds to bottom/front/top/back for bounded CW motion. Angles are radians at the portable API boundary. Hops are timed axis-to-axis transfers, with the planar half-period branch selected explicitly; no unprovided course-specific hop timing convention is assumed. A full-period or other singular in-plane system is not solved by this branch.

The CW planner returns requested and achieved modal geometry, not a physical rendezvous guarantee. Nonlinear previews use simultaneous target and chase states, actual target RIC orientation, and independent propagation before and after the burn. The preview holds spacecraft physical parameters fixed; fuel-consuming sequences use the existing execution/propulsion functions. A mission must independently verify endpoint tolerances, physical clearance and fuel feasibility. No visualization or protected original files are modified at this stage. The application activation and full browser gates remain in M11; final documentation reconciliation remains in M12.

### M10 architecture refinement — supplementary models and extensibility

The M10 portable library adds `math/ground-track.mjs`, `math/celestial.mjs` and `math/secular.mjs`. Ground tracks use explicitly identified spherical geocentric geometry with either epoch-dependent sidereal rotation or a uniform teaching rotation. The celestial module evaluates the existing approximate Sun/Moon position series at supplied epochs and translates or rotates them into declared educational coordinate frames; it is not a self-consistent three-body integrator or a precision ephemeris. The secular module keeps orbit-averaged and empirical teaching models separate from osculating Cowell dynamics. Velocity Verlet is used only for the one-dimensional GEO longitude lesson, not as an additional spacecraft Cowell solver. The separate course practice implementation remains an independently testable instructional surface.

**Normative contribution workflow:** root `AGENTS.md` and `CONTRIBUTING.md` define the instructions for human and AI contributors. `docs/module-registry.json` is the current machine-readable inventory of portable modules, direct dependencies, equation IDs and tests. `_tests/module-contract.test.js` verifies registry completeness, a cycle-free dependency graph, and a complete public entry point without ambiguous names. The protected-file test permits new math files only when registered; the original hash manifest is never regenerated to disguise modifications. The new browser test builds the isolated native module import graph from the registry rather than a hand-maintained loading list.

The future domain boundaries for conjunction assessment, multibody/cislunar motion, interplanetary design, orbit determination, constellations, launch, sensors and communications are proposals in `CONTRIBUTING.md`, not implemented modules or claims of readiness for those problems. New scientific domains must define time/frame/model contracts and acceptance tests before implementation, and extend the same equation traceability pipeline. The existing native-module library is deliberately free of application dependencies and unnecessary speculative framework classes. M11 production integration and M12 final documentation remain as defined in the revised roadmap. Authorization is still required for changes to protected original files, including narrowly scoped mathematics embedded in those files.
