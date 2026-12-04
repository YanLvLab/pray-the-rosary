# Milestone 7 开发前审计

远端 main 为 192880dd。公开站点的独立部署版本未能通过网页工具读取。指定分支从远端 main 创建，接续四个仍在本地的已验收提交。原 sanctum 工作区有三项文档改动，保留原位。

场景使用现有 OrbitControls、需求渲染、压缩 GLB 和旧模型降级。JewelryStudio 提供 PMREM 反射卡和一次性接触阴影。当前背景为 CSS 椭圆拱轮廓。

PrayerPanel 的标题位于滚动容器内，动作在容器外。移动竖屏正文在部分尺寸使用整页滚动。自动模式通过现有 PrayerSession 逐步派发 next，正文滚动可禁用，也有只滚动选项。原翻页使用 315 ms CSS 动画。专注模式和减少动态效果已有独立设置。

源码与锁文件未接入 Glisse。参考其局部控件用法，保留原生控件和 CSS，避免额外渲染成本。https://github.com/0kzh/glisse

开发前 SHA-256

- sanctum-atelier-final.glb c96cf7ad4843b360710ce028a19ae3c2368aabee657105332a0f6bb45a654a7e
- sanctum-corpus-refined.glb 4e89caf258f1eb64a62dbcf2bbbc855a01b0205168b2b99a8c43bd52ee48b18a

## 交付

本地预览 http://localhost:5183/pray-the-rosary/ 。公开站点响应 200，仍使用上一版构建，本分支待人工验收。

- [验收记录](acceptance.md)
- [Chrome 实测数据](browser-results.json)
- [桌面全景](screenshots/complete-rosary.png)
- [圣母圣牌](screenshots/medal.png) · [十字苦像](screenshots/crucifix.png)
- [奥迹经文与默想](screenshots/prayer-book.png) · [正文滚动](screenshots/reading-scrolled.png)
- [翻页](screenshots/page-transition.png)
- [自动运行](screenshots/auto-running.png) · [暂停](screenshots/auto-paused.png)
- [专注模式](screenshots/focus.png)
- [移动端完整页面](screenshots/mobile.png) · [移动端滚动](screenshots/mobile-reading.png)
