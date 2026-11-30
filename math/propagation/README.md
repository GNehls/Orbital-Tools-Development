# Propagation — mathematical subsystem

Use the stable public API at [`math/index.mjs`](../index.mjs). Internal dependencies use explicit module imports.

## Modules

- [kepler.mjs](kepler.README.md): Analytical Kepler propagation.
- [integrators.mjs](integrators.README.md): RK4 and PD78 stages and error control.
- [forces.mjs](forces.README.md): Earth force models and approximate ephemerides.
- [cowell.mjs](cowell.README.md): Numerical Cowell propagation.
- [propagate.mjs](propagate.README.md): State requests, interpolation, cache and termination.

Each module guide defines public functions, inputs and outputs, units, assumptions, dependencies, equation references and verification. See [MATHEMATICS.md](../../MATHEMATICS.md) for the governing equations.

## Verification

- `_tests/cowell-integration.test.js`
- `_tests/kepler.test.js`
- `_tests/orbital-closure.test.js`
- `_tests/propagation-services.test.js`

Classic `.js` files, where present, are existing compatibility implementations and remain active until the production migration is verified.
