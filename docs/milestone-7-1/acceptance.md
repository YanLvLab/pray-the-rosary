# Milestone 7.1 验收

- 本地预览 http://localhost:5184/pray-the-rosary/ 。
- Chrome 实测旋转、缩放、选珠跳步、下一步连续五次、上一步连续五次，以及七次快速连续操作。过渡期间始终最多一个退出纸页。普通祷文与奥迹可双向进入。
- 自动模式暂停后保持步骤，继续后触发向前翻页，正文滚动从顶部开始。手动接管停止推进。简繁切换和刷新恢复均未触发翻页。
- 减少动态效果只执行不带 transform 的淡化。普通模式的前进与后退各保留五个实际 Chromium 渲染帧及对应 transform、透明度和持续时间。
- 视口宽度 360、375、390、430、768、1024、1440 px 均通过正文与按钮位置检查，无横向溢出或书体高度变化。移动端使用 Chrome 视口仿真。真机触控与 Safari 待测。
- npm run test:data 共 38 项通过，npm run build 通过。
- 与 50c7bc9 比较，祷文、默想、步骤系统、会话逻辑、自动祈祷与模型资产均无源码差异。

## GLB SHA-256

| 文件 | 开发前 | 开发后 |
| --- | --- | --- |
| sanctum-atelier-final.glb | c96cf7ad4843b360710ce028a19ae3c2368aabee657105332a0f6bb45a654a7e | c96cf7ad4843b360710ce028a19ae3c2368aabee657105332a0f6bb45a654a7e |
| sanctum-corpus-refined.glb | 4e89caf258f1eb64a62dbcf2bbbc855a01b0205168b2b99a8c43bd52ee48b18a | 4e89caf258f1eb64a62dbcf2bbbc855a01b0205168b2b99a8c43bd52ee48b18a |

## 浏览器证据

- [桌面全景](screenshots/cathedral-desktop.png)
- [奥迹页](screenshots/cathedral-and-mystery.png)
- [移动端](screenshots/mobile-full.png)
- [向前翻页 210 ms](animation-recordings/next-210ms.png)
- [向后翻页 210 ms](animation-recordings/previous-210ms.png)
- [逐帧与响应式记录](animation-recordings/browser-results.json)

在 5184 端口启动生产预览后，使用 node scripts/qa-cathedral-page-turn.cjs docs/milestone-7-1 复跑。可用 SANCTUM_PLAYWRIGHT 和 SANCTUM_CHROME 指定已有的 Playwright Core 安装和 Chrome 路径。逐帧录制使用 Web Animations API 暂停真实页面动画并定位时间点，自动模式测试则用 Chrome 虚拟时钟加速原有定时器。
