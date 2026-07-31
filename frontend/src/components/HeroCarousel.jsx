import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'

export default function HeroCarousel({ slides }) {
  const [current, setCurrent] = useState(0)
  const reduceMotion = useReducedMotion()
  const safeSlides = Array.isArray(slides) ? slides.filter(slide => slide?.image) : []
  const slideCount = safeSlides.length

  useEffect(() => {
    setCurrent(0)
  }, [slides])

  useEffect(() => {
    if (slideCount <= 1 || reduceMotion) return undefined
    const timer = setInterval(() => {
      setCurrent(previous => (previous + 1) % slideCount)
    }, 5000)
    return () => clearInterval(timer)
  }, [slideCount, reduceMotion])

  if (!slideCount) return null

  const activeSlide = safeSlides[current] || safeSlides[0]
  const rawDestination = activeSlide.link?.trim() || '/products'
  const isExternalLink = /^https?:\/\//i.test(rawDestination)
  const destination = isExternalLink || rawDestination.startsWith('/') ? rawDestination : '/products'
  const hasTitle = Boolean(activeSlide.headline?.trim())
  const hasSubtext = Boolean(activeSlide.subtext?.trim())
  const ctaClasses = [
    'inline-flex min-h-11 items-center justify-center rounded-lg bg-green-600',
    'px-5 py-2.5 text-sm font-black text-white shadow-lg shadow-black/20',
    'transition-colors hover:bg-green-700 focus-visible:outline-none',
    'focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2',
    'focus-visible:ring-offset-black/70 md:px-8 md:py-3.5 md:text-base',
  ].join(' ')
  const cta = isExternalLink ? (
    <a href={destination} className={ctaClasses} target="_blank" rel="noopener noreferrer">
      Shop Now
    </a>
  ) : (
    <Link to={destination} className={ctaClasses}>
      Shop Now
    </Link>
  )

  const contentMotion = reduceMotion
    ? {}
    : { initial: { y: 12, opacity: 0 }, animate: { y: 0, opacity: 1 } }

  return (
    <section
      aria-label="Featured promotions"
      className="relative h-[clamp(270px,78vw,335px)] w-full max-w-full overflow-hidden bg-slate-900 md:h-[450px] lg:h-[550px]"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.article
          key={activeSlide.id || current}
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.45 }}
          className="absolute inset-0"
        >
          <img
            src={activeSlide.image}
            alt={hasTitle ? activeSlide.headline : 'RJ Agri Mart featured promotion'}
            style={{ objectPosition: activeSlide.objectPosition || '50% 50%' }}
            className="absolute inset-0 h-full w-full object-cover"
          />

          {/* Mobile uses a localized lower safe-zone; desktop retains the broad left scrim. */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 via-55% to-transparent md:bg-gradient-to-r md:from-black/75 md:via-black/35 md:to-transparent" />

          <div className="relative mx-auto flex h-full w-full max-w-7xl items-end px-4 pb-5 pt-14 min-[390px]:px-5 min-[390px]:pb-6 md:items-center md:px-12 md:pb-10 md:pt-10">
            <div className="w-full min-w-0 max-w-[min(30rem,92%)] md:max-w-2xl">
              {activeSlide.tag && (
                <motion.span
                  {...contentMotion}
                  transition={{ duration: 0.3 }}
                  className="mb-2 inline-flex max-w-full rounded bg-yellow-400 px-2 py-1 text-[9px] font-black uppercase leading-none tracking-wide text-green-950 md:mb-4 md:text-[10px]"
                >
                  {activeSlide.tag}
                </motion.span>
              )}

              {hasTitle && (
                <motion.h2
                  {...contentMotion}
                  transition={{ duration: 0.35, delay: reduceMotion ? 0 : 0.08 }}
                  className="mb-1.5 line-clamp-3 max-w-full break-words text-[clamp(1.3rem,7vw,1.8rem)] font-black uppercase leading-[1.03] text-white [overflow-wrap:anywhere] min-[390px]:line-clamp-2 md:mb-4 md:text-5xl md:normal-case lg:text-6xl"
                >
                  {activeSlide.headline}
                </motion.h2>
              )}

              {hasSubtext && (
                <motion.p
                  {...contentMotion}
                  transition={{ duration: 0.35, delay: reduceMotion ? 0 : 0.14 }}
                  className="mb-3 line-clamp-2 max-w-[30rem] text-xs font-semibold leading-snug text-white/90 md:mb-6 md:text-lg"
                >
                  {activeSlide.subtext}
                </motion.p>
              )}

              <motion.div
                {...contentMotion}
                transition={{ duration: 0.35, delay: reduceMotion ? 0 : 0.2 }}
                className="w-fit max-w-full"
              >
                {cta}
              </motion.div>
            </div>
          </div>
        </motion.article>
      </AnimatePresence>

      {slideCount > 1 && (
        <div className="absolute right-4 top-4 z-10 flex items-center gap-2 rounded-full bg-black/35 px-2.5 py-2 backdrop-blur-sm md:bottom-6 md:left-1/2 md:right-auto md:top-auto md:-translate-x-1/2">
          {safeSlides.map((slide, index) => (
            <button
              key={slide.id || index}
              type="button"
              onClick={() => setCurrent(index)}
              aria-label={`Show promotion ${index + 1}`}
              aria-current={index === current ? 'true' : undefined}
              className={`h-2 rounded-full transition-[width,background-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 ${
                index === current ? 'w-7 bg-yellow-400' : 'w-2 bg-white/60 hover:bg-white'
              }`}
            />
          ))}
        </div>
      )}
    </section>
  )
}
