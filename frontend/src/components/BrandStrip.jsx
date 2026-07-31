import { motion } from 'framer-motion'

export default function BrandStrip({ brands }) {
  return (
    <section className="py-12 bg-slate-50 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 md:px-10 mb-8">
        <h2 className="text-xl font-black text-slate-900 tracking-tight uppercase">Top Brands</h2>
      </div>
      <div className="flex gap-6 overflow-x-auto no-scrollbar px-4 md:px-10 pb-4">
        {brands.map((brand, idx) => (
          <motion.div
            key={idx}
            whileHover={{ y: -5 }}
            className="min-w-[140px] md:min-w-[180px] h-24 bg-white rounded-xl border border-slate-100 flex items-center justify-center p-6 shadow-sm hover:shadow-md transition-all grayscale hover:grayscale-0"
          >
            {brand.image ? (
              <img src={brand.image} alt="Brand" className="max-w-full max-h-full object-contain" />
            ) : (
              <span className="font-black text-slate-300 text-lg uppercase tracking-tighter">{brand.name}</span>
            )}
          </motion.div>
        ))}
      </div>
    </section>
  )
}
