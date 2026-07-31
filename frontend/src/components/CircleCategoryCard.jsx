import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { getCategoryImage } from '../utils/catalogPresentation'

const categoryIcons = {
  'Seeds': '🌱',
  'Crop Protection': '🛡️',
  'Crop Nutrition': '🧪',
  'Farm Machinery': '🚜',
  'Garden & Pellets': '🏡',
  'Irrigation': '💧',
  'Animal Husbandry': '🐄',
  'Post Harvest': '📦'
}

export default function CircleCategoryCard({ category }) {
  const navigate = useNavigate()
  const icon = categoryIcons[category.name] || '📦'
  const image = getCategoryImage(category)

  return (
    <motion.div
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.95 }}
      onClick={() => navigate(`/products?category=${category.slug}`)}
      className="flex flex-col items-center cursor-pointer group"
    >
      <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-slate-50 border-2 border-slate-100 flex items-center justify-center text-3xl md:text-4xl group-hover:border-green-500 group-hover:bg-white group-hover:shadow-md transition-all duration-300 mb-3 overflow-hidden">
        {image ? (
          <img src={image} alt={category.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
        ) : (
          <span>{icon}</span>
        )}
      </div>
      <h3 className="text-xs md:text-sm font-semibold text-slate-800 text-center group-hover:text-green-600 transition-colors line-clamp-2 px-1">
        {category.name}
      </h3>
    </motion.div>
  )
}
