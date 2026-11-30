# 语言验收

Chrome 空白会话且 navigator.language 为 en-US 时，首次显示 zh-Hans。选择 zh-Hant 和 en 后分别刷新，语言持续生效。无效偏好 fr 回退到简体中文。三语切换前后比较祈祷会话 ID 和已完成步骤，数值一致。静态 HTML 采用 zh-Hans，运行时继续维护 html.lang，日期继续使用当前会话语言格式化。

首页入口、介绍、操作提示和版权在三语字典独立维护。README 简、繁、英互链，SEO 摘要默认为简体中文。
