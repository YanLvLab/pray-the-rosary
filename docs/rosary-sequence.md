# 玫瑰经步骤与实体念珠映射

实现：`src/data/rosary/sequence.ts`。`createRosarySequence({mysteryGroup, includeFatima})` 逐步生成有唯一 ID 的记录；每条含 `index`、`previousIndex`、`nextIndex`、`phase`、`prayerId`、`mysteryId`、`decade` 和目标对象。默认包含法蒂玛祷词；`includeFatima: false` 会省去五条相应步骤，不改变任何珠子的分配。奥迹组由调用方指定，星期推荐与手动覆盖另见 [星期安排](mystery-schedule.md)。

```mermaid
flowchart TD
  A[十字苦像：十字圣号] --> B[十字苦像：宗徒信经]
  B --> C[开始大珠：天主经]
  C --> D[开始三小珠：圣母经各一次]
  D --> E[中央圣牌：圣三光荣经]
  E --> F[宣告当前奥迹：信息面板]
  F --> G[本端大珠：天主经]
  G --> H[本端十小珠：圣母经各一次]
  H --> I[本端标记：圣三光荣经]
  I --> J{启用法蒂玛祷词?}
  J -- 是 --> K[本端标记：法蒂玛祷词]
  J -- 否 --> L{已完成五端?}
  K --> L
  L -- 否 --> F
  L -- 是 --> M[中央圣牌：又圣母经与结束祷文]
  M --> N[十字苦像：十字圣号]
```

**非珠子步骤**：开始的十字圣号和宗徒信经指向十字苦像；开始的圣三光荣经指向中央圣牌。每端的宣告指向奥迹信息面板，圣三光荣经和可选法蒂玛祷词指向该端的逻辑段落标记。结束的又圣母经与结束祷文指向中央圣牌，最后的十字圣号指向苦像。段落标记和信息面板是数据目标，不会新增实体珠子。

## 59 颗珠子逐一映射

以下为从苦像沿开始短链走向中央圣牌，再依次经过五端主环的祈祷顺序。每一行对应模型中一个已存在的 Mesh ID。

