import {Component, createRef, type ReactNode, type RefObject} from 'react'
import {PageFlip} from 'page-flip/dist/js/page-flip.module.js'
import './softPageFlip.css'

type Props = {
  children:ReactNode
  scroll:RefObject<HTMLDivElement|null>
  contentKey:string
  index:number
  edition:string
  active:boolean
  reduced:boolean
}
type Outgoing = {page:HTMLElement; forward:boolean}

function copyPage(scroller: HTMLElement, offset = scroller.scrollTop) {
  const page = document.createElement('div')
  page.className = 'soft-page-paper'
  page.dataset.density = 'soft'
  const text = scroller.firstElementChild?.cloneNode(true) as HTMLElement|undefined
  if (text) {
    text.removeAttribute('aria-live')
    text.style.transform = `translateY(${-offset}px)`
    page.append(text)
  }
  return page
}

export class SoftPageFlip extends Component<Props> {
  private overlay = createRef<HTMLDivElement>()
  private engine?: PageFlip
  private size = ''
  private turning = false
  private busy = false
  private fade?: Animation
  private timer?: number

  getSnapshotBeforeUpdate(old:Props):Outgoing|null {
    const {scroll,index,edition,contentKey,active} = this.props
    if (!scroll.current || !active || !old.active ||
        old.edition !== edition || old.index === index || old.contentKey === contentKey) return null
    return {page:copyPage(scroll.current),forward:index>old.index}
  }

  componentDidUpdate(old:Props, _state:unknown, outgoing:Outgoing|null) {
    const {scroll,index,reduced,edition} = this.props
    const overlay = this.overlay.current
    if (!scroll.current || !overlay) return
    if (index!==old.index || reduced!==old.reduced || edition!==old.edition) this.fade?.cancel()
    if (reduced) {
      this.reset()
      const page = scroll.current.firstElementChild
      if(outgoing && page instanceof HTMLElement) this.fade = page.animate([{opacity:.68},{opacity:1}],{duration:115,easing:'ease-out'})
      return
    }
    if (!this.props.active || edition!==old.edition || (index!==old.index && (this.turning || this.busy))) {
      this.reset()
      return
    }
    if (!outgoing) return
    const incoming = copyPage(scroll.current,0)
    const pages = outgoing.forward ? [outgoing.page,incoming] : [incoming,outgoing.page]
    const {clientWidth:width,clientHeight:height} = scroll.current
    const size = `${width}:${height}`
    if (!width || !height) return
    if (this.engine && size!==this.size) this.dispose()
    const show = () => {
      const engine = this.engine
      if (!engine || !this.turning) return
      overlay.dataset.orientation = engine.getOrientation()
      engine.turnToPage(outgoing.forward?0:1)
      if (outgoing.forward) engine.flipNext('top')
      else engine.flipPrev('top')
    }
    this.turning = true
    overlay.dataset.turn = outgoing.forward?'next':'previous'
    this.timer = window.setTimeout(()=>this.reset(),750)
    if (this.engine) {
      this.engine.updateFromHtml(pages)
      show()
      return
    }
    const host = document.createElement('div')
    overlay.append(host)
    this.size = size
    this.engine = new PageFlip(host,{
      width,height,size:'fixed',autoSize:false,usePortrait:true,flippingTime:580,
      showCover:false,useMouseEvents:false,drawShadow:true,maxShadowOpacity:.32,mobileScrollSupport:false,
    })
    this.engine.on('changeState', event=>{
      this.busy = event.data==='flipping'
      if(event.data==='read') this.reset()
    })
    this.engine.loadFromHTML(pages)
    // The engine timestamps animations from its own animation-frame clock.
    requestAnimationFrame(show)
  }

  private reset() {
    this.turning = false
    window.clearTimeout(this.timer)
    this.overlay.current?.removeAttribute('data-turn')
  }

  private dispose() {
    this.engine?.destroy()
    this.engine = undefined
  }

  componentWillUnmount() {
    this.reset()
    this.fade?.cancel()
    this.dispose()
  }

  render() {
    return <div className="prayer-turn">{this.props.children}<div ref={this.overlay} className="soft-page-overlay" aria-hidden="true" inert /></div>
  }
}
