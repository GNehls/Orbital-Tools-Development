[Previous chapter](chapter-16.md) · [Contents](README.md) · [Complete manuscript](../../MATHEMATICS.md) · [Next chapter](chapter-18.md)

<!-- Generated from MATHEMATICS.md; edit the master, then regenerate. -->

## 17. Educational and practice mathematics

The practice library `TestReviewMath` calls shared scientific functions and retains course-specific composition and grading conventions. By default it uses the course constants; its `bind` interface permits comparison under other constant sets. A problem's printed givens, requested units and rounding conventions define the grading calculation. A teaching convention is not necessarily a general physical model. This chapter explains those conventions and connects the course calculations to the equations already derived, without repeating their derivations.

### 17.1 Physical laws and introductory problems

Kepler's first law describes the conic shape in inverse-square gravity; a bound orbit is an ellipse with the central body at one focus. A parabola does not have two finite foci. The area swept by the radius vector in time dt is one half the magnitude of its cross product with the displacement v dt. Thus area rate is constant when angular momentum is constant. For a bound ellipse, the period follows from the mean-motion relationship. The practice law cards present these relationships rather than numerically propagating states.

<!-- @eq EDU-001 -->
```math
\frac{dA}{dt}=\frac12\|\mathbf r\times\mathbf v\|=h/2,\qquad P^2=4\pi^2a^3/\mu \tag{198}
```

**Implementation Reference — EDU-001, Equation (198).** `math/orbital-elements/elements.mjs::semimajorAxisFromPeriod` (lines 136–140). `math/orbital-elements/elements.mjs::ellipsePeriod` (lines 115–119). Shared mathematical operation. `study/test-1-practice/test-1-law-matching.js::LAWS` (lines 18–68). Area rate in km²/s, period in s; law card text/formulas, not a new numerical method. **Status:** Confirmed Correct (stated scope).

Newton’s laws express the relation between force and motion. For constant mass the net applied force is mass times acceleration; interaction forces between two bodies are equal and opposite. In the force expression below, the unit direction points from the attracting body to the attracted body, so the gravitational force is inward. Masses are in kg, force in N when distance and G use SI units. The constant-mass form must not be used to describe variable-mass rocket dynamics without accounting for momentum carried by expelled mass.

<!-- @eq EDU-002 -->
```math
\sum\mathbf F=0\Rightarrow\mathbf v=\mathrm{constant},\quad\sum\mathbf F=m\mathbf a,\quad\mathbf F_{1\to2}=-\mathbf F_{2\to1},\quad\mathbf F_g=-Gm_1m_2\hat{\mathbf r}/r^2 \tag{199}
```

**Implementation Reference — EDU-002, Equation (199).** `study/test-1-practice/test-1-law-matching.js::LAWS` (lines 18–68). Conceptual card matching; central gravity implementation is derived in the propagation chapter. **Status:** Confirmed Correct (stated scope).

For a circular orbit the angular position advances at mean motion n. The circular time-of-flight problems ask for positive angular distance D along the orbit or the future angular position after a stated duration. D must be in radians before dividing by n. If the displayed endpoint is numerically smaller than the starting angle, the forward sweep crosses the zero-angle boundary. For an ellipse, true anomaly is not uniform; use mean anomaly and the Kepler equation instead.

<!-- @eq EDU-003 -->
```math
D=(u_1-u_0)\bmod 2\pi,\quad t=D/n,\quad u_1=(u_0+nt)\bmod 2\pi \tag{200}
```

**Implementation Reference — EDU-003, Equation (200).** `study/test-1-practice/test-1-tof-problems.js::timeProblem` (lines 146–212); `study/test-1-practice/test-1-tof-problems.js::positionProblem` (lines 217–294). Course generator uses positive sweeps shorter than a full turn; wrapping alone cannot recover extra complete revolutions. **Status:** Confirmed Correct (stated scope).

### 17.2 Classical elements and maneuvers

Expanding the triple product of velocity crossed with angular momentum gives the equivalent eccentricity vector below. The practice calculation uses the canonical cross-product implementation of Equation (40); the expanded expression is useful for instructional working. The generator rounds some circular speeds, so a small eccentricity threshold of 0.001 classifies the intended circular problem. It also uses an equatorial threshold based on the node-vector norm divided by angular momentum. Undefined directions are replaced by specified reference directions to calculate course angles; this does not make the physical classical angles defined. In particular, a speed greater than circular speed identifies periapsis only when the state is known to be at an apsis.

