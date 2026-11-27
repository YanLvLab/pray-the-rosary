import {Component,type ReactNode} from 'react'
import type {Locale} from '../../types/content'
import {polishCopy} from '../../i18n/polish'

export function ScenePlaceholder({locale,failed=false}:{locale:Locale;failed?:boolean}){
  const t=polishCopy[locale]
  return <div className="scene-shell scene-placeholder" role={failed?'alert':'status'}>
    <div>{failed?t.sceneError:t.loading}
      {failed&&<div><button type="button" className="devotion-button" onClick={()=>location.reload()}>{t.retry}</button></div>}
    </div>
  </div>
}
export class SceneBoundary extends Component<{locale:Locale;children:ReactNode},{failed:boolean}>{
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  render(){return this.state.failed?<ScenePlaceholder locale={this.props.locale} failed/>:this.props.children}
}
