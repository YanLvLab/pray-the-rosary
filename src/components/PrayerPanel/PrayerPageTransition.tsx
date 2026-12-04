import { Component, createRef, type ReactNode, type RefObject } from 'react'

type Props = {
  children: ReactNode
  scroll: RefObject<HTMLDivElement | null>
  stepId: string
  index: number
  sessionId: string
  edition: string
  active: boolean
  reduced: boolean
}

type Snapshot = { leaf: HTMLElement; direction: 1 | -1 }

const duration = 490
const easing = 'cubic-bezier(.24,.62,.27,1)'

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
    leaf.append(content)
    const padding = getComputedStyle(viewport)
    leaf.style.padding = padding.padding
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
    const { reduced } = this.props
    const now = performance.now()
    const milliseconds = reduced ? 115 : now - this.lastTurn < duration ? 285 : duration
    this.lastTurn = now
    const pivot = direction === 1 ? 'left center' : 'right center'
    frame.dataset.turn = direction === 1 ? 'next' : 'previous'
    frame.dataset.motion = reduced ? 'fade' : 'leaf'
    viewport.scrollTop = 0
    frame.append(leaf)

    const outgoing = reduced
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [
          { transform: 'translateX(0) rotateY(0deg)', opacity: 1, offset: 0 },
          { transform: `translateX(${-direction * 9}%) rotateY(${direction * 30}deg)`, opacity: 1, offset: .52 },
          { transform: `translateX(${-direction * 28}%) rotateY(${direction * 49}deg)`, opacity: .97, offset: .91 },
          { transform: `translateX(${-direction * 38}%) rotateY(${direction * 57}deg)`, opacity: 0 },
        ]
    const entering = reduced
      ? [{ opacity: .45 }, { opacity: 1 }]
      : [
          { transform: `translateX(${direction * 8}%) rotateY(${-direction * 20}deg)`, opacity: .63 },
          { transform: 'translateX(0) rotateY(0deg)', opacity: 1 },
        ]
    const options: KeyframeAnimationOptions = { duration: milliseconds, easing }
    const exit = leaf.animate(outgoing.map(keyframe => ({ ...keyframe, transformOrigin: pivot })), options)
    this.animations = [exit, incoming.animate(entering.map(keyframe => ({ ...keyframe, transformOrigin: pivot })), options)]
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
    return <div className="prayer-turn" ref={this.frame}>{this.props.children}</div>
  }
}
