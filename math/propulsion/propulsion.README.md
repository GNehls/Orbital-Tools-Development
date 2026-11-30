# propulsion — Mathematical module guide

Source: `math/propulsion/propulsion.mjs`. Ideal rocket equation and thrust estimates.

## Mathematical responsibilities and inputs/outputs

Ideal rocket equation, propellant accounting and constant-thrust burn duration/acceleration estimates. Mass kg, Isp s, standard gravity m/s² and delta-v km/s.

Use the explicit function signatures in the source for the required input fields and options. Unless a name or documentation states otherwise, the engine uses km, km/s, seconds, radians and km³/s² for mu; absolute epochs use POSIX milliseconds. Output arrays follow the input frame unless a transformation explicitly changes it.

## Public functions and constants

- `rocketDeltaV`
- `impulsePropellant`
- `constantThrustEstimate`

## Assumptions and limitations

Positive mass and specific impulse; no consumption below dry mass. Estimates do not integrate finite-duration thrust or model engine transients.

## Dependencies

- `math/foundations/vectors.mjs`

## Mathematical references

See root `MATHEMATICS.md` for derivations, variable definitions, and exact source ranges; `docs/traceability.json` is the equation-to-code index.

- Equation (157) — `PRP-001`: Ideal rocket equation
- Equation (158) — `PRP-002`: Propellant consumption and feasibility
- Equation (159) — `PRP-003`: Constant thrust estimates

## Verification

- `_tests/maneuvers.test.js`

Run `node --test --test-concurrency=1 _tests/maneuvers.test.js` from the repository root. Passing cases establish evidence within their documented domains, not universal accuracy.
