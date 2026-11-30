# Beta 2 · 简体中文优先

功能分支 `feature/chinese-first-refinement`，供人工验收。

| 文件 | 改动 |
|---|---|
| `src/i18n/preference.ts`、`src/prayer/PrayerContext.tsx`、`src/hooks/useLocale.ts` | 统一语言偏好解析。默认简体中文，恢复已有祈祷会话时分别应用界面语言。 |
| `Home.tsx`、`src/i18n/home.ts`、`src/App.tsx` | 首页开始或继续入口、认识玫瑰经、一次性操作提示、版权页脚。 |
| `src/styles/home.css`、`index.html` | 安全区域、移动画布和滚动留边、中文页面及分享摘要。 |
| `README.md`、`README.en.md`、`README.zh-Hant.md` | 简体主文档与英繁版本互链。 |
| `package.json`、`package-lock.json`、`tests/home.test.ts` | Beta 2 版本同步和 3 项新增测试。 |
| `docs/release-notes-v1.0.0-beta.2.md` 和本目录 | 发布说明本地稿和验收记录。 |

原版[首页](before-desktop.png)与新版[首页](after-desktop.png)。另有[移动端](mobile-390.png)和[横屏专注](mobile-landscape.png)。

祷文、奥迹数据、75／80 步序列、祈祷 reducer 与 3D 资产逐文件校验。已保留当前珠呼吸、完成珠常亮和画布内的视角复位入口。此前本地里程碑 6 验收记录随工作区保留。
