# SANCTUM 念珠精修验收 · Milestone 1.5

网页资产为 [sanctum-atelier-final.glb](../../public/models/sanctum-atelier-final.glb)。可在 Blender 5.2 中直接打开[同版制作工程](../../assets/blender/sanctum-atelier-final.blend)。两者由同一次几何构建生成。项目使用原创曲面、网格、字形笔画、顶点色和本地生成的反射环境。

## 实际画面

![苦像与圣牌的前后近景](comparison.png)

| 视图 | 原模型 | 精修后 |
|---|---|---|
| 桌面整串 | [原始场景](before-desktop.png) | [精修场景](after-desktop.png) · [完整页面](page-desktop.png) |
| 移动布局 | [原始场景](before-mobile.png) | [精修场景](after-mobile.png) · [完整页面](page-mobile.png) |
| 十字苦像 | [原造型](before-crucifix.png) | [苦像](after-crucifix.png) · [面部与肩部](after-corpus-face.png) |
| 中央圣牌 | [原造型](before-medal.png) | [圣母浮雕](after-medal.png) · [背面徽记](after-medal-reverse.png) |
| 宝石与连接 | 见整串图 | [宝石、包边与链环](after-garnet.png) |

整串图为网站默认镜头。近景在同一 Three.js 场景中使用固定的验收相机，圣牌按各自尺寸取景。对照表将浏览器截图并排排版。

## 结构和制作

| 部件 | 运行时网格数 | 可编辑细节 |
|---|---:|---|
| 珠子 | 59 | 6 颗大珠、53 颗小珠。对象名与原 Mesh ID 一致，每颗有独立变换和 beadId。宝石共用基础切面几何，沿实际链路设置钻孔轴。 |
| 珠帽、滚边与链环 | 3 | 118 个金属珠帽，滚边和焊接套管沿珠轴放置。79 个交错的闭合椭圆链环集中绘制，在 Blender 编辑模式中可按相连网格选取单环。 |
| 中央圣牌 | 21 | 椭圆压铸底、多层包边、圣母的面部与合掌、头巾与衣袍、背面圣母字母徽及上下吊耳。 |
| 十字苦像 | 16 | 深色胡桃木纹、古金饰边、INRI 金属铭牌、旧银人体、荆棘冠、指趾、钉帽、交叠双脚与斜向腰布。肩臂与胸背共享连续曲面。 |

合计 **99 个网格、15 种材质**。圣牌略偏向主环两个端点之间，吊耳接住两支链条，下环接开始短链。材质数值、对象全名、所属部件、珠子 ID 和单项三角面数见[对象与材质清单](inventory.json)。

石榴石使用非金属 PBR、细微顶点色差和抛光表层。胡桃木、旧银与古金用不同粗糙度，金属凹处的接触阴影在制作时计算。网页通过暖侧光、冷补光、轮廓光和四块反射板塑形，接触投影仅在场景初始化时计算。所有资源随站点分发。

## 生产构建验收

2026-11-26 使用本机 Chrome 和 SwiftShader，从本地 HTTP 服务的 `/sanctum/` 子路径打开实际生产构建。桌面视口为 1440 × 1000，移动触屏模拟为 390 × 844。两次载入均核对了真实场景网格的名称、类型及世界坐标。59 颗全部匹配，最大珠心坐标差为 **0**。

| 指标 | 精修前 | 精修后 |
|---|---:|---:|
| 整串默认视角绘制调用 | 345 | 100 |
| 主画面提交的三角形 | 60,592 | 255,410（资产本身 255,408） |
| 网页 GLB 文件大小 | 原程序化几何 | 2,781,688 字节 |
| 制作交换文件大小 | — | 7,152,472 字节，网页使用 Meshopt 压缩 |

桌面通过拖动、滚轮缩放和复位；触屏模拟通过单指旋转、双指缩放和复位。两种视口均通过三语切换，检查期间控制台错误和外部请求为 0。静止 1 秒额外渲染 0 帧。缺失 GLB 时显示原程序化模型；模拟可用设备内存提示为 2 GB 时，原模型直接显示，GLB 请求数为 0。也可在页面 URL 后附加 `?model=classic` 检查原模型。

本机软件渲染的拖动采样帧间隔中位数为桌面 300.1 ms、移动模拟 274.7 ms，首次提交精修画面分别约 3.20 s 和 1.55 s。采样包含浏览器自动化调度时间。这次验证覆盖功能及软件渲染表现，实体手机 GPU 的帧率仍待实机测量。[原始性能报告](benchmark.json)

`npm run build` 成功，Vite 提示主 JavaScript 分包超过 500 kB。`npm run test:data` 的 9 项既有测试全部通过。

## 重建与人工雕刻

从项目根目录使用 Node 24、锁文件依赖与 Blender 5.2 运行以下 PowerShell 命令。输出基名应选择新名称，脚本会保留已有出版资产。

```powershell
npm ci
node assets/blender/scripts/build_asset.mjs assets/blender/exports/study-02
& 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe' -b --factory-startup --python-exit-code 1 --python assets/blender/scripts/build_rosary.py -- assets/blender/exports/study-02-editable.glb assets/blender/exports/study-02.blend
```

第一条建模命令同时导出网页 GLB、供 Blender 导入的全精度 GLB 和对象清单。第二条建立带正交相机、柔光灯及部件集合的工程，应用缩放，核对珠名、变换、法线、UV 和材质。打开交付的工程即可直接编辑。

**人工雕刻交接**：当前人物由参数曲面和建模脚本塑形。近看时，苦像的鼻翼到嘴角仍较概括，左右胸肌与腹部起伏较规则。手修宜先在苦像集合复制头部和躯干，隔离检查侧面，以小半径修顺眼睑、唇线和肋缘，再调整发束与腰布褶边的厚薄。圣牌可继续细修合掌指节与头巾边缘。保留吊耳、钉点、苦像背板和珠心作为配合基准；完成后以新文件名导出并复核珠子坐标。
