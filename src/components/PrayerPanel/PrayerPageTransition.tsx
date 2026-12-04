import { Component, createRef, type ReactNode, type RefObject } from 'react'

type Props = {
  children: ReactNode
  scroll: RefObject<HTMLDivElement | null>
  stepId: string
  index: number
  sessionId: string
  edition: string
  active: boolean
  automatic: boolean
  reduced: boolean
}

type Snapshot = { leaf: HTMLElement; direction: 1 | -1 }

const duration = 490
const easing = 'cubic-bezier(.36,.12,.32,1)'

export class PrayerPageTransition extends Component<Props> {
  private frame = createRef<HTMLDivElement>()
  private animations: Animation[] = []
  private lastTurn = -Infinity

  getSnapshotBeforeUpdate(previous: Props): Snapshot | null {
    const { active, index, sessionId, edition, stepId, scroll } = this.props
    if (!active || !previous.active || sessionId !== previous.sessionId ||
        edition !== previous.edition || index === previous.index || stepId === previous.stepId) return null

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
          previous.edition !== this.props.edition || !this.props.active) this.clear()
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
    const milliseconds = reduced ? 115 : automatic || now - this.lastTurn < duration ? 360 : duration
    this.lastTurn = now
    const pivot = direction === 1 ? '7px center' : 'calc(100% - 7px) center'
    frame.dataset.turn = direction === 1 ? 'next' : 'previous'
    frame.dataset.motion = reduced ? 'fade' : 'leaf'
    viewport.scrollTop = 0
    frame.append(leaf)

    const outgoing = reduced
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [
          { transform: 'rotateY(0deg)', offset: 0 },
          { transform: `rotateY(${-direction * 34}deg)`, offset: .37 },
          { transform: `rotateY(${-direction * 91}deg)`, offset: .67 },
          { transform: `rotateY(${-direction * 151}deg)` },
        ]
    const entering = reduced
      ? [{ opacity: .45 }, { opacity: 1 }]
      : [
          { transform: `translateX(${direction * 2.5}%)`, opacity: .82 },
          { transform: 'translateX(0)', opacity: 1 },
        ]
    const options: KeyframeAnimationOptions = { duration: milliseconds, easing }
    const exit = leaf.animate(outgoing.map(keyframe => ({ ...keyframe, transformOrigin: pivot })), options)
    this.animations = [exit, incoming.animate(entering.map(keyframe => ({ ...keyframe, transformOrigin: pivot })), options)]
    if (!reduced) {
      const shadow = frame.querySelector<HTMLElement>('.prayer-turn-shadow')
      if (shadow) this.animations.push(shadow.animate([{opacity:0},{opacity:.62,offset:.48},{opacity:0}],options))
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
