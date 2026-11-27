# 发布清单

- [x] 静态构建成功，Vite `base: './'`，动态分包、favicon 和 GLB 请求可从本地 `/sanctum/` 子路径加载。
- [x] 单页入口使用锚点，验证直接访问和当前位置刷新。LocalStorage 按站点 origin 保存。
- [x] 模拟 GLB 404、低内存及禁用 WebGL。祈祷界面保持可用。
- [x] 首屏 title、description、Open Graph 类型、站名及标题、摘要和本地 favicon。运行时按所选界面语言设置 `html lang`。
- [x] 核对项目目录与所在 Git 仓库。当前 Git 根在上级，未配置 remote，项目目录未发现 GitHub Actions 工作流。
- [ ] 发布前为 SANCTUM 确认可独立发布的仓库和 Pages URL，避免把上级工作区的无关文件纳入。验证静态输出发布目录为 `dist/`。
- [ ] 由项目所有者确认代码、原创模型与文档各自的开源许可，再提交 LICENSE；祷文和圣经正文另核对再分发权。
- [ ] 完成 [Android 与 Apple 设备验收](device-compatibility.md)，再配置 Pages 工作流或选择获授权的部署方式。
- [ ] 发布后确认 canonical/OG URL、直接访问及一个确实存在的社交分享图。

本次验证针对 GitHub Pages 的目录结构与运行方式，未配置远端、推送或部署。参考 [Vite 静态部署文档](https://vite.dev/guide/static-deploy.html#github-pages)。
