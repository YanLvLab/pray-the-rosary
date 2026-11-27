# Milestone 4 · 圣经玫瑰经、专注祈祷与完成仪式

## 内容与操作

在设置中选择普通玫瑰经或圣经玫瑰经。圣经模式把每端的阅读区置于当前祷文上方，显示三语奥迹名称、简短背景、章节出处、英文外部章节链接和本端已读状态。保留前一阶段已核对的章节范围。圣母蒙召升天及加冕按传统默想关联标注。经文记录支持各语言独立提交正文、版本、来源、授权和审核状态。当前未收录圣经译文，20 条默想提示是待人工审校的原创草稿。背景是项目编写的简短叙事说明。

选择关闭、30、60 或 120 秒可控制静默计时。计时随该端阅读区保留，切换奥迹会重新计时。启动、暂停、重置及计时结束均由阅读区域处理。

专注祈祷采用浏览器内沉浸布局，始终可通过工具栏退出。语言可即时切换，奥迹说明及进度显示可在设置中调整。网站字体使用设备本地字体栈。设置与祈祷会话分别保存。

仪式启动条件包括 completed 状态、当前序列每一步完成及 59 颗珠子完成。独立阶段按物理映射依次点亮珠子、缓慢聚焦十字苦像，然后显示结束页。跳过和再次观看仅控制仪式。页面恢复已完成会话时直接显示结束页。减少动效或关掉动画时直接显示结果。退出演出后恢复原镜头观察位置。

## 文件

- 新增 `src/devotion/` 的经文与计时模型、三语背景与待审草稿、独立体验状态、设置、阅读区、结束页、3D 演出组件及样式。
- 新增 `src/i18n/devotion.ts`、`tests/devotion.test.ts` 及本目录。
- 修改 `src/App.tsx`、`src/components/PrayerPanel/PrayerPanel.tsx`、`src/components/RosaryScene/RosaryScene.tsx`、`src/i18n/dictionaries/index.ts` 和 `package.json`。
- 受保护的 reducer、PrayerContext、PrayerVisuals、beadMapping、sequence、GLB、Blender 工程及脚本、精修文档前后逐文件哈希一致。GLB SHA-256 为 `C96CF7AD4843B360710CE028A19AE3C2368AABEE657105332A0F6BB45A654A7E`。

## 验收与截图

- `npm run test:data` 25 项通过，含全部 19 项既有测试及 6 项新增测试。
- `npm run build` 成功。Vite 继续报告 WebGL 客户端主包超过体积建议。
- [20 端章节区实拍](mysteries/) · [桌面专注](focus-desktop.png) · [移动专注](focus-mobile.png)
- [依次点亮](ceremony-beads.png) → [镜头聚焦苦像](ceremony-crucifix.png) → [结束页](ceremony-finished.png)
- [Milestone 4 浏览器实测](results.json) · [既有 3D 行为回归](regression.json)

## 已知限制与实体设备验收

祷文正文、圣经译文和默想提示仍需按语言落实人工审核和再分发权。章节外链在新标签打开 USCCB 英文页面。专注模式为网页内布局，适用于浏览器禁用 Fullscreen API 的环境。网站内减少动效设置作用于完成仪式，原有逐珠呼吸效果仍由系统的减少动效偏好控制。

实测使用 Chrome 的视口、触屏和屏幕尺寸模拟。Android 和 iPhone 实机请分别确认竖屏及横屏时念珠和按钮可见，单指旋转与双指缩放不触发错误跳转，点珠能定位，系统减少动态效果会跳过自动仪式，切换应用或重新打开后进度仍可恢复。长时间使用时检查真实 GPU 流畅度和发热。低性能设备可走现有轻量模型路径。
