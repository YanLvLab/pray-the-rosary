import { usePrayerSession } from '../../prayer/PrayerContext'

const credits = {
  article:'https://zh.wikipedia.org/wiki/玫瑰经',
  revision:'https://zh.wikipedia.org/w/index.php?title=玫瑰经&oldid=95243186',
  history:'https://zh.wikipedia.org/w/index.php?title=玫瑰经&action=history',
  license:'https://creativecommons.org/licenses/by-sa/4.0/',
  church:'https://www.vatican.va/content/john-paul-ii/en/apost_letters/2002/documents/hf_jp-ii_apl_20021016_rosarium-virginis-mariae.html',
}
const copy = {
  'zh-Hans':{
    title:'认识玫瑰经',
    intro:'玫瑰经把口诵祷文与默想结合起来。手中的念珠帮助计数，四组奥迹引导祈祷者默想耶稣与玛利亚生命中的事件。',
    sections:[
      ['念珠与传统','玫瑰经的诵念方式经过数世纪逐步形成。2002 年，若望保禄二世在《玫瑰经》宗座牧函中提出光明五端。'],
      ['一串念珠怎样使用','开头从十字苦像念起，经过一颗大珠和三颗小珠，然后进入五端。每端先宣告奥迹，在大珠念天主经，接着在十颗小珠各念一遍圣母经，再念圣三光荣颂。'],
      ['四组奥迹','欢喜五端默想耶稣降生与童年。光明五端默想他的公开生活。痛苦五端默想他的苦难与死亡。荣福五端默想复活及其带来的光荣。'],
    ],
    source:'资料来源与版权', notes:'本区文字为摘要及改写。维基百科条目由其贡献者共同撰写，相关改写依 CC BY-SA 4.0 提供。',
    article:'中文维基百科《玫瑰经》', revision:'固定修订', history:'修订历史', church:'《玫瑰经》宗座牧函',
  },
  'zh-Hant':{
    title:'認識玫瑰經',
    intro:'玫瑰經把口誦禱文與默想結合起來。手中的念珠幫助計數，四組奧蹟引導祈禱者默想耶穌與瑪利亞生命中的事件。',
    sections:[
      ['念珠與傳統','玫瑰經的誦念方式經過數世紀逐步形成。2002 年，若望保祿二世在《玫瑰經》宗座牧函中提出光明五端。'],
      ['一串念珠怎樣使用','開頭從十字苦像念起，經過一顆大珠和三顆小珠，然後進入五端。每端先宣告奧蹟，在大珠念天主經，接著在十顆小珠各念一遍聖母經，再念聖三光榮經。'],
      ['四組奧蹟','歡喜五端默想耶穌降生與童年。光明五端默想他的公開生活。痛苦五端默想他的苦難與死亡。榮福五端默想復活及其帶來的光榮。'],
    ],
    source:'資料來源與版權', notes:'本區文字為摘要及改寫。維基百科條目由其貢獻者共同撰寫，相關改寫依 CC BY-SA 4.0 提供。',
    article:'中文維基百科《玫瑰經》', revision:'固定修訂', history:'修訂歷史', church:'《玫瑰經》宗座牧函',
  },
}

export function RosaryKnowledge(){
  const {state}=usePrayerSession()
  if(state.language==='en')return <section id="about" className="rosary-knowledge">
    <h2>About the Rosary</h2>
    <p>The Rosary is a Catholic prayer that brings together spoken prayer and meditation on the life of Jesus Christ.</p>
    <details><summary>How the beads work</summary><p>After the opening prayers, each decade begins with an Our Father, continues with ten Hail Marys, and ends with a Glory Be. The Fatima Prayer is optional in SANCTUM.</p></details>
    <details><summary>The four sets of mysteries</summary><p>The Joyful Mysteries recall Christ’s birth and childhood. The Luminous Mysteries reflect on his public ministry, the Sorrowful Mysteries on his Passion, and the Glorious Mysteries on the Resurrection and its fruits.</p></details>
    <p><a href={credits.church}>Rosarium Virginis Mariae</a></p>
  </section>
  const t=copy[state.language==='zh-Hant'?'zh-Hant':'zh-Hans']
  return <section id="about" className="rosary-knowledge" aria-labelledby="knowledge-title">
    <h2 id="knowledge-title">{t.title}</h2>
    <p>{t.intro}</p>
    {t.sections.map(([title,body])=><details key={title}><summary>{title}</summary><p>{body}</p></details>)}
    <details className="knowledge-credits">
      <summary>{t.source}</summary>
      <p>{t.notes}</p>
      <ul>
        <li><a href={credits.article}>{t.article}</a></li>
        <li><a href={credits.revision}>{t.revision}</a></li>
        <li><a href={credits.history}>{t.history}</a></li>
        <li><a rel="license" href={credits.license}>CC BY-SA 4.0</a></li>
        <li><a href={credits.church}>{t.church}</a></li>
      </ul>
    </details>
  </section>
}
