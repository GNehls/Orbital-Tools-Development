# Portable mathematical API

`index.mjs` re-exports the registered modules. It does not perform propagation or read browser settings. See [ARCHITECTURE.md](../ARCHITECTURE.md) and [MATHEMATICS.md](../MATHEMATICS.md).

## Module guides

- [vectors.mjs](vectors.README.md): Vector, matrix and angle operations
- [numerics.mjs](numerics.README.md): Root solving, interpolation and linear systems
- [profiles.mjs](constants/profiles.README.md): Frozen constant profiles and gravitational parameter validation
- [time.mjs](time.README.md): Explicit epoch, Julian date and simplified Earth rotation
- [frames.mjs](frames.README.md): Reference frames and position/velocity transformations
- [elements.mjs](elements.README.md): Osculating conic invariants and classical elements
- [kepler.mjs](propagation/kepler.README.md): Analytical Kepler propagation
- [integrators.mjs](propagation/integrators.README.md): RK4 and PD78 stages and error control
- [forces.mjs](propagation/forces.README.md): Earth force models and approximate ephemerides
- [cowell.mjs](propagation/cowell.README.md): Numerical Cowell propagation
- [propagate.mjs](propagation/propagate.README.md): State requests, interpolation, cache and termination
- [cw.mjs](relative-motion/cw.README.md): CW state transition and targeting
- [exact.mjs](relative-motion/exact.README.md): Simultaneous nonlinear relative states
- [rmoe.mjs](relative-motion/rmoe.README.md): Relative motion elements and course mapping
- [propulsion.mjs](propulsion.README.md): Ideal rocket equation and thrust estimates
- [maneuvers.mjs](maneuvers.README.md): Inertial maneuvers, transfer and phasing plans
- [maneuvers.mjs](relative-motion/maneuvers.README.md): Relative maneuver design and execution
- [ground-track.mjs](ground-track.README.md): Geocentric Earth-fixed ground tracks and node timing
- [celestial.mjs](celestial.README.md): Solar/lunar geometry, mean periods and position-provider interface
- [secular.mjs](secular.README.md): Orbit-averaged perturbations and educational GEO models
