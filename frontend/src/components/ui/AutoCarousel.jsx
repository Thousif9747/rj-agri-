import { useEffect, useState } from 'react'

export default function AutoCarousel({
  slides = [],
  renderSlide,
  interval = 4500,
  autoPlay = true,
  className = '',
  viewportClassName = '',
  slideClassName = '',
  showControls = true,
  showDots = true,
}) {
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    if (activeIndex >= slides.length) {
      setActiveIndex(0)
    }
  }, [activeIndex, slides.length])

  useEffect(() => {
    if (!autoPlay || slides.length <= 1) return undefined
    const timer = setInterval(() => {
      setActiveIndex(prev => (prev + 1) % slides.length)
    }, interval)
    return () => clearInterval(timer)
  }, [autoPlay, slides.length, interval])

  if (!slides.length) {
    return null
  }

  const goTo = index => {
    const nextIndex = (index + slides.length) % slides.length
    setActiveIndex(nextIndex)
  }

  return (
    <div className={`relative ${className}`}>
      <div className={`overflow-hidden ${viewportClassName}`}>
        <div
          className="flex h-full transition-transform duration-700 ease-out"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {slides.map((slide, index) => (
            <div key={slide.id || slide.slug || slide.image_url || slide || index} className={`shrink-0 w-full ${slideClassName}`}>
              {renderSlide(slide, index, index === activeIndex)}
            </div>
          ))}
        </div>
      </div>

      {showControls && slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => goTo(activeIndex - 1)}
            className="absolute left-3 top-1/2 -translate-y-1/2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-eco-900 shadow-lg ring-1 ring-black/5 hover:bg-white transition-colors"
            aria-label="Previous slide"
          >
            <span className="text-2xl leading-none">&lsaquo;</span>
          </button>
          <button
            type="button"
            onClick={() => goTo(activeIndex + 1)}
            className="absolute right-3 top-1/2 -translate-y-1/2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-eco-900 shadow-lg ring-1 ring-black/5 hover:bg-white transition-colors"
            aria-label="Next slide"
          >
            <span className="text-2xl leading-none">&rsaquo;</span>
          </button>
        </>
      )}

      {showDots && slides.length > 1 && (
        <div className="mt-4 flex items-center justify-center gap-2">
          {slides.map((slide, index) => (
            <button
              key={slide.id || slide.slug || slide.image_url || `dot-${index}`}
              type="button"
              onClick={() => goTo(index)}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                index === activeIndex ? 'w-8 bg-primary-500' : 'w-2.5 bg-black/15 hover:bg-black/25'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
