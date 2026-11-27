# SANCTUM Milestone 5 交付

## 开发前问题与处理

| 问题 | 处理 |
|---|---|
| 站内动效设置只控制仪式，逐珠呼吸读系统偏好 | 统一为跟随系统、减少动态效果和正常动画，偏好实时同步到材质呼吸、OrbitControls 阻尼、仪式与 CSS。迁移旧设置。 |
| 约 1.28 MB JavaScript 全部处于入口 | 3D 场景独立延迟导入，祈祷面板先可用。分包加载期间使用三语状态提示。 |
| 当前步骤变化时会重写已完成珠子的发光值 | 保持缓存和既有四种状态，仅在状态变化时设置材质属性。 |
| 复位、语言和移动控件触控面积不足，繁体无障碍标签混入简体 | 提高触控尺寸，整理配色、边距和字体，修订繁体标签。增加键盘跳过链接。 |
| 无 Git remote 与发布工作流 | 用真实生产输出模拟 Pages 子路径，发布留待确认仓库与许可。 |

## 文件

- 新增 `src/devotion/motion.ts`、`src/i18n/polish.ts`、`src/styles/polish.css`、`src/components/RosaryScene/ScenePlaceholder.tsx`、`tests/motion.test.ts`、本目录含浏览器实拍。
- 修改 `App.tsx`、`index.html`、`README.md`、`package.json`、`src/i18n/dictionaries/index.ts`、`src/devotion/DevotionContext.tsx`、`src/devotion/DevotionSettings.tsx`、`src/components/RosaryScene/RosaryScene.tsx` 和 `src/components/RosaryScene/PrayerVisuals.tsx`。
- 祈祷渲染层只调整动效输入与材质更新，完成状态机的触发条件与时序、PrayerSession reducer、PrayerContext、beadMapping、sequence、mysterySchedule 和内容档案逐文件保护。GLB 和 Blender 资产未重新生成。

## 验收

`npm run test:data` 27 项全过，含之前 25 项和两项动效测试。生产构建通过。Windows 下 Chrome 和 Edge 实跑。软件渲染与触屏模拟的证据及实机缺口见[设备矩阵](device-compatibility.md)；首屏、模型、内存和构建对比见[性能报告](performance-report.md)，三个语言的覆盖见[三语检查](i18n-audit.md)。

模型的 SHA-256 在开发前后均为 `C96CF7AD4843B360710CE028A19AE3C2368AABEE657105332A0F6BB45A654A7E`。Blender 工程为 `31A7933620F5C60268077303C1DC27F4D0AA162A20B69B221FDDE9011D247D04`。GLB 的 59 个 Mesh ID 与中心坐标通过数据和浏览器回归，最大坐标偏差 0。

[实拍截图](screenshots/) · [发布清单](release-checklist.md)
