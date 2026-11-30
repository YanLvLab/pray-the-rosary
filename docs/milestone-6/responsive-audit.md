# 响应式验收

大于 850 px 使用双栏。较窄屏幕在 3D 画布下显示阅读面板，画布约占动态视口高度的 42%，并设定最小与最大高度。阅读内容有独立滚动区域，底部按钮与正文分开，底部和两侧考虑系统安全区域。850 px 以下的矮横屏可恢复双栏，左右独立保留操作空间。

通过宽度 360、375、390、430、768、1024、1280、1440 px 和 844 × 390 横屏检查。完整视图覆盖全部活动模型网格，最大投影边界约 0.896，画布边界为 1。所测尺寸无横向溢出，按钮与阅读滚动区分离。360 px 触屏视口另测三语、专注模式与刷新恢复，详见 [移动补测记录](screenshots/spatial-mobile-extra.json)。

本轮浏览器记录见 [结构化验收数据](screenshots/spatial-browser.json)。触屏检查采用 Chromium 的触点事件模拟。真实 Android 和 iOS 设备、系统刘海及浏览器地址栏伸缩尚待实机验收。

[移动竖屏](screenshots/spatial/mobile-portrait.png) · [移动横屏](screenshots/spatial/mobile-landscape.png)
