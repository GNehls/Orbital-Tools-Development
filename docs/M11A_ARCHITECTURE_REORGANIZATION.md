# M11A — Portable mathematical subsystem reorganization

## Baseline and scope

The working baseline was reconstructed by extracting the delivered `Orbital_Tools_Development_Preview.zip` and overlaying `Orbital_Tools_Mathematics_Rendering_Fix_2.zip`. The user reported the latter's hosted HTML reading experience was satisfactory. The remote development branch could not be fetched from this environment (DNS/access restrictions); its commit ID and exact tree were not verified. No remote writes were attempted. Apply the accompanying Git patch only after a clean preflight on the development branch. Do not overwrite a divergent branch with the reconstructed tree.

## Changes

- Grouped all 20 existing portable modules into 11 scientific subsystem directories. Eleven module files and their individual guides moved; nine module files remain in their established propagation and relative-motion directories. See `m11a-module-moves.json` for exact moves.
- The public `math/index.mjs` entry point retains all 173 exports. Internal module dependencies are updated by resolving their original paths and calculating new relative imports. Legacy `.js` scripts, loader order, practice library, tools, assets, website navigation and URL paths remain untouched.
- Added 11 subsystem README files and updated the public API index, contributor/AI guidance and module registry. The classic `math/README.md` remains the original legacy guide.
- Updated all relocated implementation references in `MATHEMATICS.md` and the traceability index, with refreshed source SHA-256 values. All mathematical text, source equation comments, numbered equation ranges and formula bodies remain unchanged. Historical milestone documents retain their historical paths.
- Regenerated the 17 Markdown chapters and static HTML reading copy. Added the existing site's cache-control metadata to the HTML generator after the full test suite exposed a previously introduced missing-meta assertion. The assertion was not weakened. HTML meta tags are not a guarantee about server HTTP cache headers.
- Updated the constant-profile generator output path, the test-only foundational bridge input path and registry/source integrity checks to recognize the new subsystem guides. The original mathematical tests and scientific tolerances are unchanged.

## Verification

| Check | Result |
|---|---|
| Structural comparison against reconstructed baseline | 20 modules plus entry point equivalent after normalizing import paths; line counts preserved |
| Course profile | 701/701, no failures or TODOs |
| WGS84 profile | 701/701, no failures or TODOs |
| Strict science | 74/74 |
| Python reference fixtures | Reproduced within numerical comparison tolerance |
| Module registry | 20 modules, 173 unambiguous exports, acyclic graph |
| Equation traceability | 218 records, 207 numbered equations |
| Mathematical syntax/render | 910/910, MathJax 3.2.1 |
| Reading copies | 17 chapters checked; HTML 910 top-level equation SVGs and 207 numbered anchors |
| Browser native-module smoke | Chromium 144.0.7559.96, isolated Blob modules pass; not full website acceptance |
| Source integrity | 225 original files unchanged; 7 previously recorded deployment/math changes retained; zero new modifications to original files |
| Existing cache-busting checks | 89/89 after HTML metadata fix |

Evidence logs are in `docs/m11a-evidence/`. Structural comparison checked the full content of every portable module, not only numerical outputs, with normalized import paths. The manuscript was compared after reversing path substitutions. Traceability records were checked for unchanged content apart from paths and hashes, and their exact locations were exercised by the test suite.

## Remaining gates

M11B must connect classic `OrbitMath` consumers to the canonical portable engine while preserving the classic APIs and loader behavior. Legacy solver retirement and removal of duplicate formulas are not part of M11A. No new mathematical capability was introduced. Continuous event detection, independent external comparisons, further multi-orbit accuracy checks, hosted browser regression, final LaTeX/PDF and live rendering verification for this update remain open. The original repository and live main branch were not modified.
