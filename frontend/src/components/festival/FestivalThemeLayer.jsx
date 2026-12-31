import { useEffect, useState } from 'react'
import { get, extractList } from '../../api/client'
import { getFestivalPreset } from '../../config/festivalPresets'
import './festival-theme.css'

const particles = Array.from({ length: 16 }, (_, index) => ({
  left: `${(index * 37 + 11) % 100}%`,
  delay: `${(index * 0.83) % 8}s`,
  duration: `${6 + (index % 5) * 1.3}s`,
}))

export function useFestivalTheme() {
  const [theme, setTheme] = useState(null)

  useEffect(() => {
    let alive = true
    const load = async () => {
      if (import.meta.env.DEV && new URLSearchParams(window.location.search).get('festival_preview') === '1') {
        try {
          const preview = JSON.parse(sessionStorage.getItem('festival_theme_preview') || 'null')
          if (preview) { if (alive) setTheme(preview); return }
        } catch { /* Continue with active theme. */ }
      }
      try {
        const res = await get('/announcements/themes/active/')
        if (alive && res.ok) setTheme(extractList(res.data)[0] || null)
      } catch { if (alive) setTheme(null) }
    }
    load()
    const timer = window.setInterval(load, 5 * 60 * 1000)
    const onFocus = () => { if (document.visibilityState === 'visible') load() }
    document.addEventListener('visibilitychange', onFocus)
    return () => { alive = false; window.clearInterval(timer); document.removeEventListener('visibilitychange', onFocus) }
  }, [])

  return theme
}

export default function FestivalThemeLayer({ theme }) {
  if (!theme) return null
  const preset = getFestivalPreset(theme.preset)
  const effect = theme.effect || preset.effect
  return <>
    {theme.toran && <div className={`festival-toran festival-toran-${theme.toran_style === 'jasmine' ? 'jasmine' : 'marigold'}`} aria-hidden="true" />}
    <div className="festival-banner" role="status">
      {theme.artwork_url && <img src={theme.artwork_url} alt="" className="festival-banner-art" />}
      <span className="festival-banner-icon" aria-hidden="true">✿</span>
      <div><strong>{theme.name || preset.name}</strong><span>{theme.message || preset.message}</span></div>
      <span className="festival-banner-icon" aria-hidden="true">✿</span>
    </div>
    {effect === 'fireworks' && <div className="festival-fireworks" aria-hidden="true"><span /><span /><span /></div>}
    {effect !== 'none' && effect !== 'fireworks' && <div className={`festival-particles festival-effect-${effect}`} aria-hidden="true">
      {particles.map((particle, index) => <span key={index} style={{ '--left': particle.left, '--delay': particle.delay, '--duration': particle.duration }} />)}
    </div>}
  </>
}
