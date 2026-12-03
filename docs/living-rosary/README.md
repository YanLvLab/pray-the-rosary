# The Living Rosary

开发分支 `feature/living-rosary-prayer-book` 从 `192880d` 建立。开发前确认该提交也是 GitHub Pages 最新成功部署。此前尚未上线的念珠中心版（原提交 `935f25a`）作为独立提交带入，保留原工作树。

基线已具备完整视角、基于投影的跟随、59 珠状态、双中文、两种祈祷序列及进度恢复。已上线的旧版尚未带入念珠中心版。念珠中心版已有独立文本滚动区和下方知识内容。此轮在这些基础上完成逐珠渐变、整端反馈、祈祷书页眉及独立知识视图。

- `src/App.tsx`：祈祷和知识视图的导航与专注模式。
- `src/components/PrayerPanel/PrayerPanel.tsx`、`src/styles/living.css`：页眉、正文滚动和页间过渡。
- `src/components/RosaryScene/PrayerVisuals.tsx`、`lightPath.ts`、`RosaryCameraController.tsx`：视觉状态及轻量镜头策略。
- `src/devotion/CeremonyScene.tsx`、`tests/motion.test.ts`：完成仪式兼容与边界校验。

本地生产预览：[SANCTUM](http://127.0.0.1:5181/pray-the-rosary/)。复现时执行 `npm ci`、`npm run build`、`npm run preview -- --host 127.0.0.1 --port 5181 --strictPort`。

[设计](design-notes.md) · [祈祷书](prayer-book-layout.md) · [光效](light-path-behavior.md) · [响应式](responsive-audit.md) · [验收与截图](acceptance.md)
