import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

export default function ShopByCategory({ title, items, seeAllLink }) {
  return (
    <section className="py-12 px-4 md:px-10 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight uppercase">
          {title}
        </h2>
        {seeAllLink && (
          <Link to={seeAllLink} className="text-green-600 text-sm font-bold hover:underline uppercase tracking-wider">
            View All →
          </Link>
        )}
      </div>

      <div className="flex gap-6 md:gap-10 overflow-x-auto no-scrollbar pb-4 snap-x">
        {items.map((item, idx) => (
          <motion.div
            key={item.name}
            whileHover={{ scale: 1.05 }}
            className="flex flex-col items-center shrink-0 snap-start group cursor-pointer"
          >
            <Link to={`/products?search=${item.name.toLowerCase()}`} className="flex flex-col items-center">
              <div className="w-20 h-20 md:w-28 md:h-28 rounded-full overflow-hidden bg-slate-100 border-4 border-white shadow-md group-hover:border-green-500 transition-all duration-300">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-3xl bg-slate-50">
                    {item.icon || '🌿'}
                  </div>
                )}
              </div>
              <span className="mt-3 text-[12px] md:text-sm font-bold text-slate-700 group-hover:text-green-700 transition-colors uppercase tracking-tight">
                {item.name}
              </span>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
