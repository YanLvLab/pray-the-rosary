import React, {lazy,Suspense} from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/main.css'
import './styles/spatial.css'
import './styles/editorial.css'
import './styles/living.css'
import './styles/cathedral.css'
import './styles/sanctuary.css'
import './styles/appearance.css'
import './styles/mobilePrayer.css'
const Lab = import.meta.env.VITE_PAGEFLIP_LAB === '1'
  ? lazy(()=>import('./dev/PageFlipLab/PageFlipLab')) : null
ReactDOM.createRoot(document.getElementById('root')!).render(
  Lab && new URLSearchParams(location.search).has('pageflip-lab') ? <Suspense fallback={null}><Lab/></Suspense> : <React.StrictMode><App /></React.StrictMode>,
)
