# Milestone 7.2 验收

本地预览 http://localhost:5185/pray-the-rosary/ 。

- npm run test:data 41 项通过，涵盖 59 颗珠子映射、75/80 步流程、格里历复活节、主要庆日和时段边界。
- npm run build 通过，保留 Vite 的原有 3D 分块尺寸提示。
- Chrome 按上海本地时钟验证四种自动光照，用通用日历验证五种自动礼仪主题，验证手动覆盖、刷新保存、夜间烛光及减少动态效果。
- 当前工作基线为 7.1 的 357936c。祷文、奥迹、模型、自动祈祷状态机和默认节奏均保留。

## 修改文件

- 外观与日历：src/appearance/、src/styles/appearance.css、src/App.tsx、src/main.tsx、src/devotion/DevotionSettings.tsx。
- 场景：src/components/RosaryScene/ 下的 JewelryStudio.tsx、PrayerVisuals.tsx、RosaryScene.tsx。
- 翻页：src/components/PrayerPanel/ 下的 PrayerPageTransition.tsx、PrayerPanel.tsx，以及 src/styles/sanctuary.css。
- 数据与浏览器测试：tests/appearance.test.ts、package.json、scripts/qa-temporal-sanctuary.cjs、scripts/qa-sanctuary-appearance.cjs。

## Chrome 证据

- [时间与礼仪色实测记录](appearance-browser.json)
- [四种圣堂光线与五种礼仪主题](screenshots/)
- [翻页逐帧记录](animation-recordings/)

两个 GLB 的 SHA-256 前后相同。atelier-final 为 c96cf7ad4843b360710ce028a19ae3c2368aabee657105332a0f6bb45a654a7e，corpus-refined 为 4e89caf258f1eb64a62dbcf2bbbc855a01b0205168b2b99a8c43bd52ee48b18a。真机和 Safari 待人工验收。

最终 Chrome 回归通过。前进五次、后退五次、快速连续切换、自动暂停及继续后连续推进三步、手动接管、简繁切换、减少动态效果和念珠拖动缩放均有实测。360、375、390、430、768、1024 和 1440 px 下，祈祷书整体及底部按钮位置稳定，无横向溢出。浏览器错误为零。
