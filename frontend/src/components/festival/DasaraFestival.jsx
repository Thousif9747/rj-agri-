import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Sparkles, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { dasaraSale, saleDateLabel } from '../../config/dasaraSale'
import './dasara-festival.css'

const sessionKey = `festival-seen:${dasaraSale.id}:celebration-v2`
let seenInMemory = false
function hasSeen() {
  try { return seenInMemory || sessionStorage.getItem(sessionKey) === '1' } catch { return seenInMemory }
}
export default function DasaraFestival() {
  const { pathname, search } = useLocation()
  const { loading, user } = useAuth()
  const navigate = useNavigate()
  const dialog = useRef(null)
  const [now, setNow] = useState(Date.now)
  const [open, setOpen] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)
  const preview = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)
    && new URLSearchParams(search).get('dasara_preview') === '1'
  const eligible = (pathname === '/' || pathname === '/offers'
    || pathname === '/about' || pathname === '/contact' || /^\/products(?:\/|$)/.test(pathname))
    && user?.role !== 'DLV'
  const active = preview || (now >= Date.parse(dasaraSale.startsAt) && now < Date.parse(dasaraSale.endsAt))
  const visible = eligible && active && !loading
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  useEffect(() => {
    if (visible && (preview || !hasSeen())) setOpen(true)
    if (!visible) setOpen(false)
  }, [visible, preview])
  useEffect(() => {
    if (!open || !visible) return
    const element = dialog.current
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    element.showModal()
    document.body.style.overflow = 'hidden'
    if (!preview) {
      seenInMemory = true
      try { sessionStorage.setItem(sessionKey, '1') } catch { /* Restricted storage: memory fallback. */ }
    }
    return () => {
      element.close()
      document.body.style.overflow = previousOverflow
      if (previousFocus?.isConnected) previousFocus.focus()
    }
  }, [open, visible, preview])
  if (!visible) return null
  const dismiss = () => setOpen(false)
  return <>
    <section className="dasara-ribbon" aria-label="Dasara and Deepavali sale"><div className="dasara-ribbon-rangoli" aria-hidden="true" /><div className="dasara-ribbon-diya" aria-hidden="true"><span /><i /></div><div className="dasara-fireworks" aria-hidden="true"><i /><i /></div>
      <div className="dasara-ribbon-toran" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <span key={i} />)}</div>
      <p><Link to={dasaraSale.shopPath}><strong>Dasara &amp; Deepavali</strong><span aria-hidden="true"> • </span>CCTV Sale<span aria-hidden="true"> • </span><span className="dasara-ribbon-date">{saleDateLabel}</span></Link></p>
      <button onClick={() => navigate(dasaraSale.shopPath)}>Shop CCTV cameras <ArrowRight size={14} /></button>
    </section>
    <div className="dasara-atmosphere" aria-hidden="true">
      {Array.from({ length: 18 }, (_, index) => <i key={index} style={{ '--petal': index }} />)}
    </div>
    <dialog ref={dialog} className="dasara-dialog" aria-labelledby="dasara-title" aria-describedby="dasara-description"
      onCancel={event => { event.preventDefault(); dismiss() }}
      onClick={event => { if (event.target === event.currentTarget) {
        const bounds = event.currentTarget.getBoundingClientRect()
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dismiss()
      } }}>
      <article className="dasara-card">
        <button autoFocus className="dasara-close" aria-label="Close Dasara and Deepavali sale" onClick={dismiss}><X size={20} /></button>
        <div className="dasara-garland" aria-hidden="true">{Array.from({ length: 11 }, (_, i) => <span key={i} />)}</div>
        {dasaraSale.bannerImage && !imageFailed ? <><Link to={dasaraSale.shopPath} onClick={dismiss}><img className="dasara-banner" src={dasaraSale.bannerImage} alt={dasaraSale.bannerAlt} onError={() => setImageFailed(true)} /></Link><h1 id="dasara-title" className="sr-only">Dasara and Deepavali festive sale</h1></> :
          <div className="dasara-art"><div className="dasara-rangoli" aria-hidden="true" /><div className="dasara-toran" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <span key={i} />)}</div>
            <span className="dasara-brand">RJ AGRI MART</span>
            <span className="dasara-eyebrow"><Sparkles size={15} /> Light. Prosperity. New beginnings.</span>
            <h1 id="dasara-title">Shubha<br /><em>Dasara &amp;<br />Deepavali!</em></h1>
            <p className="dasara-sale-label">CCTV CAMERA FESTIVE SALE</p>
            <div className="dasara-dates"><span />{saleDateLabel.toUpperCase()} 2026 · 10 DAYS<span /></div>
            <div className="dasara-diyas" aria-hidden="true">{[0, 1, 2].map(i => <div className="dasara-lamp" key={i}><span /><i /></div>)}</div>
          </div>}
        <div className="dasara-content">
          <p id="dasara-description">May your celebrations glow with prosperity.<br />Celebrate the festive season with RJ Agri Mart.</p>
          <button className="dasara-shop" onClick={() => { dismiss(); navigate(dasaraSale.shopPath) }}>Shop CCTV cameras <ArrowRight size={18} /></button>
          <button className="dasara-later" onClick={dismiss}>Continue browsing</button>
        </div>
      </article>
    </dialog>
  </>
}





