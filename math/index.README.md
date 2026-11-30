# Portable mathematical API

`index.mjs` is the stable public entry point; internal modules import defining files directly. The website uses a deterministic classic build of this entry point through compatibility adapters; see [build guide](compatibility/README.md). See [architecture](../ARCHITECTURE.md) and [mathematics](../MATHEMATICS.md).

## Subsystems

- [celestial](celestial/README.md)
- [foundations](foundations/README.md)
- [frames](frames/README.md)
- [ground-track](ground-track/README.md)
- [maneuvers](maneuvers/README.md)
- [orbital-elements](orbital-elements/README.md)
- [propagation](propagation/README.md)
- [propulsion](propulsion/README.md)
- [relative-motion](relative-motion/README.md)
- [secular](secular/README.md)
- [time](time/README.md)

## Module guides

- [foundations/vectors.mjs](foundations/vectors.README.md): Vector, matrix and angle operations
- [foundations/numerics.mjs](foundations/numerics.README.md): Root solving, interpolation and linear systems
- [foundations/constants/profiles.mjs](foundations/constants/profiles.README.md): Frozen constant profiles and gravitational parameter validation
- [time/time.mjs](time/time.README.md): Explicit epoch, Julian date and simplified Earth rotation
- [frames/frames.mjs](frames/frames.README.md): Reference frames and position/velocity transformations
- [orbital-elements/elements.mjs](orbital-elements/elements.README.md): Osculating conic invariants and classical elements
- [propagation/kepler.mjs](propagation/kepler.README.md): Analytical Kepler propagation
- [propagation/integrators.mjs](propagation/integrators.README.md): RK4 and PD78 stages and error control
- [propagation/forces.mjs](propagation/forces.README.md): Earth force models and approximate ephemerides
- [propagation/cowell.mjs](propagation/cowell.README.md): Numerical Cowell propagation
- [propagation/propagate.mjs](propagation/propagate.README.md): State requests, interpolation, cache and termination
- [relative-motion/cw.mjs](relative-motion/cw.README.md): CW state transition and targeting
- [relative-motion/exact.mjs](relative-motion/exact.README.md): Simultaneous nonlinear relative states
- [relative-motion/rmoe.mjs](relative-motion/rmoe.README.md): Relative motion elements and course mapping
- [propulsion/propulsion.mjs](propulsion/propulsion.README.md): Ideal rocket equation and thrust estimates
- [maneuvers/maneuvers.mjs](maneuvers/maneuvers.README.md): Inertial maneuvers, transfer and phasing plans
- [relative-motion/maneuvers.mjs](relative-motion/maneuvers.README.md): Relative maneuver design and execution
- [ground-track/ground-track.mjs](ground-track/ground-track.README.md): Geocentric Earth-fixed ground tracks and node timing
- [celestial/celestial.mjs](celestial/celestial.README.md): Solar/lunar geometry, mean periods and position-provider interface
- [secular/secular.mjs](secular/secular.README.md): Orbit-averaged perturbations and educational GEO models
