import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'

const categoryIcons = {
  seeds: '🌱',
  fertilizers: '🌾',
  pesticides: '🐛',
  'mulching sheets': '🟫',
  'drip irrigation': '💧',
  'shade nets': '🌐',
  'farm equipment': '🚜',
  'garden tools': '🔧',
  'pipes & fittings': '🔩',
  'plant nutrition': '🥗',
  'tools': '⚙️',
  'sprayers': '💨',
  'safety gear': '🦺',
  'soil': '🪨',
  'micronutrients': '🧪',
  'default': '📦'
}

export default function CategoryCard({ category }) {
  const navigate = useNavigate()

  const getIconForCategory = (name) => {
    const lower = name?.toLowerCase() || 'default'
    for (const [key, icon] of Object.entries(categoryIcons)) {
      if (lower.includes(key)) return icon
    }
    return categoryIcons.default
  }

  const icon = getIconForCategory(category.name)

  const handleClick = () => {
    navigate(`/products?category=${category.slug}`)
  }

  return (
    <motion.button
      whileHover={{ scale: 1.08, y: -4 }}
      whileTap={{ scale: 0.95 }}
      onClick={handleClick}
      className="group relative overflow-hidden rounded-2xl bg-white border-2 border-slate-200 hover:border-green-500 p-4 md:p-6 transition-all duration-300 hover:shadow-lg flex flex-col items-center justify-center min-h-32 md:min-h-40"
    >
      {/* Background Gradient on Hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-green-50 to-emerald-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10" />

      {/* Icon */}
      <div className="text-4xl md:text-5xl mb-3 group-hover:scale-125 transition-transform duration-300">
        {icon}
      </div>

      {/* Category Name */}
      <h3 className="font-bold text-slate-900 text-sm md:text-base text-center group-hover:text-green-700 transition-colors line-clamp-2">
        {category.name}
      </h3>

      {/* Product Count (if available) */}
      {category.product_count && (
        <p className="text-xs text-slate-500 mt-2 group-hover:text-green-600 transition-colors">
          {category.product_count} products
        </p>
      )}

      {/* Arrow indicator on hover */}
      <div className="absolute bottom-2 right-2 text-green-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </motion.button>
  )
}
