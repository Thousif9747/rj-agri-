import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useRef } from 'react'
import ProductImage from './product/ProductImage'
import { formatAmount, getDiscountPercent, getProductMrp, getProductPrice } from '../utils/catalogPresentation'
import { useCart } from '../context/CartContext'
import { useLanguage } from '../context/LanguageContext'

export default function RankedProductCarousel({ title, subtitle, icon, products }) {
  const scrollRef = useRef(null)
  const { addItem } = useCart()
  const { t } = useLanguage()

  const addToCart = (product) => {
    const variants = (Array.isArray(product.variants) ? product.variants : [])
      .filter(variant => variant?.is_active !== false && variant?.is_available !== false)
    const defaultVariant = variants.find(variant => variant.is_default) || variants[0] || null
    addItem(product, 1, defaultVariant)
  }

  const scroll = (direction) => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth
      scrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' })
    }
  }

  return (
    <section className="py-12 px-4 md:px-10 max-w-7xl mx-auto overflow-hidden">
      <div className="flex justify-between items-end mb-8">
        <div className="flex gap-4 items-center">
          <div className="text-4xl bg-yellow-400 p-2 rounded-xl">{icon}</div>
          <div>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tighter uppercase">{title}</h2>
            <p className="text-slate-500 text-sm font-bold uppercase tracking-widest">{subtitle}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => scroll('left')} className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-colors shadow-sm">←</button>
          <button onClick={() => scroll('right')} className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-colors shadow-sm">→</button>
        </div>
      </div>

      <div 
        ref={scrollRef}
        className="flex gap-6 overflow-x-auto no-scrollbar snap-x pb-4"
      >
        {products.map((product, idx) => {
          const price = getProductPrice(product)
          const mrp = getProductMrp(product)
          const discount = getDiscountPercent(price, mrp)
          return (
          <div key={product.id} className="min-w-[240px] md:min-w-[280px] snap-start relative">
            {/* Rank Number */}
            <div className="absolute -top-2 -left-2 z-10 bg-green-700 text-white w-10 h-10 rounded-full flex items-center justify-center font-black text-xl border-4 border-white shadow-lg">
              {idx + 1}
            </div>
            
            <article className="bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-xl transition-shadow group">
              <Link to={`/products/${product.slug}`} className="block">
                <div className="aspect-square bg-slate-50 relative overflow-hidden">
                <ProductImage product={product} fit="cover" className="h-full w-full" imageClassName="group-hover:scale-105 transition-transform duration-500" />
                {product.rankTag && (
                  <div className="absolute bottom-2 left-2 bg-green-600/90 backdrop-blur-sm text-white text-[10px] font-black px-2 py-1 rounded-md uppercase">
                    {product.rankTag}
                  </div>
                )}
                </div>
              
                <div className="px-4 pt-4 space-y-2">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{product.brand || 'RJ Agri Mart'}</p>
                <h3 className="text-sm font-bold text-slate-800 line-clamp-2 leading-snug min-h-[40px]">
                  {product.name}
                </h3>
                
                <div className="flex items-center gap-2">
                  <div className="flex text-yellow-400 text-xs">★★★★★</div>
                  <span className="text-[10px] text-slate-400 font-bold">(120)</span>
                </div>
                
                <div className="flex items-center gap-2 pt-2">
                  <span className="text-lg font-black text-slate-900">₹{formatAmount(price)}</span>
                  {mrp > price && (
                    <span className="text-xs text-slate-400 line-through font-medium">₹{formatAmount(mrp)}</span>
                  )}
                  {discount > 0 && <span className="text-xs font-black text-green-700">{discount}% {t('product.off')}</span>}
                </div>
                </div>
              </Link>
              <div className="p-4 pt-3">
                <button
                  type="button"
                  onClick={() => addToCart(product)}
                  aria-label={`Add ${product.name} to cart`}
                  className="w-full min-h-11 py-2 bg-slate-900 text-white text-xs font-bold rounded-lg hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:ring-offset-2 active:scale-[0.98] transition-all uppercase"
                >
                  {t('product.addToCart')}
                </button>
              </div>
            </article>
          </div>
          )
        })}
      </div>
    </section>
  )
}