<!-- @eq EDU-004 -->
```math
\mathbf e=\frac{(v^2-\mu/r)\mathbf r-(\mathbf r\cdot\mathbf v)\mathbf v}{\mu} \tag{201}
```

**Implementation Reference — EDU-004, Equation (201).** `study/test-1-practice/test-1-practice-math.js::solve` (lines 70–114). Course circular/apsis classifications are valid for the intended generated geometries, not arbitrary Cartesian states. **Status:** Confirmed Correct (stated scope).

At periapsis and apoapsis, vis-viva and the radius relationships give the following speed formulas. Rearranging vis-viva recovers semimajor axis from a radius and speed. At zero energy the reciprocal semimajor axis is zero; no finite semimajor axis exists (parabolic case).

<!-- @eq EDU-005 -->
```math
v_p=\sqrt{\mu(1+e)/r_p},\quad v_a=\sqrt{\mu(1-e)/r_a},\quad 1/a=2/r-v^2/\mu \tag{202}
```

**Implementation Reference — EDU-005, Equation (202).** `math/orbital-elements/elements.mjs::apsisSpeed` (lines 122–127); `math/orbital-elements/elements.mjs::reciprocalSemimajorAxis` (lines 129–133). Course callers: `study/test-1-practice/test-1-practice-math.js::apsisSpeed` (lines 118–118); `study/test-1-practice/test-1-practice-math.js::inverseA` (lines 119–119). The function inverseA returns 1/a, not a; bound course scenarios use its reciprocal. General conic handling is in the elements chapter. **Status:** Confirmed Correct (stated scope).

Practice transfer and rendezvous problems use the Hohmann, plane-change and phasing equations from Section 12. The requested unknown determines which equation is rearranged. A combined burn is the magnitude of the difference between the initial and desired velocity vectors, not the sum of independent scalar speed and direction changes. Practice rendezvous problems assume ideal circular, coplanar trajectories and exact planned arrival geometry; perturbed rendezvous requires actual propagated state comparison.

### 17.3 Ground-track interpretation

The ground-track exercise generator uses a uniform 15-degree-per-hour Earth rate. It chooses a repeat-node longitude shift to determine period, then uses Kepler’s third law to find a. In selected elliptical problems, the given time from periapsis to true anomaly 90 degrees determines eccentricity. At this anomaly the eccentric-anomaly cosine equals e, so the time follows from Kepler’s equation. The time decreases monotonically with e on the chosen interval, allowing bisection.

<!-- @eq EDU-006 -->
```math
t_{90}=\frac{P}{2\pi}(\arccos e-e\sqrt{1-e^2}) \tag{203}
```

**Implementation Reference — EDU-006, Equation (203).** `math/ground-track/ground-track.mjs::eccentricityFromQuarterAnomalyTime` (lines 54–63). `study/test-1-practice/test-1-practice-math.js::eccentricityFor` (lines 344–346). Uses 60 bisection iterations over 0 ≤ e ≤ 0.95; endpoints and bracket are validated by the canonical function. **Status:** Confirmed Correct (stated scope).

The latitude and longitude of the practice orbit can be calculated directly from the orbital argument of latitude u and inclination i. The longitude reference λ₁ is the first ascending node, t is elapsed seconds from that node. Use radians for trigonometric functions; the practice display converts to degrees. For a positive westward shift Δλ_deg in degrees, the period in hours is the shift divided by 15. This intentionally differs from precision sidereal-day calculations.

<!-- @eq EDU-007 -->
```math
\phi=\arcsin(\sin i\sin u),\quad\lambda=\lambda_1+\mathrm{atan2}(\cos i\sin u,\cos u)-\omega_E t,\quad P_{hours}=\Delta\lambda_{deg}/15 \tag{204}
```

**Implementation Reference — EDU-007, Equation (204).** `study/test-1-practice/test-1-practice-math.js::trackPoint` (lines 361–375); `study/test-1-practice/test-1-ground-track-problems.js::build` (lines 135–358). Course longitude wraps to ±180 degrees. Geostationary geometry is a point with no distinct nodes. **Status:** Confirmed Correct (stated scope).

### 17.4 Propulsion practice

The practice problems use SI propulsion units: kg, m/s, N and seconds. The rocket equation in Section 14 may be rearranged to find mass ratio R_m, minimum specific impulse, initial mass needed to reserve propellant for a burn, or maximum dry mass given a fixed propellant tank. Let d denote the required positive delta-v in m/s. The total available delta-v divided by the amount needed for each identical burn gives the number of complete burns, rounded down. The course uses the course standard gravity, not a local gravity that varies with orbit altitude.

