import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { lightAt, lightModes, liturgyAt, liturgicalColors, type LightMode, type LiturgicalColor } from './calendar'

import {savedTimeZone} from './timeZone'

type Preferences = { timeZone: string; light: 'auto' | LightMode; theme: 'auto' | 'classic' | LiturgicalColor }
const key = 'sanctum-appearance'
const defaults: Preferences = { timeZone:'device', light:'auto', theme:'auto' }
function load(): Preferences {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? '{}')
    return {
      timeZone:savedTimeZone(value?.timeZone),
      light: lightModes.includes(value?.light) ? value.light : 'auto',
      theme: value?.theme === 'classic' || liturgicalColors.includes(value?.theme) ? value.theme : 'auto',
    }
  } catch { return defaults }
}

export const glow = { classic:'#dfaa64', white:'#edd6a6', red:'#e29078', green:'#bdcf96', violet:'#c4a3d8', rose:'#e5a5b5' }
export const sceneLights = {
  dawn: { key:'#ffe4c8', fill:'#c0cce9', intensity:1.6, rim:1.15 },
  day: { key:'#fff0d7', fill:'#d8e1f3', intensity:2.05, rim:1.45 },
  dusk: { key:'#ffdfbf', fill:'#c6d5ef', intensity:1.8, rim:1.32 },
  night: { key:'#ffcf9c', fill:'#9da8cb', intensity:1.3, rim:.87 },
}

const Context = createContext({
  prefs:defaults, setPrefs:(_value:Preferences) => {},
  light:'day' as LightMode, theme:'classic' as keyof typeof glow, today:liturgyAt(new Date()),
})
export const useAppearance = () => useContext(Context)

export function AppearanceProvider({children}:{children:ReactNode}) {
  const [prefs,set] = useState(load)
  const [now,setNow] = useState(() => new Date())
  useEffect(() => {
    const update = () => setNow(new Date())
    const timer = window.setInterval(update, 15000)
    window.addEventListener('focus',update)
    document.addEventListener('visibilitychange',update)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus',update)
      document.removeEventListener('visibilitychange',update)
    }
  },[])
  function setPrefs(value:Preferences) {
    set(value)
    try { localStorage.setItem(key,JSON.stringify(value)) } catch { /* Session-only preferences. */ }
  }
  const today = liturgyAt(now,prefs.timeZone)
  const light = prefs.light === 'auto' ? lightAt(now,prefs.timeZone) : prefs.light
  const theme = prefs.theme === 'auto' ? today.color : prefs.theme
  return <Context.Provider value={{prefs,setPrefs,today,light,theme}}>{children}</Context.Provider>
}
