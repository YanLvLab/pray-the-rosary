# 性能

圣堂背景为静态 SVG 与渐变，无连续动画或实时模糊。原需求渲染、设备像素比上限、一次性接触阴影与压缩模型继续使用。

构建中的运行 GLB 约 2.92 MB。主脚本约 335 KB，3D 异步脚本约 1.01 MB（gzip 约 279 KB），保留 Vite 大分块提示。Chrome 本地资源数据见 browser-results.json。测试使用 SwiftShader，不能代表真机 GPU 帧率。
