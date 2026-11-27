# 三语祷文内容审校台账

核对日期：2026-11-25。三种语言各有八个相同的核心 ID；标题可单独配置。**所有正文目前为 `null`**，`licenseStatus: unknown`，`reviewStatus: pending`。`getPrayer(id, locale)` 对这些条目返回明确的 `unavailable / pending-text-review`，不会静默显示另一种语言。这里的“有来源”只表示找到候选出处，不代表版本、译本或再分发许可已经获确认。

| ID | English | 简体 | 繁體 | 候选来源 | 版权状态 | 审核状态 |
|---|---|---|---|---|---|---|
| `sign-of-cross` | Sign of the Cross | 十字圣号 | 十字聖號 | EN Rosary Center；简体周至教区索引；繁体圣若瑟堂区待重试 | 均未确认 | 正文待核对 |
| `apostles-creed` | Apostles’ Creed | 宗徒信经 | 宗徒信經 | EN Rosary Center；简体周至教区索引；繁体 My Catholic Life | 均未确认 | 正文待核对 |
| `our-father` | Our Father | 天主经 | 天主經 | 同上 | 均未确认 | 正文待核对 |
| `hail-mary` | Hail Mary | 圣母经 | 聖母經 | 同上 | 均未确认 | 正文待核对 |
| `glory-be` | Glory Be | 圣三光荣经 | 聖三光榮經 | 同上；繁体来源亦标“光榮頌” | 均未确认 | 名称及正文版本待核对 |
| `fatima-prayer` | Fatima Prayer | 法蒂玛圣母祷词 | 法蒂瑪禱詞 | EN Rosary Center；简体周至教区索引；繁体 My Catholic Life | 均未确认 | 名称及地区用语待核对 |
| `hail-holy-queen` | Hail Holy Queen | 又圣母经 | 又聖母經 | 同上 | 均未确认 | 正文待核对 |
| `final-prayer` | Final Prayer | 结束祷文 | 結束禱文 | EN Rosary Center；简体周至教区索引；繁体 My Catholic Life | 均未确认 | **存在结束祷文变体；须先选版本** |

## 来源与差异

- [Rosary Center — 流程](https://www.rosarycenter.org/how-to-pray-the-rosary/)及[祷文页](https://www.rosarycenter.org/how-to-pray-the-rosary-prayers-of-the-rosary)：英文祷文与流程候选来源。网站文本的再分发许可未确认。
- [周至教区《常用经文》](https://www.zhouzhidiocese.com/book/3)：简体索引可访问，含玫瑰经分类；每篇对应正文及其使用条件尚须逐项校对。
- [hnojatl 简体页面](https://hnojatl.org/zh/home-china/)：本次访问失败，不能用于确认正文。
- [My Catholic Life 繁体祷文](https://mycatholic.life/zh-tw/tianzhujiao-jingwen/zhi-sheng-mei-gui-jing/meiguijing-daowen/)：列出宗徒信经、天主经、圣母经、圣三光荣经、法蒂玛祷词、又圣母经、结束祷文；其中结束部分给出不止一种祷词。其用词与其他地区可能不同，且未确认再分发许可。
- [圣若瑟劳工主保堂区经文页](https://sjose.catholic.org.mo/prayer.html)：搜索结果可见，页面在本次核对中超时；无法据此确认特定版本或授权。

这些候选来源的中文不是由英文机器翻译而来。当前标题是项目需求所给的工作标签，不能据此声称祷文已完成教会审定。进入正文录入前，逐条确认来源页面、确切版本、版权或使用许可、地区习惯、人工校对人和日期，再将 `reviewStatus` 改为 `verified`。
