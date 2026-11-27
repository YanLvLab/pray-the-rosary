# 奥迹星期安排

默认依据：[《Rosarium Virginis Mariae》第 38 节](https://www.vatican.va/content/john-paul-ii/en/apost_letters/2002/documents/hf_jp-ii_apl_20021016_rosarium-virginis-mariae.html)。该节提出加入光明五端后的分配，同时保留个人与团体祈祷的适当自由。代码位于 `src/data/mysteries/mysterySchedule.ts`。

| 星期 | 默认奥迹 |
|---|---|
| Monday | Joyful |
| Tuesday | Sorrowful |
| Wednesday | Glorious |
| Thursday | Luminous |
| Friday | Sorrowful |
| Saturday | Joyful |
| Sunday | Glorious |

`recommendMysteries({date, manualOverride})` 返回用户手动选择，或根据 `Date.getDay()` 返回默认推荐。`ScheduleContext.liturgicalSeason` 预留 `advent / christmas / lent / ordinary`，目前不改变规则，也不声称实现礼仪年日历。日期应由调用方按用户本地时区构造。

四组奥迹与章节引用分别取自圣座的[欢喜](https://www.vatican.va/special/rosary/documents/misteri_gaudiosi_en.html)、[光明](https://www.vatican.va/special/rosary/documents/misteri_luminosi_en.html)、[痛苦](https://www.vatican.va/special/rosary/documents/misteri_dolorosi_en.html)、[荣福](https://www.vatican.va/special/rosary/documents/misteri_gloriosi_en.html)页面。每端只存章节出处，不存圣经译文。荣福第四、第五端使用 `referenceType: thematic`；路加福音 1:48–49 与默示录 12:1 是相关默想参考，**不是圣母升天或加冕事件的直接叙事**。奥迹中文标题仍待人工用语校对。

`resolveMysterySelection` 分别返回 `automatic`、`manualOverride` 和 `selected`。调用方持有手动选择，重算本地星期不会清空它。

| 奥迹 ID | 简体 | 繁體 | English | 经文 | 类型 |
|---|---|---|---|---|---|
| joyful-1 | 圣母领报 | 聖母領報 | The Annunciation | Luke 1:26-27 | direct-narrative |
| joyful-2 | 圣母往见圣妇依撒伯尔 | 聖母往見聖婦依撒伯爾 | The Visitation | Luke 1:39-42 | direct-narrative |
| joyful-3 | 耶稣诞生 | 耶穌誕生 | The Nativity | Luke 2:1-7 | direct-narrative |
| joyful-4 | 圣母献耶稣于圣殿 | 聖母獻耶穌於聖殿 | The Presentation in the Temple | Luke 2:21-24 | direct-narrative |
| joyful-5 | 圣母在圣殿寻获耶稣 | 聖母在聖殿尋獲耶穌 | The Finding of Jesus in the Temple | Luke 2:41-47 | direct-narrative |
| luminous-1 | 耶稣在约旦河受洗 | 耶穌在約旦河受洗 | The Baptism in the Jordan | Matthew 3:16-17 | direct-narrative |
| luminous-2 | 耶稣在加纳婚宴显现第一个神迹 | 耶穌在加納婚宴顯現第一個神蹟 | The Wedding at Cana | John 2:1-5 | direct-narrative |
| luminous-3 | 耶稣宣讲天国福音 | 耶穌宣講天國福音 | The Proclamation of the Kingdom | Mark 1:15 | direct-narrative |
| luminous-4 | 耶稣显圣容 | 耶穌顯聖容 | The Transfiguration | Matthew 17:1-2 | direct-narrative |
| luminous-5 | 耶稣建立圣体圣事 | 耶穌建立聖體聖事 | The Institution of the Eucharist | Matthew 26:26 | direct-narrative |
| sorrowful-1 | 耶稣山园祈祷 | 耶穌山園祈禱 | The Agony in the Garden | Matthew 26:36-39 | direct-narrative |
| sorrowful-2 | 耶稣受鞭笞 | 耶穌受鞭笞 | The Scourging at the Pillar | Matthew 27:26 | direct-narrative |
| sorrowful-3 | 耶稣受茨冠之苦 | 耶穌受茨冠之苦 | The Crowning with Thorns | Matthew 27:27-29 | direct-narrative |
| sorrowful-4 | 耶稣背负十字架 | 耶穌背負十字架 | The Carrying of the Cross | Mark 15:21-22 | direct-narrative |
| sorrowful-5 | 耶稣被钉十字架 | 耶穌被釘十字架 | The Crucifixion | Luke 23:33-46 | direct-narrative |
| glorious-1 | 耶稣复活 | 耶穌復活 | The Resurrection | Luke 24:1-5 | direct-narrative |
| glorious-2 | 耶稣升天 | 耶穌升天 | The Ascension | Mark 16:19 | direct-narrative |
| glorious-3 | 圣神降临 | 聖神降臨 | The Descent of the Holy Spirit | Acts 2:1-4 | direct-narrative |
| glorious-4 | 圣母蒙召升天 | 聖母蒙召升天 | The Assumption of Mary | Luke 1:48-49 | thematic |
| glorious-5 | 圣母荣获天堂之后冠冕 | 聖母榮獲天堂之後冠冕 | The Coronation of Mary | Revelation 12:1 | thematic |
