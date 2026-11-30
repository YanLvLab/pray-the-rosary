# 空间祈祷验收

验收数据与截图均来自本次生产预览。Chromium 158 实测从第 1 颗到第 59 颗再反向逐一核对。实际珠体包围盒的最大屏幕坐标绝对值为 0.628（画布边界 1），最大镜头距离误差约 2.7 × 10⁻¹⁵，旋转误差为 0。跟随示例中珠体包围盒从 2.545 回到 0.247，镜头距离保持 5.019。

浏览器通过 75/80 步完成、仪式三个阶段、拖动中提交步骤、滚轮和模拟双指缩放、实体珠子点击、快速推进、三档动效、三语切换、刷新恢复、奥迹切换、专注与重新开始。32 项数据测试、生产构建及发布检查均通过。

- [桌面首页](screenshots/spatial/desktop-home.png)
- [桌面完整念珠](screenshots/spatial/desktop-full.png)
- [桌面局部特写](screenshots/spatial/desktop-closeup.png)
- [祈祷侧栏](screenshots/spatial/prayer-sidebar.png)
- [跟随前](screenshots/spatial/tracking-before.png) · [跟随后](screenshots/spatial/tracking-after.png)
- [移动竖屏](screenshots/spatial/mobile-portrait.png) · [移动横屏](screenshots/spatial/mobile-landscape.png) · [移动专注模式](screenshots/spatial/mobile-focus.png)
- [75 步完成](screenshots/spatial/completed-75.png) · [80 步完成](screenshots/spatial/completed-80.png)

[浏览器结构化结果](screenshots/spatial-browser.json)记录视口、逐珠 ID、投影边界和相机距离误差。真机外观、硬件 GPU 性能与更长会话的内存走势留待设备验收。
