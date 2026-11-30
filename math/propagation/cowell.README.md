# cowell — Mathematical module guide

Source: `math/propagation/cowell.mjs`. Numerical Cowell propagation.

## Mathematical responsibilities and inputs/outputs

Integrate Cartesian position and velocity using a selected acceleration model, RK4 or PD78, explicit epoch and mu. Returns state, elapsed time and integrator counts.

Use the explicit function signatures in the source for the required input fields and options. Unless a name or documentation states otherwise, the engine uses km, km/s, seconds, radians and km³/s² for mu; absolute epochs use POSIX milliseconds. Output arrays follow the input frame unless a transformation explicitly changes it.

## Public functions and constants

- `cowellDerivative`
- `dynamicalTime`
- `periapsisTime`
- `createCowellStepper(options)`: prepares immutable force/integration configuration; returns a callable `(r,v,dt,epoch,onStep)` for independent arcs without rebuilding the force model.
- `propagateCowell`

## Assumptions and limitations

RK4 must resolve periapsis/local dynamics and may reject inadequate fixed steps. PD78 controls local error; stage/endpoint radius checks are not continuous event detection.

## Dependencies

- `math/foundations/constants/profiles.mjs`
- `math/propagation/forces.mjs`
- `math/propagation/integrators.mjs`
- `math/time/time.mjs`
- `math/foundations/vectors.mjs`

## Mathematical references

See root `MATHEMATICS.md` for derivations, variable definitions, and exact source ranges; `docs/traceability.json` is the equation-to-code index.

- Equation (66) — `INT-007`: Cowell state derivative
- Equation (83) — `INT-008`: Local motion timescale
- Equation (84) — `INT-009`: Osculating periapsis timescale
- Equation (85) — `INT-010`: Fixed RK4 step selection
- Equation (86) — `INT-011`: Local step safeguards

## Verification

- `_tests/cowell-integration.test.js`
- `_tests/orbital-closure.test.js`

Run `node --test --test-concurrency=1 _tests/cowell-integration.test.js _tests/orbital-closure.test.js` from the repository root. Passing cases establish evidence within their documented domains, not universal accuracy.
