# 圣堂建筑精修

基线为本地 Milestone 7 提交 50c7bc9。原截图中的建筑由 sanctuary.svg 绘制，呈现为规则拱券、彩窗和柱体。7.1 使用 OpenAI ImageGen 专为 SANCTUM 生成的虚构哥特式小圣堂。素材为原创生成图像，未采集任何真实教堂照片或第三方素材。

静态 WebP 置于 public/images/cathedral/gothic-oratory.webp，Vite 白名单将它排入 GitHub Pages 构建。镜头沿中轴望向远处祭台，连续石拱、雕花柱头、分格彩窗和烛光构成纵深。两层静态渐变统一酒红阴影并压暗边缘，背景与原 3D 轮廓光组合。专注模式降低背景不透明度。背景处于 Canvas 下方且不接受指针事件，知识页仍使用独立背景。
