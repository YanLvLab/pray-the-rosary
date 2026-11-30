import { Maximize, ScanEye, Target } from 'lucide-react'
import type { ViewMode } from './RosaryCameraController'

const icons = { smart:Target, full:Maximize, focus:ScanEye }

export function ViewIcon({ mode }: { mode: ViewMode }) {
  const Icon = icons[mode]
  return <Icon aria-hidden="true" size={19} strokeWidth={1.6}/>
}
