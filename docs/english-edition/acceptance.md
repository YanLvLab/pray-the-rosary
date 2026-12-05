# 验收

英文 Scripture 区域内置用户提供的二十端 Douay–Rheims 1899 正文。Catechism 区域现含用户提供的教理短引及独立标注的 SANCTUM 默想。光明五端英文依该资料采用 §1340，简体原有 §1341 保留。两个区域均不显示外链。祷文使用传统英文；中文正文、步骤及珠子映射保留。仅在 feature/english-edition 工作树验收。

本地预览 http://localhost:5188/pray-the-rosary/ 。

- 数据测试 43 项通过。Windows 上以 npm run build -- --configLoader runner 完成生产构建。
- Chrome 验证首次默认简体、三语切换、英语刷新恢复、祈祷步骤保留、NABRE 章节链接，以及 360、375、390、430、768、1024、1440 px 无整页横向溢出。
- [桌面截图](screenshots/english-1440.png) · [手机截图](screenshots/english-390.png)
- 新增和修改内容集中在英文祷词、四组奥迹英文标题、英文引用数据、语言偏好和界面入口、英文外观设置、祈祷面板、奥迹阅读区、自动阅读计时、测试以及本目录。此工作树另带入线上已部署的念珠缓存和竖屏样式文件作为基线。
- 英文版完整篇章的站内阅读、真机 Safari 及全轮英文自动祈祷仍未验收。
