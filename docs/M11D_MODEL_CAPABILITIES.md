# Engineering/educational model capabilities — M11D

## Permanent boundary

Standalone visualization tools consume engineering mathematical models. Practice problems, test preparation and their solution visualizations use a separate educational model context. Both consume the same canonical functions wherever the equations are identical. OTC Constants are a physical parameter set, not an educational equation selector. A future configurable course model may select verified alternate equations, constants and grading conventions without changing the standalone engineering tools. The current practice model is `otc-astrodynamics`, revision 1. A course editor, arbitrary expression execution, per-user persistence and per-problem revision serialization are not implemented; the extension contract in `ARCHITECTURE.md` governs those future capabilities.

The native engineering settings store scopes requested site preferences through `app/tool-capabilities.mjs` before returning effective settings and before accepting edits and shared links. It retains inactive preferences for other tools rather than globally clearing them. Unknown tool paths cannot enable additional propagation models. Node and home-page settings remain general site preferences. Practice does not consume these preferences. The settings panel exposes the effective choices and disables inapplicable controls, without changes to tool page HTML/CSS. Numerical functions remain portable and take explicit parameters.

## Supported tool options

| Tool | Engineering model and assumptions | Propagation controls | Relative controls |
|---|---|---|---|
| Frame Observatory | Inertial and rotating axes, actual state velocities; spherical rotating Earth and approximate celestial geometry | Kepler or Cowell; supported force settings under Cowell | Fixed physical rectilinear RIC frame, not a CW trajectory selector |
| Solar/Sidereal Day | Uniform mean-Sun geometry, mean solar day and tropical year; not a precision apparent-Sun ephemeris | None; profile-independent | None |
| Orbit Equation | Bound conic geometry, inverse-square gravity and vis-viva | Two-body only | None |
| Mechanical Energy | Bound central two-body motion; energy curves and trajectory use the same assumptions | Two-body only | None |
| Orbital Elements | Fixed Keplerian classical-element geometry and state conversion; singular angles follow canonical conventions | Kepler two-body only (M11E correction) | None |
| Ground Track | Fixed two-body orbital plane and spherical Earth, uniform/profile Earth rate; start-date orientation uses the existing GMST model | Two-body only | None |
| Orbital Maneuvers | Ideal analytical impulsive plans and Keplerian playback within each maneuver's circular/apsis/plane assumptions (M12 scope correction) | Kepler two-body only | None |
| Inertial Rendezvous | Ideal circular coplanar transfer/phasing plans; actual replay and residuals under Cowell. Worked-example geometry no longer overrides the selected physical constants | Kepler or Cowell replay; no guarantee of successful perturbed arrival | None |
| Perturbations | Explicit secular, averaged, empirical and magnitude-estimate models with their own assumptions; not general Cowell trajectories | None | None |
| Sun-Synchronous | Circular averaged J2 nodal model and mean Sun; feasible inclination must exist | None | None |
| Relative Motion Explorer | CW linear model on circular target and small separation, or nonlinear difference of independently propagated states | Kepler for CW; Kepler or Cowell for exact difference | CW or exact; rectilinear CW, rectilinear/curvilinear exact; optional labeled CW comparison |
| Burn Sandbox | CW impulsive planning on circular reference, or nonlinear replay under selected engineering forces; no automatic nonlinear guidance guarantee | Kepler for CW; Kepler or Cowell for exact difference | Same as explorer |
| Template | Must explicitly declare applicable equations and capability policy before becoming a tool | None by default | None |

OTC and WGS84 remain selectable in profile-dependent engineering tools. Only the existing supported RK4 and PD78 solvers and visible force settings are exposed; the existing hidden J3/J4 and old solver preference policy is unchanged. The mathematical API itself retains its documented force capability. The controls do not imply that every possible force-model combination is suitable for a real mission. Existing dynamic CW input guards and tool input limits remain. Approximate engineering models are retained when they are physically meaningful under stated assumptions; the engineering/education boundary is about selection and intended scope, not fidelity alone.

