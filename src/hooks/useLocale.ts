import { useState, useEffect } from 'react'
import { dictionaries } from '../i18n/dictionaries'
import type { Locale } from '../types/content'
const key = 'sanctum-locale'
function initial(): Locale { try { const value = localStorage.getItem(key); if (value && value in dictionaries) return value as Locale } catch { /* storage disabled */ } return 'en' }
export function useLocale() { const [locale,setLocale] = useState<Locale>(initial); useEffect(() => { document.documentElement.lang=locale; try { localStorage.setItem(key,locale) } catch { /* storage disabled */ } },[locale]); return {locale,setLocale,t:dictionaries[locale]} }
