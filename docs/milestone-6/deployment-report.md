# Deployment report

| Item | Status |
|---|---|
| Git repository | Local SANCTUM work prepared independently of the parent workspace |
| GitHub repository URL | Pending. API authenticated as YanLvLab at preflight. Target: YanLvLab/pray-the-rosary. The earlier preflight was for the old proposed name. |
| Pages URL | Pending. Expected path: /pray-the-rosary/. Confirm the actual URL from deployment output. |
| Commit / tag | Held until release prerequisites are met. The tag follows successful online verification. |
| GitHub Release | Pending. Local prerelease notes prepared. |
| GitHub Actions | Workflow files prepared locally. No production run has occurred. |
| Online browser QA | Pending a real deployed URL. |

CI tests and builds on main and pull requests. Pages uses the official configure, artifact upload and deploy actions, limited to main and gated on the explicit repository configuration. See the [GitHub Pages workflow reference](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Local release verification

The standalone Git root is the SANCTUM directory and the unborn branch is main. The parent repository was not initialized or changed by this milestone.

- npm run test:data: 27 passed.
- npm run build: passed. The deferred Three.js chunk still produces the existing size advisory.
- npm run audit:release: passed. The final GLB SHA-256 equals the Milestone 5 hash. The earlier GLB is kept local and excluded from the production artifact.
- Chrome on local HTTP at /sanctum/: desktop and touch simulation loaded the exact production GLB, found all 59 named beads with zero coordinate difference, and passed rotation, zoom, reset, three languages, low-memory fallback and simulated model 404 fallback. See [local browser evidence](browser-local.json).
- GitHub Actions, public Pages, and the GitHub prerelease remain pending. The local run is not a public deployment.

## Public release — 2026-11-27

- Repository: https://github.com/YanLvLab/pray-the-rosary
- Website: https://yanlvlab.github.io/pray-the-rosary/
- Deployed commit: bc3d77d
- Successful Pages workflow: https://github.com/YanLvLab/pray-the-rosary/actions/runs/45959161290
- Tag / prerelease: https://github.com/YanLvLab/pray-the-rosary/releases/tag/v1.0.0-beta.1
- Live HTML, CSS, JavaScript, favicon and GLB verified via HTTPS. Live model bytes match the original SHA-256.
- Online Chrome desktop and touch simulation verified all 59 bead IDs, zero coordinate drift, rotation, zoom, reset, three locales and both low-memory and asset-404 fallbacks. Details: [production evidence](browser-production.json).
- Physical devices are still pending. The 75- and 80-step sequences were tested in CI; the release browser checks focused on rendering and interaction.
