# GitHub development site — upload and verification

**Status:** M11 active-math corrections development preview. This is a complete copy of the development repository, not a certified final release. It does not replace the original upstream repository or deploy anything on its behalf.

## Upload

1. Create or clone a separate GitHub repository you control (for example, `Development-Tools`). Use a public repository for free GitHub Pages hosting, or an eligible plan for private repositories. Confirm the remote is your development repository before committing.
2. Extract the downloaded ZIP. Copy the **contents** of its top-level directory into the local repository root, including hidden files `.gitignore` and `.nojekyll`. The root must contain `index.html`, `tools/`, `math/`, `assets/`, and `MATHEMATICS.md` directly. Do not overwrite the `.git` directory of an existing clone.
3. Review GitHub Desktop's Changes list. Commit and push to your development remote. Retain `LICENSE`, attribution, and vendor licenses. All project Markdown is intentionally included in Git tracking; the archive includes no Git credentials, Git history, or private configuration.
4. On the development repository, open **Settings → Pages**, select **Deploy from a branch**, choose `main` and `/(root)`, then save. If your branch has another name, choose that branch. `.nojekyll` instructs Pages to serve the static files directly, including underscore-prefixed paths.
5. Open the URL shown by GitHub Pages, usually `https://<username>.github.io/<repository>/`. The existing upstream and external Burn links are unchanged; they may take you away from the development site. The development repo's own `MATHEMATICS.md` and `ARCHITECTURE.md` are best read on GitHub's repository file view.

No production server or build process is required. Three.js is loaded by the original local-first/CDN fallback. The ZIP does not bundle Three.js; internet access to the CDN is needed for its 3D tools unless locally installed. To test on your own machine, run `python -m http.server 8000` from the repository root and open `http://localhost:8000/`; do not rely on `file://` for ES module imports.

## What is actually active

- The existing website calls the corrected classic `OrbitMath` mathematics. All 18 previously failing scientific regression assertions were corrected at M11.
- The new portable library is available at `math/index.mjs`. Its native modules include general impulses, NMC targeting, celestial geometry, and other new capabilities. These APIs are not all connected to the existing website controls.
- Tool directories, HTML, CSS, renderers, and controls are unchanged from the original archive. The only page-specific mathematical change is the approved inertial rendezvous correction.
- The practice library remains deliberately separate. The proposed mathematical subsystem-folder reorganization has not yet been carried out.

## Verification before accepting a release

Run from the repository root with Node.js 22:

```sh
node --test --test-concurrency=1 _tests/*.test.js
CONSTANTS=wgs84 node --test --test-concurrency=1 _tests/*.test.js
```

On PowerShell use `$env:CONSTANTS='wgs84'` before the second command. To verify the GitHub deployment itself, open each tool and both practice pages, switch both constant profiles, exercise Kepler and Cowell RK4/PD78, review the perturbed rendezvous and relative-motion paths, and inspect the browser developer console. Check `MATHEMATICS.md` on GitHub for matrix and inline math errors. Report exact tool URL, input, settings, and error text. Compare physical output against the existing test fixtures, not just the visual appearance.

Still open: full portable-engine production activation, hidden legacy integrator removal, continuous Cowell event detection, stricter multi-orbit accuracy, complete browser interaction verification, nine pending GMAT reference cases and external ephemeris comparisons, final LaTeX/PDF and exhaustive source annotation, and hosted GitHub math rendering. See [the current architecture](../ARCHITECTURE.md) and [M11 correction evidence](M11_LEGACY_CORRECTIONS.md). Do not label the preview a scientific release or use it as proof of mission-grade accuracy.

## Packaging changes

The upload package changes only the original root README and `.gitignore` (tracked in `deployment-changes.json`), adds `.nojekyll`, this deployment guide, and extends the integrity test to check the exact approved packaging hashes separately from the five existing mathematical corrections. The original integrity manifest remains immutable.

## Upload-package verification

The full Node.js 22 serial suite was rerun after packaging changes, with 701 passes, zero failures and zero TODOs in each constant environment. Execution logs are in `deployment-evidence/`. A static HTML audit resolved 151 local `href`/`src` references across 34 HTML files without a missing target or site-root absolute reference. This does not inspect every dynamically constructed URL, prove CDN reachability, or verify real browser rendering. A temporary fresh Git index confirmed the packaged files are not excluded by `.gitignore`. No remote repository was created, updated or deployed by this work.
