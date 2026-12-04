# 验收

二十端简繁经文与默想、章号和条号、三语八种祷文、祈祷状态机、语言选择持久化及模型源文件与基线逐字节比较。正式界面仍只显示简与繁，英文内容继续保存在仓库。

| GLB | 开发前后 SHA-256 |
|---|---|
| `sanctum-atelier-final.glb` | `c96cf7ad4843b360710ce028a19ae3c2368aabee657105332a0f6bb45a654a7e` |
| `sanctum-corpus-refined.glb` | `4e89caf258f1eb64a62dbcf2bbbc855a01b0205168b2b99a8c43bd52ee48b18a` |

[完整念珠与圣堂](screenshots/complete-rosary.png) · [桌面祈祷书](screenshots/prayer-book.png) · [移动竖屏](screenshots/mobile.png) · [横屏](screenshots/landscape.png)

[翻页样本](screenshots/page-transition.png) · [自动运行](screenshots/auto-running.png) · [暂停与手动接管](screenshots/auto-paused.png) · [高亮及余辉](screenshots/bead-light.png) · [知识](screenshots/knowledge.png) · [专注](screenshots/focus.png)

38 项数据测试、生产构建和发布审查通过。Chrome 在加速时钟下逐步验证自动完成 75 与 80 步，另实测手动 80 步与完成仪式三个阶段。实际点珠、打开设置、点击下一步、滚轮和完成一端均按设定暂停。验证了继续、只滚动、繁体刷新恢复及降低动效。八种视口均完整显示 59 珠，网格最大投影绝对值约 0.896（画布边缘为 1），未发现横向溢出、页面异常或网络请求失败。

本轮仅在独立分支等待人工验收。

390 px 触屏模拟中验证了自动启动、触摸正文暂停和知识视图切换暂停。[手机自动模式](screenshots/mobile-auto.png)
