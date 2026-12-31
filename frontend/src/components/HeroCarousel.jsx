import { useState, useEffect, useCallback } from 'react'
import { ArrowRight, Play, Pause } from 'lucide-react'

export default function HeroCarousel({ slides = [] }) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [touchStart, setTouchStart] = useState(null)
  const [touchEnd, setTouchEnd] = useState(null)

  const minSwipeDistance = 50

  useEffect(() => {
    if (!playing || slides.length === 0) return
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [playing, slides.length])

  const next = () => setIndex((i) => (i + 1) % slides.length)
  const prev = () => setIndex((i) => (i - 1 + slides.length) % slides.length)
  const goTo = (i) => setIndex(i)

  const onTouchStart = (e) => {
    setTouchEnd(null)
    setTouchStart(e.touches[0].clientX)
  }

  const onTouchMove = (e) => {
    setTouchEnd(e.touches[0].clientX)
  }

  const onTouchEnd = useCallback(() => {
    if (!touchStart || !touchEnd) return
    const distance = touchStart - touchEnd
    if (distance > minSwipeDistance) next()
    else if (distance < -minSwipeDistance) prev()
    setTouchStart(null)
    setTouchEnd(null)
  }, [touchStart, touchEnd, next, prev])

  if (slides.length === 0) return null

  const slide = slides[index]

  return (
    <section className="relative w-full overflow-hidden rounded-[var(--radius-banner)] border border-[#E5E7EB] bg-white shadow-card">
      {/* Hero image / banner */}
      <div className={`relative w-full ${slide?.isAdvertisement ? 'aspect-[2.7/1] bg-[#EAF5E3]' : 'h-[200px] md:h-[320px]'}`}
        onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}>
        {slide?.image ? (
          <img
            src={slide.image}
            alt={slide.headline || 'Hero banner'}
            className={`w-full h-full ${slide?.isAdvertisement ? 'object-contain' : 'object-cover'}`}
            style={slide?.isAdvertisement ? undefined : { objectPosition: slide.objectPosition || 'center' }}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-[#EAF5E3] flex items-center justify-center">
            <span className="text-[#647067] text-sm">Banner image</span>
          </div>
        )}
        {!slide?.isAdvertisement && <>
        <div className="absolute inset-0 bg-gradient-to-t from-[#064B20]/70 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-end p-4 md:p-6">
          {slide?.tag && (
            <span className="mb-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#087F08]/10 text-[#087F08] text-[10px] font-black uppercase tracking-wider">
              {slide.tag}
            </span>
          )}
          {slide?.headline && (
            <h2 className="text-white font-black text-lg md:text-2xl leading-tight drop-shadow-md">
              {slide.headline}
            </h2>
          )}
          {slide?.subtext && (
            <p className="mt-1 text-white/90 text-sm md:text-base line-clamp-2 drop-shadow-sm">
              {slide.subtext}
            </p>
          )}
          {slide?.link && (
            <button
              onClick={() => window.location.assign(slide.link)}
              className="mt-3 inline-flex items-center gap-2 px-5 py-2.5 rounded-[var(--radius-button)] bg-[#FF6B00] text-white text-xs font-bold tracking-tight hover:bg-[#E85D04] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00] focus-visible:ring-offset-2"
            >
              Shop Now <ArrowRight width={14} height={14} />
            </button>
          )}
        </div>
        </>}
        {slide?.isAdvertisement && slide.link && (
          <a href={slide.link} className="absolute inset-0" aria-label={`Open ${slide.headline}`} />
        )}
        {playing && slides.length > 1 && (
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur text-white transition-colors ${slide?.isAdvertisement ? 'bg-[#064B20]/50 hover:bg-[#064B20]/70' : 'bg-white/20 hover:bg-white/30'}`}
            aria-label={playing ? 'Pause carousel' : 'Resume carousel'}
          >
            {playing ? <Pause width={16} height={16} /> : <Play width={16} height={16} />}
          </button>
        )}
      </div>

      {/* Pagination dots */}
      {slides.length > 1 && (
        <div className="flex justify-center gap-2 px-4 py-3">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                i === index ? 'bg-[#087F08] w-6' : 'bg-[#E5E7EB]'
              }`}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      )}

    </section>
  )
}
