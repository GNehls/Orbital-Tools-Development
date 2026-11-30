# Scientific acceptance policy

## Release objective

The astrodynamics mathematical engine has been independently verified and validated against documented mathematical models, supported operating domains and quantitative numerical acceptance criteria. Scientific assumptions, implementation references, verification evidence and known limitations are fully documented.

Use this claim only after the relevant release gates are satisfied, with the tested revision, model scopes and evidence identified. This is not universal correctness or certification. Independent means a mathematical or numerical reference constructed separately from the implementation being tested; it does not require an outside reviewer.

## Required evidence

- Bidirectional semantic equation coverage: every substantive implemented engineering scientific relationship has an identified documented equation and source location; every claimed implemented equation has a verified implementation.
- Supported domains, model assumptions, units, singularities, input rejection and quantitative acceptance criteria for each scientific capability. Establish accuracy budgets before acceptance runs; distinguish numerical error from model fidelity.
- Independent analytical solutions, invariants, dimensional checks, independent numerical calculations and reproducible fixtures as appropriate. Verify convergence, boundary behavior, randomized cases and accumulation of error. External software and data are optional when they materially improve validation; no mandatory authoritative equation-source search or independent human scientific peer review. Retain existing source provenance, licenses and relevant references.
- All confirmed defects resolved, acceptance tests passed without weakening criteria, and known residual limitations documented with evidence and scope. Preserve OTC Constants values and deliberate educational approximations.
- Model-appropriate tool configuration, integration checks, actual interaction and visual acceptance, reproducible results tied to the release revision, and reconciled engineering Markdown/HTML/LaTeX/PDF and source traceability. Educational variants require model-specific tests and reproducible answers, but need not appear in the engineering manuscript.

## Remaining work

Use M11D for supported domains, model availability and accuracy budgets; M11E for remaining independent numerical and randomized validation, convergence, website verification and local Three.js dependency; M12 for bidirectional mathematical coverage and release documentation. No extra milestones are required. M11C evidence remains valid for its recorded snapshot; it is not proof of every release gate.
