# 验收

36 项数据测试、生产构建及发布审查通过。新增测试检查两种祈祷序列的端尾边界，以及渐变和端尾反馈回归静态余辉。二十端简繁数据、思高版缓存和三语八类祷文目录相对于基线逐字节一致。模型、建模脚本和许可文件无差异。

| GLB | 修改前后 SHA-256 |
|---|---|
| atelier-final | `c96cf7ad4843b360710ce028a19ae3c2368aabee657105332a0f6bb45a654a7e` |
| corpus-refined | `4e89caf258f1eb64a62dbcf2bbbc855a01b0205168b2b99a8c43bd52ee48b18a` |

[桌面](screenshots/desktop.png) · [手机竖屏](screenshots/mobile.png) · [横屏](screenshots/landscape.png) · [逐珠光效](screenshots/light-path.png) · [数字祈祷书](screenshots/prayer-book.png) · [知识](screenshots/knowledge.png) · [专注](screenshots/focus.png) · [完成仪式](screenshots/completion.png)

亮度状态与滚动区在 Chrome 158 实测。端尾余辉由 0.115 升至样本 0.158 后回到 0.115。完成仪式三个阶段、75/80 步完成、视图切换计时及双语刷新恢复通过。八种视口的实际网格最大绝对 NDC 约 0.896。未观察到浏览器异常或网络失败。独立复验程序化降级模型的点击珠子、上一步、完整视角、主动聚焦、鼠标旋转和缩放。移动端触点由 Chrome 模拟，硬件测试仍待完成。

最终生产构建入口 330.69 kB（gzip 106.61 kB），3D 分包 1,006.79 kB（gzip 278.60 kB），GLB 2,923.73 kB。与念珠中心版相比，主包和 3D 分包分别增加约 0.62 kB、1.15 kB。既有 Vite 大分包提示仍在。npm 安装审计提示既有间接依赖 cross-spawn 7.0.6 的 Windows 进程调用公告，本轮没有改动依赖。

仅在独立本地分支，等待验收。
