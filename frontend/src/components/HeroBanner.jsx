import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'

const banners = [
  {
    id: 1,
    title: 'Premium Agricultural Products',
    subtitle: 'Farm-tested, farmer-approved solutions',
    cta: 'Shop Now',
    gradient: 'from-green-600 to-emerald-600',
    icon: '🌱'
  },
  {
    id: 2,
    title: 'Organic Fertilizers',
    subtitle: 'Boost your harvest naturally',
    cta: 'Explore Fertilizers',
    gradient: 'from-amber-600 to-yellow-600',
    icon: '🌾'
  },
  {
    id: 3,
    title: 'Modern Farm Equipment',
    subtitle: 'Make farming easier and more productive',
    cta: 'View Equipment',
    gradient: 'from-blue-600 to-cyan-600',
    icon: '🚜'
  },
  {
    id: 4,
    title: 'Fast Delivery',
    subtitle: 'Get your supplies within 48 hours',
    cta: 'Start Shopping',
    gradient: 'from-purple-600 to-pink-600',
    icon: '🚚'
  }
]

export default function HeroBanner() {
  const navigate = useNavigate()
  const [currentBanner, setCurrentBanner] = useState(0)
  const [autoplay, setAutoplay] = useState(true)

  useEffect(() => {
    if (!autoplay) return

    const interval = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % banners.length)
    }, 5000)

    return () => clearInterval(interval)
  }, [autoplay])

  const goToBanner = (index) => {
    setCurrentBanner(index)
    setAutoplay(false)
  }

  const banner = banners[currentBanner]

  return (
    <div className="relative w-full overflow-hidden bg-slate-900">
      {/* Banner Container */}
      <div className="relative h-64 md:h-96 lg:h-[28rem] w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentBanner}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className={`absolute inset-0 bg-gradient-to-r ${banner.gradient} flex items-center justify-between px-6 md:px-12 lg:px-16`}
          >
            {/* Left Content */}
            <motion.div
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="flex-1 text-white z-10"
            >
              <div className="text-4xl md:text-5xl lg:text-6xl mb-3">{banner.icon}</div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-2 leading-tight">{banner.title}</h1>
              <p className="text-base md:text-lg lg:text-xl text-white text-opacity-90 mb-6 max-w-lg">
                {banner.subtitle}
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/products')}
                className="bg-white text-green-600 hover:bg-green-50 font-bold py-3 px-8 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl inline-block"
              >
                {banner.cta}
              </motion.button>
            </motion.div>

            {/* Right Decorative Element */}
            <motion.div
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="hidden lg:flex flex-1 justify-end items-center"
            >
              <div className="text-9xl opacity-20">{banner.icon}</div>
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation Dots */}
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex gap-3 z-20">
          {banners.map((_, index) => (
            <motion.button
              key={index}
              onClick={() => goToBanner(index)}
              className={`rounded-full transition-all duration-300 ${
                index === currentBanner ? 'bg-white w-8 h-3' : 'bg-white bg-opacity-40 w-3 h-3 hover:bg-opacity-70'
              }`}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            />
          ))}
        </div>

        {/* Arrow Navigation */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => goToBanner((currentBanner - 1 + banners.length) % banners.length)}
          className="absolute left-4 top-1/2 transform -translate-y-1/2 z-20 bg-white bg-opacity-40 hover:bg-opacity-70 text-white p-2 rounded-full transition-all duration-300"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => goToBanner((currentBanner + 1) % banners.length)}
          className="absolute right-4 top-1/2 transform -translate-y-1/2 z-20 bg-white bg-opacity-40 hover:bg-opacity-70 text-white p-2 rounded-full transition-all duration-300"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </motion.button>
      </div>
    </div>
  )
}
