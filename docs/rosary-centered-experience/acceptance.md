# 验收与截图

`npm run test:data` 34 项通过，生产构建及 `npm run audit:release` 通过。浏览器验证了首屏完整视角、75/80 两种序列完成、鼠标及触屏旋转和缩放、完整视角、点击实体珠子、主动聚焦与刷新恢复。简繁各 20 端的经文、默想及出处逐段与基线数据比较。验证了日文系统语言默认简体，以及英文旧偏好迁移时保留会话和步骤。技术验收记录与坐标校验见 [内容与资产](content-source-audit.md) 和 [响应式验收](responsive-audit.md)。

- [改版前](screenshots/before-desktop.png) · [改版后 1440 × 900](screenshots/after-desktop.png) · [1366 × 768 实拍](screenshots/after-1366.png)
- [移动竖屏](screenshots/after-mobile.png) · [移动横屏](screenshots/after-landscape.png)
- [奥迹阅读](screenshots/after-reading.png) · [专注模式](screenshots/after-focus.png)

主动缩放后，以完整视角模式将测试珠置于画布外，再打开智能跟随，目标的纵向 NDC 从 3.126 回到 0.180。前后镜头距离均为 3.883454。点击上一步后相邻珠仍在画布里。[知识区截图](screenshots/knowledge.png)

等待人工验收。未更新线上部署。
