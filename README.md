# SANCTUM — Pray the Rosary

*An Interactive 3D Rosary and Digital Devotional Space.*

SANCTUM is an independent website for praying the Catholic Rosary. Follow the beads of an interactive Three.js model, view each mystery and its Scripture references, and resume your prayer from the last saved step.

## Features

- 59 individually addressable 3D beads with prayer step synchronization and a lower-cost fallback model
- Four sets of mysteries, Scripture references, and an optional silent reflection timer
- Focus mode, prayer progress, and a skippable completion ceremony
- Simplified Chinese, Traditional Chinese, and English
- Local session recovery and reduced motion controls

## Preview

| Interactive Rosary | Scriptural Rosary |
|---|---|
| ![The 3D rosary and prayer sidebar](docs/milestone-5/screenshots/page-desktop.png) | ![Meditation references and the active decade](docs/milestone-4/mysteries/joyful-3.png) |
| **Focus mode on mobile** | **Completion ceremony** |
| ![Mobile focus mode with the rosary above the prayer](docs/milestone-5/screenshots/focus-mobile.png) | ![The completion ceremony focuses on the crucifix](docs/milestone-5/screenshots/ceremony-crucifix.png) |

## Run locally

Use Node.js 24 and npm. Once a repository URL has been published, clone it with `git clone <repository-url> pray-the-rosary` and enter the `pray-the-rosary` directory. From an existing checkout:

```sh
npm ci
npm run dev
npm run test:data
npm run build
npm run audit:release
npm run preview
```

The Pages artifact is built in `dist/` for the `/pray-the-rosary/` path. The project uses React, TypeScript, Vite, Three.js, React Three Fiber, Drei, and CSS.

## Language, privacy, and content

Choose 简体中文, 繁體中文, or English from the header or settings. Progress and preferences are stored in browser LocalStorage. The app has no account, login, cloud database, cross-device sync, ads or analytics. External sources open only when a reader chooses to follow an attribution or Scripture link.

Prayer translations and Scripture text await source review and permission. The app displays the pending notice and makes references available while text is under review. This independent project does not represent the Holy See, a diocese, a parish, or any other Church authority.

## Licenses and release status

Original code and software documentation are covered by [MIT](LICENSE). Model files, Blender output, artwork, and screenshots are documented separately in [ASSET_LICENSES.md](ASSET_LICENSES.md); original project artwork is available under CC BY 4.0 with credit to YanLvLab. Fonts are system fallbacks and are not distributed. Dependencies and devotional sources are described in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and [CONTENT_SOURCES.md](CONTENT_SOURCES.md).

See the [Beta notes](docs/release-notes-v1.0.0-beta.1.md), [contribution guide](CONTRIBUTING.md), [changelog](CHANGELOG.md), and [release status](docs/milestone-6/README.md).
