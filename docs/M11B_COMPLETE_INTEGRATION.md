# M11B cumulative production integration — verification and adoption

## Baseline and scope

This update supersedes both earlier M11B patches. Apply it to the delivered M11A architecture baseline on the `development` branch, not on top of any previous M11B update. The M11A source archive SHA-256 is `dbe1deb9200eab101c0bcfcf7df15703f7f3409e4989d458532fd4f0f842c54b`. Remote branch contents were not independently fetched; Git preflight is required. No remote writes were made.

The existing synchronous classic loader remains in place. The native public entry point is `math/index.mjs`; `math/propagation/solvers.js` contains its deterministic generated classic representation. `OrbitMath` adapters preserve the existing section names, units, defaults and caller shapes. Only RK4 and PD78 are active Cowell solvers. This update does not implement per-tool propagation or mathematical capability restrictions. No HTML, CSS, renderer, controller, scene, asset or study source has been changed.

## Dedicated lesson mathematics

All eleven existing dedicated tool-math files plus the tool template are thin registration adapters. The Relative Motion Explorer already accesses the shared relative-motion library directly. The seven new lesson-model modules reside in the scientific subsystem folders; the fifteen factories compose canonical operations and preserve lesson conventions. Some factories take explicit compatible service dependencies, including the existing propagation service, rather than importing website globals. The general-purpose radians-first functions remain independent of those service contracts.

| Tool | Scientific source / integration |
|---|---|
| Solar vs. Sidereal Day | `math/celestial/lesson-models.mjs`: `createEarthRotationLessonModel` uses `solarSiderealPeriods` (Equation 174). |
| Frame Observatory | `math/frames/lesson-models.mjs`: `createFramesLessonModel` uses shared rotations, conic geometry, ideal mean Sun and shared propagation interfaces. |
| Ground Track | `math/ground-track/lesson-models.mjs`: `createGroundTrackLessonModel` uses shared anomaly and Earth-fixed position operations. |
| Inertial Rendezvous | `math/maneuvers/lesson-models.mjs`: `createRendezvousLessonModel`, `createRendezvousPlanLessonModel`, `createRendezvousGeometryLessonModel`; shared transfer, phasing and phase timing. |
| Mechanical Energy | `math/orbital-elements/lesson-models.mjs`: `createEnergyLessonModel`; common conic geometry and energy. |
| Orbit Equation | `math/orbital-elements/lesson-models.mjs`: `createOrbitLessonModel`; shared ellipse radius, speed and position. |
| Orbital Elements | `math/orbital-elements/lesson-models.mjs`: `createCoeLessonModel`; shared geometry and anomaly operations. |
| Orbital Maneuvers | `math/maneuvers/lesson-models.mjs`: `createManeuverLessonModel`, `createManeuverGeometryLessonModel`; shared Hohmann, combined impulse, circular geometry and transfer sampling. |
| Perturbations | `math/secular/lesson-models.mjs`: `createPerturbationLessonModel`; shared drag, J2, GEO, SRP and third-body operations. |
| Sun-Synchronous Orbits | `math/secular/lesson-models.mjs`: `createSunSyncLessonModel`; shared J2 and Sun-synchronous models. |
| Relative Motion Explorer | `math/relative-motion/` via existing `OrbitMath.rpo` and propagation adapters; no separate page-math file. |
| Burn Sandbox | `math/relative-motion/lesson-models.mjs`: `createBurnsLessonModel`; existing relative-motion compatibility interface and shared CW planners. |
| Tool template | `math/orbital-elements/lesson-models.mjs`: `createToolTemplateLessonModel`; shared orbital period. |

Common operations were factored out, not merely relocated: bound conic geometry, eccentric-anomaly position, perifocal velocity, vis-viva, specific energy, period, uniform angle advance, circular orbit geometry, ideal mean Sun direction, eccentric-to-mean anomaly conversion and coplanar phase timing. Corrected the maneuver geometry pure plane-change function, whose previous implementation referenced a helper outside its registration scope; direct regression assertion checks 7.5 km/s and 60 degrees gives 7.5 km/s delta-v. New helper tests compare independent geometric, energy and phase identities. Signed eccentricity in transfer drawings is a coordinate convention, not a negative physical eccentricity.

## Verification evidence

- Both full regression runs: 718 passed, 0 failed, 0 skipped, 0 TODO each. Existing performance limit: median under 50 ms per satellite, observed 43.0 ms course and 45.7 ms WGS84. Timing depends on hardware and load. Full runs preceded a final Markdown escape correction and two extra assertions within the existing geometry test; the affected tests passed when rerun.
- Strict scientific suite: 74 passed. Reference fixtures reproduced by `_tests/reference.py --check`, `maneuver-reference.py --check`, `nmc-reference.py --check` and `supplementary-reference.py --check`; these are independent numerical comparisons, not GMAT validation.
- 27 registered modules, 11 subsystems, 211 unambiguous exports, no dependency cycles. Deterministic classic bundle check passed. Chromium 144 isolated classic loader test loaded 15 shared scripts and 12 page adapters; all 15 lesson sections present. Isolated native ES module test passed. Neither is a full website interaction test.
- 211 numbered equations, 222 traceability records. Local MathJax 3.2.1 rendered 932/932 expressions after correcting a Python-generated escape in inline prose; regenerated HTML with 211 anchors and 932 SVG expressions verified in Chromium. 18 generated Markdown chapters. No final TeX/PDF in this milestone. See `docs/m11b3-evidence/` for suite and browser logs.
- Original source integrity test: 203 of 232 original files byte-identical; 29 changes expressly recorded (mathematics, reviewed tests, and earlier deployment updates). Scope explicitly extends to the dedicated tool-math scripts, not other application files. Existing prior integration changes are retained in cumulative patch.

## Residual work and decisions

This is complete adoption of the shared engine by the dedicated lesson-math modules, not proof that every expression in every script has been deduplicated. Lesson model composition includes presentation-oriented thresholds, sampling and legacy return contracts. Classic service cache and termination policies remain distinct from the portable propagation service. Coplanar timing now calls a shared function, but the original lesson wait wrapping and small-rate threshold remain for compatibility; near-equal-radius cancellation needs independent analysis. Independent study/quiz equations are preserved by design. Embedded display math in protected controllers and scenes remains unchanged; examples include the transfer-time calculation in `tools/inertial-frame/orbital-maneuvers/orbital-maneuvers-scene.js:864` and drift readout calculation in `tools/relative-frame/burn-sandbox/burn-sandbox.js:344`. No claim of scientific equivalence for every possible UI state.

The next development workflow must include explicit per-tool model availability, consistent with educational assumptions. Design and approve allowed model/force combinations, including analytical two-body-only maneuver and rendezvous lessons and no spacecraft propagation for pure time/geometry lessons. Enforce in mathematical settings as well as controls; do not alter global preferences inadvertently. Do not implement until owner authorizes the workflow. Other remaining gates: continuous Cowell event detection, independent near-equal-rate timing and strict multi-orbit accuracy, reference comparisons (nine GMAT scenarios and precision ephemerides unverified), full browser interaction, exhaustive equation coverage and final LaTeX/PDF. See root `ARCHITECTURE.md`.
