declare module 'page-flip/dist/js/page-flip.module.js' {
  type Options = {
    width:number; height:number; size:'fixed'; autoSize:boolean; usePortrait:boolean;
    flippingTime:number; showCover:boolean; useMouseEvents:boolean; drawShadow:boolean;
    maxShadowOpacity:number; mobileScrollSupport:boolean;
  }
  export class PageFlip {
    constructor(host: HTMLElement, options: Options)
    loadFromHTML(pages: HTMLElement[]): void
    updateFromHtml(pages: HTMLElement[]): void
    turnToPage(index: number): void
    flipNext(corner: 'top' | 'bottom'): void
    flipPrev(corner: 'top' | 'bottom'): void
    on(event: 'changeState', handler: (event: {data: string}) => void): void
    destroy(): void
    getOrientation(): 'portrait' | 'landscape'
  }
}
