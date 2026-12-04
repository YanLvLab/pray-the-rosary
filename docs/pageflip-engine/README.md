# StPageFlip 翻页实验

## 初次实验结论

保留实验室，正式祈祷书未切换。StPageFlip 的 HTML Soft Page 能计算折角和移动阴影，浏览器采样显示活动纸页使用单个 clip-path 多边形与平面旋转。折线两侧的纸面没有连续曲率。书页在单页模式有明显折面感，因此未达到本轮真实柔性卷纸验收要求。

## 依赖与许可

使用唯一候选 page-flip 2.0.7，MIT，零运行时依赖。发布包含 TypeScript 源码，入口为编译后的 JS，未提供可直接消费的类型声明；实验使用窄类型声明接入 HTML API。react-pageflip 2.0.3 也是 MIT，提供 React 封装，但没有可供确认 React 19 的 peer 版本范围。实验用 React 19.2 和引擎直接接合，不安装包装器，不依赖包装器的挂载行为。

- [StPageFlip](https://github.com/Nodlik/StPageFlip)
- [react-pageflip](https://github.com/Nodlik/react-pageflip)
- [HTMLPage 渲染器](https://github.com/Nodlik/StPageFlip/blob/master/src/Page/HTMLPage.ts)

## 实验设计

同一个单页实验室可切换 A（现有 CSS）或 B（StPageFlip）。八个试阅位置含短祷文、宗徒信经及长篇奥迹。正文始终是可聚焦、可滚动的真实 HTML。引擎只处理标记为软页的临时副本，使用 flipNext / flipPrev，原版页眉和按钮独立。快速点击以实际会话步骤为准，必要时隐藏尚在执行的过渡。两个模式均使用现有 PrayerSession 和自动祈祷。实验用独立的 5187 端口隔离浏览器存储。

普通生产构建关闭实验入口，验证输出中无实验室或 StPageFlip 分块。原祈祷面板、数据、GLB、Blender、礼仪色及状态机源文件无改动。项目原依赖链中 cross-spawn@7.0.6 被 npm audit 报告，锁文件 diff 确认它已有且未因本实验变化。

## 本地复现

在 PowerShell 设置环境变量并构建实验产物。打开新的实验会话可从起始祷文重试。

    $env:VITE_PAGEFLIP_LAB='1'
    npm run build -- --configLoader runner --outDir dist-lab
    npm run preview -- --configLoader runner --outDir dist-lab --port 5187

- [A · CSS 录屏](css-comparison.webm)
- [B · StPageFlip 录屏](soft-comparison.webm)
- [A 长篇截图](css-long-reading.png)
- [B 长篇截图](soft-long-reading.png)
- [浏览器证据](browser-results.json)

## 下一阶段评估

建议先做独立 Three.js 网格原型。以规则网格表示单页，顶点着色器按页角和卷曲轴计算连续空间曲线。纸正反面与透明文字快照使用独立采样，法线随弯曲更新以形成柔和光泽与扫过的影子。正文仍是独立 HTML 滚动区，GPU 只在翻页时绘制临时纸面。先验证移动端帧率、长文可读性、前后方向和减少动态效果，再决定接入正式祈祷书。本轮未安装其他引擎或修改现有翻页实现。

## 验收记录

Chrome 的 A/B 都通过按钮前后翻、连续点击、长文独立滚动、自动滚动和自动推进、简繁切换及减少动态效果。B 在 390 px 触屏仿真用真实触控事件验证按钮与正文滑动。两段 WebM 为连续真实浏览器录屏。

数据测试 42 项通过，普通生产构建、实验构建和发布扫描通过。真机触屏和 Safari 未测试。

## GitHub Pages

部署任务显式打开实验入口。公开实验地址为 /pray-the-rosary/?pageflip-lab=soft，默认首页仍使用正式祈祷书。实验通过独立存储命名空间保护正式祈祷进度、语言、专注设置与完成记录。实验代码按需加载。

## 正式祈祷书接入

经站点所有者确认，正式正文区域改用同一 StPageFlip Soft Page 组件。旧 CSS 方式保留在 A/B 实验室供比较。相同正文继续跳过翻页，减少动态效果使用短淡化。按钮、步骤状态、正文滚动和自动祈祷继续由原有应用控制。
