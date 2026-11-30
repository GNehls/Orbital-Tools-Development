# GitHub development site — upload and verification

**Status:** M11B permanent native-module architecture. This is a development candidate, not a certified scientific release. See [current architecture](../ARCHITECTURE.md) and [M11B verification](M11B_PERMANENT_ARCHITECTURE.md). Use the cumulative Git patch for an existing clone; copying a snapshot over a clone does not remove retired files.

## Upload

1. Create or clone a separate GitHub repository you control (for example, `Development-Tools`). Use a public repository for free GitHub Pages hosting, or an eligible plan for private repositories. Confirm the remote is your development repository before committing.
2. Extract the downloaded ZIP. Copy the **contents** of its top-level directory into the local repository root, including hidden files `.gitignore` and `.nojekyll`. The root must contain `index.html`, `tools/`, `math/`, `assets/`, and `MATHEMATICS.md` directly. Do not overwrite the `.git` directory of an existing clone.
3. Review GitHub Desktop's Changes list. Commit and push to your development remote. Retain `LICENSE`, attribution, and vendor licenses. All project Markdown is intentionally included in Git tracking; the archive includes no Git credentials, Git history, or private configuration.
4. On the development repository, open **Settings → Pages**, select **Deploy from a branch**, choose `main` and `/(root)`, then save. If your branch has another name, choose that branch. `.nojekyll` instructs Pages to serve the static files directly, including underscore-prefixed paths.
5. Open the URL shown by GitHub Pages, usually `https://<username>.github.io/<repository>/`. The existing upstream and external Burn links are unchanged; they may take you away from the development site. The development repo's own `MATHEMATICS.md` and `ARCHITECTURE.md` are best read on GitHub's repository file view.

No production server or build process is required. Three.js is loaded by the original local-first/CDN fallback. The ZIP does not bundle Three.js; internet access to the CDN is needed for its 3D tools unless locally installed. To test on your own machine, run `python -m http.server 8000` from the repository root and open `http://localhost:8000/`; do not rely on `file://` for ES module imports.

## What is actually active

- Website mathematics uses native imports from the canonical library and application services, not the retired classic mathematical globals.
- Physical constants are centralized in the scientific catalog; settings remain in `app/`.
- Current tool and study routes are under `tools/` and `study/`. The 16 historical redirect pages were intentionally removed.
- Existing presentation is preserved by intent; full interactive visual verification remains pending.
- Residual application-specific and practice calculations remain subject to the scientific audit. See the M11B verification report for the precise scope and limitations.

## Verification before accepting a release

Run from the repository root with Node.js 22:

```sh
node --test --test-concurrency=1 tests/*.test.js
CONSTANTS=wgs84 node --test --test-concurrency=1 tests/*.test.js
```

On PowerShell use `$env:CONSTANTS='wgs84'` before the second command. To verify the GitHub deployment itself, open each tool and both practice pages, switch both constant profiles, exercise Kepler and Cowell RK4/PD78, review the perturbed rendezvous and relative-motion paths, and inspect the browser developer console. Check `MATHEMATICS.md` on GitHub for matrix and inline math errors. Report exact tool URL, input, settings, and error text. Compare physical output against the existing test fixtures, not just the visual appearance.

Still open: residual equation consolidation, continuous Cowell event detection, stricter multi-orbit accuracy, complete browser interaction verification, external reference comparisons, final LaTeX/PDF and exhaustive source annotation, and hosted GitHub math rendering. See [the current architecture](../ARCHITECTURE.md) and [M11 correction evidence](M11_LEGACY_CORRECTIONS.md). Do not label the preview a scientific release or use it as proof of mission-grade accuracy.

## Historical M11 preview packaging changes

The upload package changes only the original root README and `.gitignore` (tracked in `deployment-changes.json`), adds `.nojekyll`, this deployment guide, and extends the integrity test to check the exact approved packaging hashes separately from the five existing mathematical corrections. The original integrity manifest remains immutable.

## Historical M11 preview verification

The full Node.js 22 serial suite was rerun after packaging changes, with 701 passes, zero failures and zero TODOs in each constant environment. Execution logs are in `deployment-evidence/`. A static HTML audit resolved 151 local `href`/`src` references across 34 HTML files without a missing target or site-root absolute reference. This does not inspect every dynamically constructed URL, prove CDN reachability, or verify real browser rendering. A temporary fresh Git index confirmed the packaged files are not excluded by `.gitignore`. No remote repository was created, updated or deployed by this work.
