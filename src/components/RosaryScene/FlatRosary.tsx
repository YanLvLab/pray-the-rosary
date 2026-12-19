import { useLayoutEffect, useRef } from 'react'
import { usePrayerSession } from '../../prayer/PrayerContext'
import { interruptPilgrim } from '../../devotion/pilgrimTiming'
import { polishCopy } from '../../i18n/polish'
import { dictionaries } from '../../i18n/dictionaries'
import { INTRO_BEADS, LOOP_BEADS, ROSARY_BEADS } from '../../utils/rosaryGeometry'

// Preserve the physical progression on browsers without WebGL or with a failed GLB load.
export function FlatRosary() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const {state,visuals,restoring,dispatch} = usePrayerSession()
  const t = dictionaries[state.language]
  useLayoutEffect(() => {
    const element = canvas.current!
    const ctx = element.getContext('2d')
    if (!ctx) return
    const focus = visuals.focus
    const selected = focus?.kind === 'bead' ? ROSARY_BEADS.find(bead => bead.id === focus.id) : null
    const [cx, cy] = selected && !restoring ? selected.position : [0, -.1]
    let scale = 1
    function draw(context: CanvasRenderingContext2D) {
      const width = element.clientWidth
      const height = element.clientHeight
      const ratio = Math.min(devicePixelRatio, 2)
      element.width = Math.round(width * ratio)
      element.height = Math.round(height * ratio)
      scale = selected && !restoring ? Math.min(height / 3.15, width / 3) : Math.min(width / 6.6, height / 10)
      context.setTransform(scale * ratio,0,0,-scale * ratio,(width / 2 - cx * scale) * ratio,(height / 2 + cy * scale) * ratio)
      context.lineWidth = .035
      context.strokeStyle = '#dcb276'
      context.beginPath()
      context.moveTo(0,-3.45)
      for (const {position:[x,y]} of [...INTRO_BEADS].reverse().concat(LOOP_BEADS)) context.lineTo(x,y)
      context.lineTo(0,-1.15)
      context.stroke()
      context.fillStyle = '#c9a262'
      context.beginPath()
      context.ellipse(0,-1.17,.16,.2,0,0,2*Math.PI)
      context.fill()
      context.fillRect(-.07,-4.55,.14,1.15)
      context.fillRect(-.39,-3.84,.78,.14)
      for (const {id,kind,position:[x,y]} of ROSARY_BEADS) {
        const active = selected?.id === id && !restoring
        const radius = kind === 'large' ? .135 : .104
        const gem = context.createRadialGradient(x-.035,y+.045,.001,x,y,radius)
        gem.addColorStop(0, active ? '#fff5c1' : '#ffccb4')
        gem.addColorStop(.35, active ? '#ffbb4a' : '#9c2430')
        gem.addColorStop(1, '#380d10')
        context.fillStyle = gem
        context.strokeStyle = visuals.beadStates.get(id) === 'inactive' ? '#9c7448' : '#ffe0a1'
        context.lineWidth = .015
        context.beginPath()
        context.arc(x,y,radius,0,2*Math.PI)
        context.fill()
        context.stroke()
        if (active) {
          context.save()
          context.shadowColor = '#ffba53'
          context.shadowBlur = 12 * ratio
          context.lineWidth = .028
          context.beginPath()
          context.arc(x,y,radius+.055,0,2*Math.PI)
          context.stroke()
          context.restore()
        }
      }
    }
    function jump(event: MouseEvent) {
      if (restoring || !scale) return
      const x = (event.offsetX - element.clientWidth / 2) / scale + cx
      const y = (element.clientHeight / 2 - event.offsetY) / scale + cy
      const bead = ROSARY_BEADS.find(({position})=>Math.hypot(x-position[0],y-position[1]) < .145)
      if (bead) {
        interruptPilgrim()
        dispatch({type:'bead',id:bead.id})
      }
    }
    draw(ctx)
    const observer = new ResizeObserver(()=>draw(ctx))
    observer.observe(element)
    element.addEventListener('click',jump)
    return () => {
      observer.disconnect()
      element.removeEventListener('click',jump)
    }
  }, [dispatch,restoring,visuals])
  return <>
    <canvas ref={canvas} className="flat-rosary" aria-label={t.navRosary}/>
    <button type="button" className="flat-retry" title={t.fallbackTitle} onClick={()=>location.reload()}>
      {polishCopy[state.language].retry}
    </button>
  </>
}