## Numerical acceptance requirements for M11E

These are prospective release-test targets, not claims of comprehensive validation or new runtime tolerances. Use the existing regression thresholds wherever tighter; do not relax an existing test. Compare aligned constants, states, frames, epochs and force assumptions. The finite test domains below are acceptance scenarios, not blanket guarantees across all real inputs. Treat failures as scientific findings; expand the sampled domain and record limits before release.

| Capability | Proposed acceptance scenario and metric |
|---|---|
| Vector, time and frame operations | Existing independent algebra/time fixtures; ECI/rotating-frame round trips on finite Earth-orbit states and valid nondegenerate bases: position ≤ 1 mm, velocity ≤ 1 μm/s; no precision Earth-orientation claim |
| Orbital elements | Cartesian–elements–Cartesian reconstruction for nondegenerate conics and canonical singularity branches; same round-trip targets; compare physical state, not undefined angles |
| Analytical propagation | Bound test orbits (a=7000, 10000, 26600 km; e=0, 0.25, 0.74 respectively, exterior periapsis), signed times and independent high-precision references: position ≤ 1 mm over one revolution; characterize up to 1000 revolutions. Additional near-parabolic, hyperbolic and radial cases use independent bounded-interval references and applicable surface guards |
| Cowell integration | Same unperturbed bound cases, existing RK4 step policy and PD78 defaults: position ≤ 1 cm over one orbit; ≤ 1 m over 100 tested orbits; PD78 circular 1000-orbit case ≤ 10 m; do not generalize to other settings or force models. Verify RK4/PD78 order, adaptive tolerance sensitivity and rejection. Report invariant and phase errors |
| Force models | Existing pointwise independent force fixtures, signs and units; compare matched central+J2 trajectories against independent DOP853 at specified max step. Existing ten-orbit 2 s benchmark is a baseline, not a bound on model fidelity. Quantify each force combination's numerical error separately |
| Relative motion | CW versus independent matrix exponential within stated small-separation linear model: target 1 μm position and 1 μm/s velocity for specified short-arc fixtures; distinguish CW approximation error from numerical error against exact motion. Verify nondegenerate rotating-frame transformation round trips and singular targeting rejection |
| Maneuver and propulsion | Analytical impulse magnitudes against independent closed forms: target 1 μm/s on defined well-conditioned ideal cases; compare propagated arrival position/velocity rather than imposing coincidence. Verify mass/units/feasibility and explicit ideal-vs-finite-burn assumptions |
| Ground track, celestial, secular models | Independent calculations of the same idealized angle/rate equations; compare wrapped angular differences and domain boundaries. Establish per-model angular/rate budgets on the exact time ranges and inputs before acceptance runs; no external precision ephemeris requirement |
| Surface and cache | Existing exact-node, signed-time and surface tests; report actual terminal state/time, interpolation safeguards and limitations. No rigorous physical collision-time certification |
| Educational models | Fixed-seed 900-record equivalence and independent grading checks; any deliberate future model revision has its own fixtures, equation choices, constants, units and grading policy |

Historical M11D numbering (superseded by M12 revision 1.4 continuous display numbering; see `m12-evidence/equation-number-crosswalk.csv`): the manuscript is engineering-only. At this milestone, 208 engineering groups remain in `MATHEMATICS.md`; six educational-only groups (199, 200, 201, 204, 206, 207) are in `docs/EDUCATIONAL_MATHEMATICS.md`. The 225 traceability records identify the relevant manuscript. Shared relationships 198, 202, 203 and 205 remain engineering equations with canonical implementation references. Future custom educational equations are not required in the engineering manuscript. No source equation IDs were renumbered.

The scientific acceptance claim remains conditional on the remaining M11E and M12 gates, including subsystem-specific budgets not yet established, randomized and convergence tests, full website interaction/visual acceptance and final engineering documentation. Local Three.js vendoring remains deferred to M11E.