| 顺序 | 珠子 ID | 大小 | 步骤 ID | 祷文 |
|---:|---|---|---|---|
| 1 | `intro-our-father` | 大 | `opening-our-father` | 天主经 / Our Father |
| 2 | `intro-hail-1` | 小 | `opening-hail-1` | 圣母经 / Hail Mary |
| 3 | `intro-hail-2` | 小 | `opening-hail-2` | 圣母经 / Hail Mary |
| 4 | `intro-hail-3` | 小 | `opening-hail-3` | 圣母经 / Hail Mary |
| 5 | `decade-1-our-father` | 大 | `decade-1-our-father` | 天主经 / Our Father |
| 6 | `decade-1-hail-1` | 小 | `decade-1-hail-1` | 圣母经 / Hail Mary |
| 7 | `decade-1-hail-2` | 小 | `decade-1-hail-2` | 圣母经 / Hail Mary |
| 8 | `decade-1-hail-3` | 小 | `decade-1-hail-3` | 圣母经 / Hail Mary |
| 9 | `decade-1-hail-4` | 小 | `decade-1-hail-4` | 圣母经 / Hail Mary |
| 10 | `decade-1-hail-5` | 小 | `decade-1-hail-5` | 圣母经 / Hail Mary |
| 11 | `decade-1-hail-6` | 小 | `decade-1-hail-6` | 圣母经 / Hail Mary |
| 12 | `decade-1-hail-7` | 小 | `decade-1-hail-7` | 圣母经 / Hail Mary |
| 13 | `decade-1-hail-8` | 小 | `decade-1-hail-8` | 圣母经 / Hail Mary |
| 14 | `decade-1-hail-9` | 小 | `decade-1-hail-9` | 圣母经 / Hail Mary |
| 15 | `decade-1-hail-10` | 小 | `decade-1-hail-10` | 圣母经 / Hail Mary |
| 16 | `decade-2-our-father` | 大 | `decade-2-our-father` | 天主经 / Our Father |
| 17 | `decade-2-hail-1` | 小 | `decade-2-hail-1` | 圣母经 / Hail Mary |
| 18 | `decade-2-hail-2` | 小 | `decade-2-hail-2` | 圣母经 / Hail Mary |
| 19 | `decade-2-hail-3` | 小 | `decade-2-hail-3` | 圣母经 / Hail Mary |
| 20 | `decade-2-hail-4` | 小 | `decade-2-hail-4` | 圣母经 / Hail Mary |
| 21 | `decade-2-hail-5` | 小 | `decade-2-hail-5` | 圣母经 / Hail Mary |
| 22 | `decade-2-hail-6` | 小 | `decade-2-hail-6` | 圣母经 / Hail Mary |
| 23 | `decade-2-hail-7` | 小 | `decade-2-hail-7` | 圣母经 / Hail Mary |
| 24 | `decade-2-hail-8` | 小 | `decade-2-hail-8` | 圣母经 / Hail Mary |
| 25 | `decade-2-hail-9` | 小 | `decade-2-hail-9` | 圣母经 / Hail Mary |
| 26 | `decade-2-hail-10` | 小 | `decade-2-hail-10` | 圣母经 / Hail Mary |
| 27 | `decade-3-our-father` | 大 | `decade-3-our-father` | 天主经 / Our Father |
| 28 | `decade-3-hail-1` | 小 | `decade-3-hail-1` | 圣母经 / Hail Mary |
| 29 | `decade-3-hail-2` | 小 | `decade-3-hail-2` | 圣母经 / Hail Mary |
| 30 | `decade-3-hail-3` | 小 | `decade-3-hail-3` | 圣母经 / Hail Mary |
| 31 | `decade-3-hail-4` | 小 | `decade-3-hail-4` | 圣母经 / Hail Mary |
| 32 | `decade-3-hail-5` | 小 | `decade-3-hail-5` | 圣母经 / Hail Mary |
| 33 | `decade-3-hail-6` | 小 | `decade-3-hail-6` | 圣母经 / Hail Mary |
| 34 | `decade-3-hail-7` | 小 | `decade-3-hail-7` | 圣母经 / Hail Mary |
| 35 | `decade-3-hail-8` | 小 | `decade-3-hail-8` | 圣母经 / Hail Mary |
| 36 | `decade-3-hail-9` | 小 | `decade-3-hail-9` | 圣母经 / Hail Mary |
| 37 | `decade-3-hail-10` | 小 | `decade-3-hail-10` | 圣母经 / Hail Mary |
| 38 | `decade-4-our-father` | 大 | `decade-4-our-father` | 天主经 / Our Father |
| 39 | `decade-4-hail-1` | 小 | `decade-4-hail-1` | 圣母经 / Hail Mary |
| 40 | `decade-4-hail-2` | 小 | `decade-4-hail-2` | 圣母经 / Hail Mary |
| 41 | `decade-4-hail-3` | 小 | `decade-4-hail-3` | 圣母经 / Hail Mary |
| 42 | `decade-4-hail-4` | 小 | `decade-4-hail-4` | 圣母经 / Hail Mary |
| 43 | `decade-4-hail-5` | 小 | `decade-4-hail-5` | 圣母经 / Hail Mary |
| 44 | `decade-4-hail-6` | 小 | `decade-4-hail-6` | 圣母经 / Hail Mary |
| 45 | `decade-4-hail-7` | 小 | `decade-4-hail-7` | 圣母经 / Hail Mary |
| 46 | `decade-4-hail-8` | 小 | `decade-4-hail-8` | 圣母经 / Hail Mary |
| 47 | `decade-4-hail-9` | 小 | `decade-4-hail-9` | 圣母经 / Hail Mary |
| 48 | `decade-4-hail-10` | 小 | `decade-4-hail-10` | 圣母经 / Hail Mary |
| 49 | `decade-5-our-father` | 大 | `decade-5-our-father` | 天主经 / Our Father |
| 50 | `decade-5-hail-1` | 小 | `decade-5-hail-1` | 圣母经 / Hail Mary |
| 51 | `decade-5-hail-2` | 小 | `decade-5-hail-2` | 圣母经 / Hail Mary |
| 52 | `decade-5-hail-3` | 小 | `decade-5-hail-3` | 圣母经 / Hail Mary |
| 53 | `decade-5-hail-4` | 小 | `decade-5-hail-4` | 圣母经 / Hail Mary |
| 54 | `decade-5-hail-5` | 小 | `decade-5-hail-5` | 圣母经 / Hail Mary |
| 55 | `decade-5-hail-6` | 小 | `decade-5-hail-6` | 圣母经 / Hail Mary |
| 56 | `decade-5-hail-7` | 小 | `decade-5-hail-7` | 圣母经 / Hail Mary |
| 57 | `decade-5-hail-8` | 小 | `decade-5-hail-8` | 圣母经 / Hail Mary |
| 58 | `decade-5-hail-9` | 小 | `decade-5-hail-9` | 圣母经 / Hail Mary |
| 59 | `decade-5-hail-10` | 小 | `decade-5-hail-10` | 圣母经 / Hail Mary |

默认索引 0–6 为开始段，7–76 为五端，77–79 为结束段。每端依次占 14 步，端内偏移 0 为宣告、1 为天主经、2–11 为十遍圣母经、12 为圣三光荣经、13 为法蒂玛祷词。关闭法蒂玛祷词后，每端占 13 步，结束段为 72–74。每遍圣母经有独立的 `repetitionNumber`，五端步骤均有 `decadeNumber`。珠子次序由现有几何导出的 `INTRO_BEADS` 和 `LOOP_BEADS` 提供。
