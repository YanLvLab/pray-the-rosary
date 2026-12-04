# SANCTUM 6.5

基线线上及主分支均为 `192880d`。从该分支建立独立工作树，带入念珠中心版与 Living Rosary 的本地提交。已存在的虚拟念珠、镜头跟随、逐珠余辉、双语持久化、两种序列、静默计时与完成仪式保留。原有详情页和出处数据继续使用。此前的阅读区在桌面独立滚动，在手机竖屏自然滚动。

| 位置 | 改动 |
|---|---|
| `src/components/RosaryScene` | 圣堂背景节点、照明微调、点击珠子时暂停自动模式 |
| `src/styles/cathedral.css` | 低对比度拱券、纸页外框、导航与操作样式 |
| `src/components/PrayerPanel/PrayerPanel.tsx` | 自动模式页脚、手动介入入口 |
| `src/devotion/useAutoPilgrim.ts`、`pilgrimTiming.ts` | 阅读时长、滚动、阶段停顿和下一步调度 |
| `src/App.tsx`、`src/main.tsx`、`src/devotion/DevotionSettings.tsx` | 视图可见性与样式入口 |
| `tests/motion.test.ts` | 阅读时长与减少动态效果测试 |

本地预览 [打开 SANCTUM](http://127.0.0.1:5182/pray-the-rosary/)。重启预览先运行 `npm ci` 和 `npm run build`，再运行 `npm run preview -- --host 127.0.0.1 --port 5182 --strictPort`。

[圣堂背景](cathedral-background.md) · [祈祷书](liquid-prayer-book.md) · [自动模式](auto-pilgrim-mode.md) · [动效](motion-and-transitions.md) · [响应式](responsive-audit.md) · [性能](performance-report.md) · [验收](acceptance.md)
