import { Component, createRef, type ReactNode, type RefObject } from 'react'

type Props = {
  children: ReactNode
  scroll: RefObject<HTMLDivElement | null>
  contentKey: string
  index: number
  sessionId: string
  edition: string
  active: boolean
  automatic: boolean
  reduced: boolean
}

type Snapshot = { leaf: HTMLElement; direction: 1 | -1 }

const duration = 580
const easing = 'cubic-bezier(.38,.07,.28,1)'
const stripCount = 20

// Integrate the tangent across the sheet so each strip begins at its neighbor's edge.
function bendPaper(leaf: HTMLElement, direction: 1 | -1, width: number, options: KeyframeAnimationOptions) {
  const strips = Array.from({length:stripCount}, (_,i) => {
    const strip = document.createElement('div')
    strip.className = 'paper-segment'
    const sourceOffset = direction === 1 ? i : stripCount - i - 1
    const edge = direction === 1 ? 'left' : 'right'
    strip.style[edge] = '0'
    strip.style.transformOrigin = edge + ' center'
    strip.style.setProperty('--paper-tone', String(i / (stripCount - 1)))
    strip.style.width = (width / stripCount + .55) + 'px'
    for (const side of ['front','back']) {
      const face = leaf.querySelector('.prayer-turn-' + side)!.cloneNode(true) as HTMLElement
      if (side === 'front') {
        const inner = document.createElement('div')
        inner.className = 'paper-print'
        inner.style.width = width + 'px'
        inner.style.left = (-sourceOffset * width / stripCount) + 'px'
        inner.style.padding = face.style.padding
        face.style.padding = ''
        inner.append(...face.childNodes)
        face.append(inner)
      }
      strip.append(face)
    }
    return strip
  })
  leaf.replaceChildren(...strips)
  const frames = strips.map(():Keyframe[]=>[])
  for (let sample = 0; sample <= 24; sample++) {
    const t = sample / 24
    const spine = Math.PI * .81 * t ** 2.15
    const curl = 1.62 * Math.sin(Math.PI * t) ** 1.14
    const curlFront = 1 - 1.38 * t
    let x = 0, z = 0
    for (let i = 0; i < strips.length; i++) {
      const position = (i + .5) / stripCount
      const bend = Math.min(1, Math.max(0, (position - curlFront) / .42))
      const angle = spine + curl * bend * bend * (3 - 2 * bend)
      const edgeLift = Math.sin(Math.PI * t) * bend
      const vertical = (1 - z / 1150) * (1 - .055 * edgeLift)
      frames[i].push({
        offset:t,
        transform:`translate3d(${direction * x}px,${-3 * edgeLift}px,${z}px) rotateY(${-direction * angle}rad) scaleY(${vertical})`,
      })
      x += Math.cos(angle) * width / stripCount
      z += Math.sin(angle) * width / stripCount
    }
  }
  return strips.map((strip,i)=>strip.animate(frames[i],options))
}

export class PrayerPageTransition extends Component<Props> {
  private frame = createRef<HTMLDivElement>()
  private animations: Animation[] = []
  private lastTurn = -Infinity

  getSnapshotBeforeUpdate(previous: Props): Snapshot | null {
    const { active, index, sessionId, edition, contentKey, scroll } = this.props
    if (!active || !previous.active || sessionId !== previous.sessionId ||
        edition !== previous.edition || index === previous.index || contentKey === previous.contentKey) return null

    const viewport = scroll.current
    const page = viewport?.firstElementChild
    if (!viewport || !(page instanceof HTMLElement)) return null

    const leaf = document.createElement('div')
    const content = page.cloneNode(true) as HTMLElement
    leaf.className = 'prayer-turn-leaf'
    leaf.inert = true
    leaf.setAttribute('aria-hidden', 'true')
    content.removeAttribute('aria-live')
    content.style.width = `${page.offsetWidth}px`
    const front = document.createElement('div')
    front.className = 'prayer-turn-front'
    front.style.padding = getComputedStyle(viewport).padding
    front.append(content)
    const back = document.createElement('div')
    back.className = 'prayer-turn-back'
    leaf.append(front,back)
    leaf.style.width = `${viewport.clientWidth}px`
    leaf.style.height = `${viewport.clientHeight}px`
    content.style.translate = `0 ${-viewport.scrollTop}px`
    return { leaf, direction: index > previous.index ? 1 : -1 }
  }

  componentDidUpdate(previous: Props, _state: unknown, snapshot: Snapshot | null) {
    if (!snapshot) {
      if (previous.reduced !== this.props.reduced || previous.sessionId !== this.props.sessionId ||
          previous.edition !== this.props.edition || previous.index !== this.props.index || !this.props.active) this.clear()
      return
    }

    this.clear()
    const frame = this.frame.current
    const viewport = this.props.scroll.current
    const incoming = viewport?.firstElementChild
    if (!frame || !viewport || !(incoming instanceof HTMLElement)) return

    const { leaf, direction } = snapshot
    const { reduced, automatic } = this.props
    const now = performance.now()
    const milliseconds = reduced ? 115 : automatic || now - this.lastTurn < duration ? 410 : duration
    this.lastTurn = now
    frame.dataset.turn = direction === 1 ? 'next' : 'previous'
    frame.dataset.motion = reduced ? 'fade' : 'curl'
    viewport.scrollTop = 0
    frame.append(leaf)

    const options: KeyframeAnimationOptions = { duration: milliseconds, easing }
    const exit = leaf.animate(reduced
      ? [{opacity:1},{opacity:0}]
      : [{opacity:1},{opacity:1,offset:.87},{opacity:0}], options)
    const entering = reduced
      ? [{ opacity: .45 }, { opacity: 1 }]
      : [{ transform:`translateX(${direction * 1.6}%)`,opacity:.72 },{ transform:'none',opacity:1 }]
    this.animations = [exit, incoming.animate(entering, options)]
    if (!reduced) {
      this.animations.push(...bendPaper(leaf,direction,viewport.clientWidth,options))
      const shadow = frame.querySelector<HTMLElement>('.prayer-turn-shadow')
      if (shadow) this.animations.push(shadow.animate([{opacity:0,translate:'0 0'},{opacity:.46,translate:`${-direction * 19}% 0`,offset:.42},{opacity:0,translate:`${-direction * 47}% 0`}],options))
    }
    exit.onfinish = () => this.clear()
  }

  componentWillUnmount() {
    this.clear()
  }

  private clear() {
    for (const animation of this.animations) {
      animation.onfinish = null
      animation.cancel()
    }
    this.animations = []
    const frame = this.frame.current
    frame?.querySelector('.prayer-turn-leaf')?.remove()
    if (frame) {
      delete frame.dataset.turn
      delete frame.dataset.motion
    }
  }

  render() {
    return <div className="prayer-turn" ref={this.frame}>{this.props.children}<span className="prayer-turn-shadow" aria-hidden="true"/></div>
  }
}
