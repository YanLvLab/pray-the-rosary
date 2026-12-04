# 性能

圣堂 WebP 为 212,364 字节，生产目录中的文件与源文件哈希一致。背景由浏览器一次解码，无循环动画、实时滤镜或 3D 场景绘制。原异步 3D 包约 279 KB gzip，运行 GLB 约 2.92 MB。构建保留 Vite 原有的分块尺寸提示。

翻页使用短时 transform 与 opacity。任意时刻最多一个退出快照和当前正文。背景与纸页均未增加运行时依赖。浏览器使用 Chrome 与 SwiftShader，资源加载记录可参考 animation-recordings/browser-results.json，真机 GPU 性能待实测。
