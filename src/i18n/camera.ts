import type { Locale } from '../types/content'

export const cameraCopy: Record<Locale, {smart:string; full:string; focus:string; controls:string; decade:(n:number)=>string}> = {
  'zh-Hans': {smart:'智能跟随',full:'完整念珠',focus:'聚焦当前步骤',controls:'念珠视角',decade:n=>`第${'一二三四五'[n-1]}端`},
  'zh-Hant': {smart:'智慧跟隨',full:'完整念珠',focus:'聚焦目前步驟',controls:'念珠視角',decade:n=>`第${'一二三四五'[n-1]}端`},
  en: {smart:'Smart follow',full:'Full rosary',focus:'Focus current step',controls:'Rosary views',decade:n=>`Decade ${n}`},
}
