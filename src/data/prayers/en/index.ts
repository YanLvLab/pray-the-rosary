import type { PrayerId, PrayerTranslation } from '../../../types/content'

const compendium = 'https://www.vatican.va/archive/compendium_ccc/documents/archive_2005_compendium-ccc_en.html'
const rosary = 'https://www.usccb.org/how-to-pray-the-rosary'
const prayers: [PrayerId, string, string][] = [
  ['sign-of-cross', 'Sign of the Cross', 'In the name of the Father, and of the Son, and of the Holy Spirit. Amen.'],
  ['apostles-creed', 'Apostles’ Creed', `I believe in God, the Father almighty, Creator of heaven and earth.
And in Jesus Christ, his only Son, our Lord, who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died, and was buried. He descended into hell. The third day he rose again from the dead. He ascended into heaven and sitteth at the right hand of God, the Father almighty. From thence he shall come to judge the living and the dead.

I believe in the Holy Spirit, the holy Catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen.`],
  ['our-father', 'Our Father', `Our Father, who art in heaven, hallowed be thy name.
Thy kingdom come. Thy will be done on earth as it is in heaven.
Give us this day our daily bread, and forgive us our trespasses as we forgive those who trespass against us.
And lead us not into temptation, but deliver us from evil. Amen.`],
  ['hail-mary', 'Hail Mary', `Hail Mary, full of grace, the Lord is with thee.
Blessed art thou amongst women, and blessed is the fruit of thy womb, Jesus.
Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.`],
  ['glory-be', 'Glory Be', `Glory be to the Father, and to the Son, and to the Holy Spirit.
As it was in the beginning, is now, and ever shall be, world without end. Amen.`],
  ['fatima-prayer', 'Fatima Prayer', 'O my Jesus, forgive us our sins, save us from the fires of hell, and lead all souls to heaven, especially those in most need of thy mercy.'],
  ['hail-holy-queen', 'Hail, Holy Queen', `Hail, Holy Queen, Mother of Mercy, our life, our sweetness, and our hope.
To thee do we cry, poor banished children of Eve.
To thee do we send up our sighs, mourning and weeping in this valley of tears.
Turn then, most gracious advocate, thine eyes of mercy toward us,
and after this our exile, show unto us the blessed fruit of thy womb, Jesus.
O clement, O loving, O sweet Virgin Mary.`],
  ['final-prayer', 'Rosary Concluding Prayer', `V. Pray for us, O holy Mother of God.
R. That we may be made worthy of the promises of Christ.

Let us pray.

O God, whose only-begotten Son, by his life, death and resurrection, has purchased for us the rewards of eternal life, grant, we beseech thee, that meditating upon these mysteries of the most holy Rosary of the Blessed Virgin Mary, we may imitate what they contain and obtain what they promise. Through the same Christ our Lord. Amen.`],
]

export const enPrayers: PrayerTranslation[] = prayers.map(([id,title,text])=>({
  id, title, text, type:'prayer', language:'en',
  sourceUrl:id==='fatima-prayer'||id==='final-prayer'?rosary:compendium,
  alternateSources:['https://www.usccb.org/prayers/prayers-rosary'],
  sourceTitle:'Traditional English prayer · comparison source',
  reviewStatus:'verified',
  licenseStatus:id==='sign-of-cross'?'traditional-formula':'permission-required',
  reviewNotes:'Traditional English wording, with spelling and punctuation standardized. The comparison source may use a different recension.',
}))
