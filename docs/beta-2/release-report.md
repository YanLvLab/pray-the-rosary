# Beta 2 本地验收报告

- npm run test:data：30 项通过（新增 3 项）。
- npm run build：通过，保留原有 3D 分包大小提示。
- npm run audit:release：通过。
- GLB 开发前后 SHA-256 均为 `C96CF7AD4843B360710CE028A19AE3C2368AABEE657105332A0F6BB45A654A7E`。全部 59 个对象 ID 与坐标通过数据回归。
- 页脚与三语 README 采用原创源代码 MIT、原创模型和艺术 CC BY 4.0 的现有条款，署名 YanLvLab。LICENSE、ASSET_LICENSES.md、THIRD_PARTY_NOTICES.md 和内容权利边界沿用现有文件。
- [Chrome 原始记录](browser.json)。默认语言、刷新恢复、开始和继续、介绍锚点、提示关闭及版权链接通过检查。
- 功能分支本地验收稿。未推送或发布。
桌面鼠标旋转和滚轮缩放、视角复位、低内存和 GLB 404 降级均通过。见 [场景回归](scene.json)。

## 后续苦像精修

原始 GLB 保留。当前构建使用新的 sanctum-corpus-refined.glb，仅替换肩部至手腕与胸腹共用的网格流。参考截图：[原胸腹](corpus/before-torso.png)、[精修胸腹](corpus/after-torso.png)、[完整苦像](corpus/after-body.png)。浏览器成功渲染两版，30 项测试、生产构建和发布扫描通过。原 Blender 工程保留，建模源脚本已更新。新 GLB SHA-256 为 c6c903cbe9ef751883ed0aebae4d94be9435c82f6d04df55f7da3c9e920d8535。

第二轮将胸肌下缘、胸骨中线、肋弓和腹斜肌的几何起伏加深。旧银材质及拍摄灯光保持一致。当前候选 GLB SHA-256 为 4e89caf258f1eb64a62dbcf2bbbc855a01b0205168b2b99a8c43bd52ee48b18a。[近景](corpus/after-torso-v2.png) · [全身](corpus/after-body-v2.png)。
