import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const testimonials = [
  {
    id: 1,
    name: 'Rajesh Kumar',
    location: 'Maharashtra',
    rating: 5,
    text: 'RJ Agri Mart has revolutionized how I buy farm inputs. Quality products, fast delivery, and excellent customer service. Highly recommended!',
    crop: 'Tomato Farmer'
  },
  {
    id: 2,
    name: 'Priya Singh',
    location: 'Rajasthan',
    rating: 5,
    text: 'The organic fertilizers from RJ Agri Mart have significantly improved my crop yield. Great prices and authentic products!',
    crop: 'Cotton Farmer'
  },
  {
    id: 3,
    name: 'Harish Patel',
    location: 'Gujarat',
    rating: 4,
    text: 'Best platform for agricultural supplies. Their expert support team helped me choose the right pesticides for my crops.',
    crop: 'Chilli Farmer'
  },
  {
    id: 4,
    name: 'Deepak Singh',
    location: 'Punjab',
    rating: 5,
    text: 'RJ Agri Mart offers unbeatable prices on farm equipment. Saved a lot of money this season!',
    crop: 'Rice Farmer'
  },
  {
    id: 5,
    name: 'Savitri Devi',
    location: 'Karnataka',
    rating: 5,
    text: 'From seeds to fertilizers, everything is available here. Makes farming easier and more profitable.',
    crop: 'Mixed Crops'
  }
]

export default function TestimonialCarousel() {
  const [current, setCurrent] = useState(0)
  const [autoplay, setAutoplay] = useState(true)

  useEffect(() => {
    if (!autoplay) return

    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % testimonials.length)
    }, 6000)

    return () => clearInterval(interval)
  }, [autoplay])

  const goToTestimonial = (index) => {
    setCurrent(index)
    setAutoplay(false)
  }

  const testimonial = testimonials[current]

  return (
    <div className="relative w-full">
      {/* Main Testimonial */}
      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-3xl p-8 md:p-12 border-2 border-green-100 min-h-80 flex flex-col justify-between">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            {/* Testimonial Content */}
            <div>
              {/* Stars */}
              <div className="flex gap-1 mb-4">
                {Array.from({ length: testimonial.rating }).map((_, i) => (
                  <svg key={i} className="w-5 h-5 text-yellow-400 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                ))}
              </div>

              {/* Quote */}
              <p className="text-lg md:text-2xl font-medium text-slate-800 mb-6 italic">
                "{testimonial.text}"
              </p>
            </div>

            {/* Author Info */}
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white text-2xl font-bold">
                {testimonial.name.charAt(0)}{testimonial.name.split(' ')[1]?.charAt(0) || ''}
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-lg">{testimonial.name}</h4>
                <p className="text-green-600 font-semibold text-sm">{testimonial.crop}</p>
                <p className="text-slate-600 text-sm">📍 {testimonial.location}</p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation Dots */}
      <div className="flex justify-center gap-3 mt-8">
        {testimonials.map((_, index) => (
          <motion.button
            key={index}
            onClick={() => goToTestimonial(index)}
            className={`rounded-full transition-all duration-300 ${
              index === current ? 'bg-green-600 w-8 h-3' : 'bg-slate-300 w-3 h-3 hover:bg-slate-400'
            }`}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          />
        ))}
      </div>

      {/* Previous/Next Buttons */}
      <div className="flex justify-between items-center mt-6">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => goToTestimonial((current - 1 + testimonials.length) % testimonials.length)}
          className="bg-white border-2 border-slate-200 hover:border-green-600 text-slate-900 hover:text-green-600 p-3 rounded-full transition-all duration-300"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </motion.button>

        <div className="text-center text-slate-600 font-semibold">
          {current + 1} / {testimonials.length}
        </div>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => goToTestimonial((current + 1) % testimonials.length)}
          className="bg-white border-2 border-slate-200 hover:border-green-600 text-slate-900 hover:text-green-600 p-3 rounded-full transition-all duration-300"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </motion.button>
      </div>
    </div>
  )
}
