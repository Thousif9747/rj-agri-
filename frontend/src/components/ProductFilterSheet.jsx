import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

export default function ProductFilterSheet({ open, onClose, categories = [], selectedCategory, onApply }) {
  const [category, setCategory] = useState(selectedCategory || '')
  const [maxPrice, setMaxPrice] = useState(20000)
  const [minPrice, setMinPrice] = useState(0)

  const handleReset = () => {
    setCategory('')
    setMaxPrice(20000)
    setMinPrice(0)
  }

  const handleApply = () => {
    onApply({ category, min_price: minPrice, max_price: maxPrice })
    onClose()
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/40 lg:hidden"
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="fixed inset-x-0 bottom-0 z-50 bg-white rounded-t-[var(--radius-xl)] max-h-[85dvh] overflow-y-auto lg:hidden flex flex-col"
            style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
          >
            <div className="flex items-center justify-between px-4 py-4 border-b border-[#E5E7EB] sticky top-0 bg-white z-10">
              <h3 className="font-extrabold text-[#17251C]">Filters</h3>
              <button onClick={handleReset} className="text-xs font-bold text-[#FF6B00]">Reset</button>
            </div>

            <div className="p-4 space-y-6 flex-1">
              {/* Categories */}
              <div>
                <h4 className="text-xs font-extrabold text-[#17251C] uppercase tracking-wider mb-3">Category</h4>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setCategory('')}
                    className={`px-3 py-2 rounded-full text-xs font-bold ${!category ? 'bg-[#087F08] text-white' : 'bg-[#F0FDF4] text-[#17251C] border border-[#E5E7EB]'}`}
                  >
                    All
                  </button>
                  {categories.filter(c => c.is_active !== false).map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setCategory(cat.slug)}
                      className={`px-3 py-2 rounded-full text-xs font-bold ${category === cat.slug ? 'bg-[#087F08] text-white' : 'bg-[#F0FDF4] text-[#17251C] border border-[#E5E7EB]'}`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div>
                <h4 className="text-xs font-extrabold text-[#17251C] uppercase tracking-wider mb-3">Price Range</h4>
                <input
                  type="range"
                  min="0"
                  max="20000"
                  step="100"
                  value={maxPrice}
                  onChange={e => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-[#087F08]"
                />
                <div className="flex justify-between text-xs font-bold text-[#647067] mt-2">
                  <span>₹{minPrice}</span>
                  <span>₹{maxPrice}</span>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-[#E5E7EB]">
              <button onClick={handleApply} className="btn-orange w-full">
                Apply Filters
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
