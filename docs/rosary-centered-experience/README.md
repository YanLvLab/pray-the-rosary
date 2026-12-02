# 以念珠为中心的体验

基线 `192880ddf7655ac52ae70548ddbe9022ec01a64b` 同时为开发时的 GitHub 主分支和 [Pages 生产部署](https://github.com/YanLvLab/pray-the-rosary/actions/runs/46623556456)。旧工作区仍有未提交的发布文档，本轮从基线建立独立工作树。

## 开发前审计

- 首页以独立 Hero 开场。1440 × 900 的生产页面实测 Hero 高约 322 px，祈祷工作区从约 386 px 开始。
- 念珠采用 40° 透视镜头，完整视角以既有尺寸与宽高比函数计算。智能跟随已具备安全区、手动优先和缩减动效，沿用原实现。
- 祈祷面板在初始状态同时列出步骤数、前后导航和重启。经文、默想、出处已有对外生效的数据层。
- 正式界面为简繁双中文，历史英文偏好回退简体。祷文目录按语言保存。简体奥迹使用 `rosarySimplified.json`，繁体使用 `rosaryHongKong.json`。

## 变更清单

- `src/App.tsx`、`src/components/Home/Home.tsx` 与 `RosaryKnowledge.tsx` 调整首页、专注入口及知识区域。
- `src/components/PrayerPanel/PrayerPanel.tsx`、`src/devotion/DevotionSettings.tsx` 整理祈祷按钮及重启。
- `src/devotion/MysteryReading.tsx`、`src/types/content.ts` 区分经文、教理默想与未来延伸默想。
- `src/main.tsx`、`src/styles/editorial.css` 提供编辑排版和响应式画布。
- 本目录收录审计、截图和浏览器结果。[维基百科独立署名记录](../content-licenses/wikipedia-attribution.md)

## 本地预览

在工作树运行 `npm ci`、`npm run build`，再执行 `npm run preview -- --host 127.0.0.1 --port 5173`。访问 http://127.0.0.1:5173/pray-the-rosary/。

[设计系统](design-system.md) · [内容完整性](content-source-audit.md) · [响应式](responsive-audit.md) · [性能](performance-report.md) · [验收与截图](acceptance.md)
