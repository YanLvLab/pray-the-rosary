import type {PrayerId,PrayerTranslation} from '../../../types/content'
const source='https://www.rosarycenter.org/how-to-pray-the-rosary-prayers-of-the-rosary'
const flow='https://www.rosarycenter.org/how-to-pray-the-rosary/'
const titles:Record<PrayerId,string>={'sign-of-cross':'Sign of the Cross','apostles-creed':"Apostles’ Creed",'our-father':'Our Father','hail-mary':'Hail Mary','glory-be':'Glory Be','fatima-prayer':'Fatima Prayer','hail-holy-queen':'Hail Holy Queen','final-prayer':'Final Prayer'}
export const enPrayers=Object.entries(titles).map(([id,title]):PrayerTranslation=>({id:id as PrayerId,type:'prayer',language:'en',title,text:null,sourceUrl:source,sourceTitle:'Rosary Center — Prayers of the Rosary',alternateSources:[flow],licenseStatus:'unknown',reviewStatus:'pending',reviewNotes:id==='final-prayer'?'Closing prayer variants require a selected version and permission review.':'Text withheld pending provenance, version and redistribution review.'}))
