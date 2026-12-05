import { useAppearance } from './Appearance'
import { lightModes, liturgicalColors } from './calendar'

import {timeZones} from './timeZone'

export function AppearanceSettings({locale}:{locale:'en'|'zh-Hans'|'zh-Hant'}) {
  const {prefs,setPrefs,today} = useAppearance()
  const copy = locale==='en' ? {
    light:'Sanctuary lighting', theme:'Theme', auto:'Follow time zone', zone:'Sanctuary time zone', device:'Follow device',
    roman:'General Roman Calendar (automatic)', classic:'SANCTUM classic',
    dawn:'Dawn', day:'Day', dusk:'Dusk', night:'Night', white:'White', red:'Red', green:'Green', violet:'Violet', rose:'Rose',
    advent:'Advent', christmas:'Christmas', ordinary:'Ordinary Time', lent:'Lent', triduum:'Paschal Triduum', easter:'Easter',
  } : locale==='zh-Hant' ? {
    light:'聖堂光線', theme:'主題色', auto:'隨所選時區', zone:'聖堂時區', device:'跟隨裝置', roman:'通用羅馬禮（自動）', classic:'SANCTUM 經典色',
    dawn:'清晨', day:'白天', dusk:'黃昏', night:'夜間', white:'白色', red:'紅色', green:'綠色', violet:'紫色', rose:'玫瑰色',
    advent:'將臨期', christmas:'聖誕期', ordinary:'常年期', lent:'四旬期', triduum:'逾越三日慶典', easter:'復活期',
  } : {
    light:'圣堂光线', theme:'主题色', auto:'随所选时区', zone:'圣堂时区', device:'跟随设备', roman:'通用罗马礼（自动）', classic:'SANCTUM 经典色',
    dawn:'清晨', day:'白天', dusk:'黄昏', night:'夜间', white:'白色', red:'红色', green:'绿色', violet:'紫色', rose:'玫瑰色',
    advent:'将临期', christmas:'圣诞期', ordinary:'常年期', lent:'四旬期', triduum:'逾越三日庆典', easter:'复活期',
  }
  return <>
    <label>{copy.zone}<select value={prefs.timeZone} onChange={event=>setPrefs({...prefs,timeZone:event.target.value})}>
      <option value="device">{copy.device}</option>
      {timeZones.map(zone=><option key={zone} value={zone}>{zone.replaceAll('_',' ')}</option>)}
    </select></label>
    <label>{copy.light}<select value={prefs.light} onChange={event=>setPrefs({...prefs,light:event.target.value as typeof prefs.light})}>
      <option value="auto">{copy.auto}</option>
      {lightModes.map(mode=><option key={mode} value={mode}>{copy[mode]}</option>)}
    </select></label>
    <label>{copy.theme}<select value={prefs.theme} onChange={event=>setPrefs({...prefs,theme:event.target.value as typeof prefs.theme})}>
      <option value="auto">{copy.roman}</option><option value="classic">{copy.classic}</option>
      {liturgicalColors.map(color=><option key={color} value={color}>{copy[color]}</option>)}
    </select></label>
    <small>{copy.roman} · {copy[today.season]} · {copy[today.color]}</small>
  </>
}
