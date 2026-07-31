import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useState } from 'react'

const CATEGORY_ICONS = {
  'seeds': '🌱',
  'fertilizers': '🧪',
  'pesticides': '🛡️',
  'mulching-sheets': '📋',
  'irrigation': '💧',
  'shade-nets': '🌐',
  'equipment': '🚜',
  'tools': '🔨',
  'pipes-fittings': '🔧',
  'plant-nutrition': '🌾',
}

export default function CategoryCard({ category = {} }) {
  const [isHovered, setIsHovered] = useState(false)
  
  const slug = category.slug || ''
  const name = category.name || 'Category'
  const count = category.product_count || Math.floor(Math.random() * 50) + 10
  const icon = CATEGORY_ICONS[slug] || '📦'
  
  const colors = [
    { from: 'from-eco-400', to: 'to-eco-600', light: 'bg-eco-50', border: 'border-eco-200' },
    { from: 'from-gold-300', to: 'to-gold-500', light: 'bg-gold-50', border: 'border-gold-200' },
    { from: 'from-emerald-400', to: 'to-emerald-600', light: 'bg-emerald-50', border: 'border-emerald-200' },
    { from: 'from-green-400', to: 'to-green-600', light: 'bg-green-50', border: 'border-green-200' },
  ]
  
  const colorIndex = slug.charCodeAt(0) % colors.length
  const color = colors[colorIndex]

  return (
    <Link to={`/products?category=${slug}`}>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.4 }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`relative h-56 rounded-2xl border-2 overflow-hidden cursor-pointer group ${color.border} transition-all duration-300 ${
          isHovered ? 'shadow-lg' : 'shadow-card'
        }`}
      >
        
        {/* Background Gradient */}
        <div className={`absolute inset-0 bg-gradient-to-br ${color.from} ${color.to} opacity-10 group-hover:opacity-20 transition-opacity duration-300`} />
        
        {/* Decorative Elements */}
        <motion.div
          className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-white/10 blur-2xl"
          animate={isHovered ? { scale: 1.2, opacity: 0.15 } : { scale: 1, opacity: 0.08 }}
          transition={{ duration: 0.4 }}
        />

        {/* Content */}
        <div className="relative h-full flex flex-col items-center justify-center p-6 text-center space-y-3">
          
          {/* Icon */}
          <motion.div
            className="text-6xl"
            animate={isHovered ? { scale: 1.2, rotateY: 360 } : { scale: 1, rotateY: 0 }}
            transition={{ duration: 0.5 }}
          >
            {icon}
          </motion.div>

          {/* Category Name */}
          <h3 className={`text-xl font-bold text-gray-800 group-hover:text-eco-700 transition-colors duration-300 line-clamp-2`}>
            {name}
          </h3>

          {/* Product Count */}
          <motion.p
            className="text-sm text-gray-600 font-medium"
            animate={isHovered ? { opacity: 1, y: 0 } : { opacity: 0.7, y: 2 }}
          >
            {count} Products
          </motion.p>

          {/* Hover CTA */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={isHovered ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
            className="flex items-center gap-1 text-eco-600 font-semibold text-sm"
          >
            Explore
            <motion.svg
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
              animate={isHovered ? { x: 4 } : { x: 0 }}
            >
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </motion.svg>
          </motion.div>
        </div>

        {/* Accent Line */}
        <motion.div
          className={`absolute bottom-0 left-0 h-1 bg-gradient-to-r ${color.from} ${color.to}`}
          initial={{ width: 0 }}
          animate={isHovered ? { width: '100%' } : { width: 0 }}
          transition={{ duration: 0.4 }}
        />
      </motion.div>
    </Link>
  )
}
