# M11B — Application-math integration

## Baseline and scope

This continuation starts from the delivered M11B core integration snapshot, not a remote checkout. DNS resolution for GitHub failed. No remote writes occurred. The patch requires the core M11B update and must pass its preflight on a clean development branch. The authorization to complete application-specific mathematical integration was interpreted narrowly as allowing changes to seven dedicated tool math files. Controllers, scenes, HTML/CSS, shared assets, study and website navigation were preserved.

## Implemented

| Capability | Integration |
|---|---|
| Scalar elliptic anomaly | Four public Kepler helpers; stable monotone residual, safeguarded Newton, explicit elliptical domain and complete revolutions restored. Ground track, mechanical energy and relative-motion callers delegate. |
| COE/RMOE mappings | Valid state mappings delegate; legacy degree and phase conventions retained. Invalid editor candidates retain the pre-validation path. |
| Maneuvers | Hohmann speeds and impulses, combined plane change, co-orbital phasing and periodic CW circle/teardrop planners delegate. Burn Sandbox path sample counts and page result fields preserved. |
| Secular/lesson calculations | J2 and SSO, node local time, altitude conversions, averaged drag and RK4 decay stages, GEO longitude dynamics and libration, heat proxy, third-body acceleration, SRP eccentricity and characteristic perturbation magnitudes delegate. Lesson constants, sampling, display units and stopping policies retained. |
| Propagation service | Signed cache sample bracket delegates. Prepared-stepper and legacy cache bookkeeping retained. |

The canonical library has 20 modules, 11 subsystems and 178 public exports. Generated classic code is reproducible; RK4 and PD78 remain the only active Cowell solvers. No new force models or visualization features were added. Source comments, 218 traceability records, 207 numbered equations and generated reading copies were updated. Equations (120)–(121) now reference the Kepler module.

## Verification performed

| Check | Result |
|---|---|
| Full course suite | 712/712 pass, 0 failures/TODOs |
| Full WGS84 suite | 712/712 pass, 0 failures/TODOs |
| Strict scientific suite | 74/74 pass |
| New adapter tests | 9 passing; scalar Kepler residual and geometry, valid/invalid COE cases, maneuvers, periodic paths, secular adapters and model domain |
| Existing reference fixtures | Reproduced by independent Python script within original tolerance; no fixture modifications |
| Animation benchmark | Course median 43.8 ms, WGS84 median 39.0 ms; unchanged 50 ms threshold (individual runs may exceed it) |
| Source integrity | 208 original files byte-identical, 24 cumulative reviewed math/test/documentation/deployment changes |
| Native and classic loader Chromium smoke tests | Pass; both profiles, 178 exports, RK4/PD78 |
| Documentation | 909/909 MathJax expressions; 207 anchors and 909 SVGs in Chromium; 218 traceability records checked |

Executed logs: `docs/m11b2-evidence/`. The random J2 regression now explicitly checks rejection of ellipses crossing the reference Earth surface; rates on supported orbits retain their existing tolerance. No numerical test tolerances or reference fixtures were relaxed. The new adapter checks supplement rather than replace independent references. All mathematical updates are recorded in the reviewed source-scope manifest. The full interactive website has not been exercised.

## Remaining issues and next release gate

- **Potential Concern:** Coplanar rendezvous phase/wait computation retains legacy arithmetic. Attempted replacement caused cross-check divergence near equal radii because tiny mean-motion differences amplify over long synodic waits. The Hohmann calculations are shared, but the phase and waiting arithmetic must be independently reviewed and tested before further consolidation.
- **Potential Concern:** The legacy trajectory service still owns sampling intervals, caching and termination policy. Its signed bracket is shared, but it is not identical to the portable service. Reconcile the services with continuous Cowell event detection and direct-versus-sampled accuracy checks in M11C.
- **Unverified:** Independent multi-orbit accuracy at stricter tolerances, external GMAT and ephemeris comparisons, full interactive site checks, all remaining page-local calculations and coverage of final manuscript. Some lesson-specific geometry, approximations, time conventions and practice calculations remain intentionally separate pending scientific review or by design.
- **Confirmed Correct (stated scope):** Full existing test suite, independent fixture reproduction, source-integrity and mathematical traceability checks pass. These checks do not establish correctness outside tested domains.

Next: M11C scientific verification and service/event-policy reconciliation, then M11D interactive site verification and M12 final LaTeX/PDF and equation coverage audit. Do not merge into main until release gates are satisfied.
