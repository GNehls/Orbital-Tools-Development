# AI-assisted development rules

Read `ARCHITECTURE.md`, `MATHEMATICS.md`, the relevant module guide, `docs/module-registry.json` and `docs/traceability.json` before scientific edits. Use explicit ESM imports; never recreate the removed mathematical globals or generated bundle. `math/` has no application/DOM dependency. Place reusable equations in the corresponding scientific subsystem and tool-specific composition in the tool folder. Do not introduce generic lesson-model files. Use km, km/s, s and radians unless a documented interface explicitly says otherwise. Pass constants explicitly.

Give every substantive equation a permanent ID, verified source line references, units, assumptions, limitations, independent numerical tests and robust scientific comments. Update the manuscript, registry and traceability hashes in the same change. Preserve the original license, verified fixtures, UI design and existing URLs. Never silently change course approximations. Use `tests/` and do not relax numerical acceptance criteria. Only RK4 and PD78 are supported Cowell solvers. Model-availability controls are a separate planned task, not part of this migration.

Run the commands in `CONTRIBUTING.md`; report any unverified item explicitly. Historical evidence is immutable.
