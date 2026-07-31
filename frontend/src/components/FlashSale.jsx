import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import ProductCard from './ProductCard'

export default function FlashSale({ products }) {
  const navigate = useNavigate()
  const [timeLeft, setTimeLeft] = useState({ hours: 12, minutes: 45, seconds: 30 })

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 }
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 }
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 }
        return prev
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  if (!products || products.length === 0) return null

  return (
    <div className="bg-red-50 py-12 px-4 md:px-8 -mx-4 md:-mx-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-red-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2">
              <span className="text-xl">⚡</span> FLASH SALE
            </div>
            <div className="flex gap-2 text-slate-900 font-bold">
              <span className="bg-white px-2 py-1 rounded border border-red-200">{String(timeLeft.hours).padStart(2, '0')}h</span>
              <span className="bg-white px-2 py-1 rounded border border-red-200">{String(timeLeft.minutes).padStart(2, '0')}m</span>
              <span className="bg-white px-2 py-1 rounded border border-red-200">{String(timeLeft.seconds).padStart(2, '0')}s</span>
            </div>
          </div>
          <button onClick={() => navigate('/products')} className="text-red-600 font-bold hover:underline">
            View All Deals →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.slice(0, 4).map(product => (
            <div key={product.id} className="relative">
              <ProductCard product={product} />
              <div className="mt-2 px-1">
                <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1">
                  <span>SOLD: 65%</span>
                  <span>12 ITEMS LEFT</span>
                </div>
                <div className="w-full h-1.5 bg-red-100 rounded-full overflow-hidden">
                  <div className="w-[65%] h-full bg-red-600 rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