<!-- @eq EDU-008 -->
```math
\begin{aligned}R_m&=\exp(d/(I_{sp}g_0)),\quad I_{sp}=d/(g_0\ln R_m),\quad m_i=m_fR_m\\m_p&=m_i-m_f,\quad m_{dry,max}=m_p/(R_m-1),\quad N=\lfloor\Delta V_{available}/\Delta V_{burn}\rfloor\end{aligned} \tag{205}
```

**Implementation Reference — EDU-008, Equation (205).** `math/propulsion/propulsion.mjs::rocketMassRatio` (lines 26–31); `math/propulsion/propulsion.mjs::rocketFinalMass` (lines 33–40); `math/propulsion/propulsion.mjs::rocketInitialMass` (lines 42–46); `math/propulsion/propulsion.mjs::rocketSpecificImpulse` (lines 48–53). Canonical API uses km/s; practice converts to SI m/s. `study/test-1-practice/test-1-propulsion-problems.js::minimumIsp` (lines 433–452); `study/test-1-practice/test-1-propulsion-problems.js::disposalReserve` (lines 534–559); `study/test-1-practice/test-1-propulsion-problems.js::maximumDryMass` (lines 562–587); `study/test-1-practice/test-1-propulsion-problems.js::stationkeepingBudget` (lines 594–626). Requires positive mass and valid nonzero burn/ratio denominators. Seventeen templates use these relations and the mass accounting equation. **Status:** Confirmed Correct (stated scope).

Many practice problems estimate burn duration from acceleration at ignition. With thrust F (N), ignition mass m_i (kg), and approximate constant acceleration a₀ (m/s²), the duration is delta-v divided by a₀. This is an approximation because actual mass decreases during thrust. The exact ideal constant-thrust mass-flow duration is given in Section 14; the practice estimate should not be used in its place for a large fuel expenditure. The feasibility problems compare required and available delta-v and compare the approximate duration with the allowed duration.

<!-- @eq EDU-009 -->
```math
a_0=F/m_i,\quad\Delta V\approx a_0\Delta t,\quad\Delta t\approx\Delta V/a_0,\quad F\approx m_i\Delta V/\Delta t \tag{206}
```

**Implementation Reference — EDU-009, Equation (206).** `math/propulsion/propulsion.mjs::thrustAcceleration` (lines 55–59); `math/propulsion/propulsion.mjs::ignitionBurnDuration` (lines 61–65); `math/propulsion/propulsion.mjs::ignitionThrust` (lines 67–72). Canonical API uses km/s; practice converts to SI m/s. `study/test-1-practice/test-1-propulsion-problems.js::stationkeepingBurn` (lines 320–339); `study/test-1-practice/test-1-propulsion-problems.js::timedBurnThrust` (lines 361–385); `study/test-1-practice/test-1-propulsion-problems.js::maneuverFeasibility` (lines 629–674). Approximation at ignition mass, intentionally distinct from finite-burn dynamics. **Status:** Confirmed Correct (stated scope).

### 17.5 Relative motion practice

Test 2 teaches the relation between an instantaneous relative state and the six CW modal quantities. Positions are in km, while the practice questions often display relative velocity in m/s. Divide by 1000 to convert into km/s before CW calculation. Course phases and classical elements are displayed in degrees; the analytical functions use radian trigonometry internally. The modal equations in Sections 11 and 15 explain each parameter and the bottom/front/top/back phases. When the oscillation amplitude is essentially zero, phase is undefined. The geometric natural-motion loop intentionally omits in-track drift; the actual CW trajectory includes it when the radial center is nonzero. The course COE-to-RMOE relationship uses small element differences around a circular target; it is not a general nonlinear element-to-relative-state transform. In the course mapping the target semimajor axis sets the cross-track length scale, while Section 15 separately describes the chase-radius approximation. Both coincide to first order for nearby orbits.

The practice library calls the shared canonical CW solution and separately evaluates two-body relative geometry for comparison. A difference between these models is not necessarily a numerical defect: the linear model discards higher-order terms. Perturbed relative velocity requires the full RIC angular velocity from Section 6, whereas the course two-body comparison needs only the cross-track rotation term. The following source crosswalk connects the course computations to their mathematical definitions; grouped CW aliases delegate through the shared degree/typed-buffer display boundary.

