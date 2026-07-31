import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { getCategoryImage } from '../utils/catalogPresentation'

export default function CategoryQuickLinks({ categories }) {
  return (
    <section className="py-10 px-4 md:px-10 max-w-7xl mx-auto">
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-y-8 gap-x-4">
        {categories.map((cat, idx) => {
          const image = getCategoryImage(cat)
          return (
          <motion.div
            key={cat.id || cat.slug || cat.label}
            whileHover={{ y: -5 }}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.05 }}
            viewport={{ once: true }}
            className="flex flex-col items-center group cursor-pointer"
          >
            <Link to={`/products?category=${cat.slug}`} className="flex flex-col items-center">
              <div 
                className={`w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center text-3xl mb-3 shadow-sm border border-slate-100 group-hover:shadow-md group-hover:border-green-400 transition-all overflow-hidden ${cat.bgColor || 'bg-slate-50'}`}
              >
                {image ? (
                  <img src={image} alt={cat.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                  <span>{cat.icon}</span>
                )}
              </div>
              <span className="text-[11px] md:text-[13px] font-bold text-slate-800 text-center leading-tight group-hover:text-green-700 transition-colors">
                {cat.label}
              </span>
            </Link>
          </motion.div>
          )
        })}
      </div>
    </section>
  )
}
