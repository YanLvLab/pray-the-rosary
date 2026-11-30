# Milestone 6 · Public beta preparation

Prepared version `1.0.0-beta.1` locally. The owner delegated the licensing choice. Original artwork is CC BY 4.0, credited to YanLvLab.

| Area | Contents |
|---|---|
| `src/` | React UI, multilingual data, prayer session and Three.js viewer |
| `public/` | Favicon, Pages marker and refined production model. An ignored previous model is retained locally. |
| `assets/blender/` | Original editable model and modeling/verification scripts |
| `scripts/`, `tests/` | Release audit, reproducible data tools and behavioral regressions |
| `.github/workflows/` | CI for main and pull requests, and gated Pages deployment |
| `docs/` | Milestone verification, browser screenshots, content references and beta notes |
| Root policy files | MIT code license, asset pending notice, third-party and devotional attributions, contribution guide and changelog |

See [license review](license-audit.md), [deployment report](deployment-report.md), and [release checklist](release-checklist.md). The unresolved checks are real-device Safari and Chrome, sustained GPU and heap behavior, screen-reader testing, and final devotional editorial permission. The next beta can prioritize those checks and reviewed content.


## 空间祈祷与视觉精修

本轮位于 `feature/spatial-prayer-visual-refinement`。这是本地验收版本。

- [相机跟随](camera-tracking.md)
- [视觉规范](design-system.md)
- [响应式测试](responsive-audit.md)
- [性能报告](performance-report.md)
- [验收与截图](acceptance.md)

生产预览通过 `npm ci`、`npm run build` 后执行 `npm run preview -- --host 127.0.0.1 --port 4178`，访问 `http://127.0.0.1:4178/pray-the-rosary/`。

变更集中在 `src/components/RosaryScene/` 的控制器、投影函数和图标，`src/components/PrayerPanel/` 的内容布局，`src/styles/` 的空间样式，`src/devotion/` 的设置入口，以及 `src/App.tsx`、`src/main.tsx`、`src/i18n/camera.ts`、依赖锁文件和 `tests/cameraTracking.test.ts`。