| Course calculation and source | Related equation(s) |
|---|---|
| `study/test-1-practice/test-1-practice-math.js::trueFromMean` (lines 38–42) | (120), (121) |
| `study/test-1-practice/test-1-practice-math.js::meanFromTrue` (lines 44–48) | (120) |
| `study/test-1-practice/test-1-practice-math.js::solveHohmann` (lines 130–136) | (138), (139) |
| `study/test-1-practice/test-1-practice-math.js::solveInclinationChange` (lines 139–190) | (136), (137) |
| `study/test-1-practice/test-1-practice-math.js::solvePolarRaanChange` (lines 193–245) | (136), (137) |
| `study/test-1-practice/test-1-practice-math.js::solveCombined` (lines 248–276) | (137), (138), (139) |
| `study/test-1-practice/test-1-practice-math.js::solveCoplanar` (lines 503–608) | (140) |
| `study/test-1-practice/test-1-practice-math.js::solveCoOrbital` (lines 613–729) | (141), (142) |
| `study/test-2-practice/test-2-practice-math.js::rmoeFromState` (lines 52–54) | (112) |
| `study/test-2-practice/test-2-practice-math.js::stateFromRmoe` (lines 52–54) | (113) |
| `study/test-2-practice/test-2-practice-math.js::rmoeAt` (lines 52–54) | (114) |
| `study/test-2-practice/test-2-practice-math.js::driftRate` (lines 52–54) | (115) |
| `study/test-2-practice/test-2-practice-math.js::nmcLoop` (lines 52–54) | (117) |
| `study/test-2-practice/test-2-practice-math.js::timeToAngle` (lines 52–54) | (118) |
| `study/test-2-practice/test-2-practice-math.js::cwPropagate` (lines 52–54) | (96), (100) |
| `study/test-2-practice/test-2-practice-math.js::stm` (lines 52–54) | (98), (99) |
| `study/test-2-practice/test-2-practice-math.js::transferVelocity` (lines 52–54) | (101), (102) |
| `study/test-2-practice/test-2-practice-math.js::applyBurn` (lines 52–54) | (103) |
| `study/test-2-practice/test-2-practice-math.js::rmoeFromCoes` (lines 125–129) | (122), (123) |
| `study/test-2-practice/test-2-practice-math.js::coesFromRmoe` (lines 137–142) | (124), (125) |
| `study/test-2-practice/test-2-practice-math.js::boundaryTable` (lines 52–54) | (126) |
| `study/test-2-practice/test-2-practice-math.js::classifyMotion` (lines 52–54) | (127) |
| `study/test-2-practice/test-2-practice-math.js::coeDifference` (lines 163–170) | (128) |
| `study/test-2-practice/test-2-practice-math.js::coeFromDifference` (lines 172–181) | (129) |
| `study/test-2-practice/test-2-practice-math.js::relativeState` (lines 145–151) | (110) |
| `study/test-2-practice/test-2-practice-math.js::chaseRvFromRic` (lines 117–122) | (111) |

### 17.6 Answer acceptance and problem generation

Numerical grading compares the entered value with the answer calculated from the given problem. An angle is compared along the shorter circular distance when wrapping is specified. For Test 1, the allowed difference is a stated absolute tolerance or a fraction of the answer magnitude. Test 2 also uses a minimum tolerance for small distances, speeds or rates. The tolerance belongs to the exercise and is not a numerical propagation error budget. An undefined angle must be explicitly identified, rather than entered as zero.

<!-- @eq EDU-010 -->
```math
\begin{aligned}d&=|q-q_{true}|,\quad d_{wrap}=\min(d\bmod W,W-d\bmod W)\\\tau&=\tau_{abs}\ \text{or}\ \max(\tau_{rel}|q_{true}|,\tau_{floor}),\quad\text{accept if }d\le\tau+10^{-9}\end{aligned} \tag{207}
```

**Implementation Reference — EDU-010, Equation (207).** `study/answer-check.js::difference` (lines 26–31); `study/answer-check.js::isAccepted` (lines 36–39); `study/test-2-practice/test-2-common.js::gradeNumber` (lines 59–71). W is a full turn in the requested unit; Test 1 has no relative tolerance floor in this function. The extra 10⁻⁹ prevents small rounding failures at the boundary. **Status:** Confirmed Correct (stated scope).

The practice verification regenerates seeded problems, reads the stated givens back from the problem text, independently computes answers, and checks grading behavior. The relative-motion tests also compare course calculations with independent matrix-exponential results. Repeated agreement between two JavaScript implementations is useful for regression checks but is not independent scientific evidence. The exercise generators select restricted physical domains and rounding conventions; their mathematics should not be used as a general-purpose propagator outside those domains.

[Previous chapter](chapter-16.md) · [Contents](README.md) · [Complete manuscript](../../MATHEMATICS.md) · [Next chapter](chapter-18.md)
