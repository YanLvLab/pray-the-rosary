# Milestone 7.3 验收

本地预览 http://localhost:5186/pray-the-rosary/ 。基线 ef0192c。

## 修改文件

- src/components/PrayerPanel/PrayerPageTransition.tsx 与 src/styles/sanctuary.css：双层柔性纸页、纸背、阴影与收尾。
- src/components/RosaryScene/RosaryScene.tsx 与 src/styles/appearance.css：三联窗投光、中性基底和礼仪强调色。
- public/images/cathedral/stained-oratory.webp 与 vite.config.ts：原创 281 KB 背景及产物白名单。
- scripts/qa-temporal-sanctuary.cjs 与 scripts/qa-sanctuary-appearance.cjs：按预览地址复用浏览器验收，追加逐段曲率检测。

## 保护项

两份 GLB 的 SHA-256 与 7.2 一致。atelier-final 为 c96cf7ad4843b360710ce028a19ae3c2368aabee657105332a0f6bb45a654a7e，corpus-refined 为 4e89caf258f1eb64a62dbcf2bbbc855a01b0205168b2b99a8c43bd52ee48b18a。自动祈祷、步骤数据、经文、奥迹和模型源文件无差异。

## 证据

- [逐帧截图及矩阵](animation-recordings/)
- [四时段及五礼仪色截图](screenshots/)
- [时序与主题测试](appearance-browser.json)

npm run test:data 共 41 项通过。npm run build 通过，保留原有 Vite 异步 3D 分块尺寸提示。真机及 Safari 待人工验收。

Chrome 回归通过前进五次、后退五次、快速连续切换、自动推进三步、暂停继续、手动接管、减少动态效果及七档屏宽。逐帧记录验证 12 段在同一时刻的变换各异，人工查看浏览器画面确认纸背与弯曲边缘。四时段和五礼仪色自动模式、手动覆盖与刷新保存均通过。

最终仅调整光束羽化。最终构建使用 npm run build -- --configLoader runner 成功，应用内浏览器再次确认生产预览和前进后退。目录中的全套时段及主题截图为羽化前同版回归记录。自动审批因用量限制未能运行最后一组 Chrome 补拍。
