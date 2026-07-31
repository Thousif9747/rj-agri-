import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { useCart } from '../context/CartContext'
import ProductImage from './product/ProductImage'
import { formatAmount, getDiscountPercent, getProductMrp, getProductPrice } from '../utils/catalogPresentation'
import { useLanguage } from '../context/LanguageContext'

export default function ProductCard({ product }) {
  const navigate = useNavigate()
  const { addItem } = useCart()
  const { t } = useLanguage()
  const [isWishlisted, setIsWishlisted] = useState(false)

  const handleAddToCart = (e) => {
    e.preventDefault()
    e.stopPropagation()
    addItem(product, 1)
  }

  const handleWishlist = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsWishlisted(!isWishlisted)
  }

  // Handle various data structures
  const price = getProductPrice(product)
  const mrp = getProductMrp(product)
  const discount = product.discountPercent || getDiscountPercent(price, mrp)
  const rating = product.average_rating || product.rating
  const reviews = product.review_count || product.reviewCount
  const brand = product.brand || product.category_name
  const savings = product.savings || (mrp - price).toFixed(0)

  return (
    <Link to={`/products/${product.slug || product.id}`} className="block h-full">
      <motion.div
        whileHover={{ y: -5 }}
        className="bg-white overflow-hidden border border-slate-200 hover:shadow-lg transition-all cursor-pointer group flex flex-col h-full relative"
      >
        {/* Discount Badge */}
        {discount > 0 && (
          <div className="absolute top-2 left-2 z-10 bg-red-600 text-white text-[10px] font-black px-2 py-1 rounded shadow-sm">
            {discount}% {t('product.off')}
          </div>
        )}

        {/* Wishlist Heart */}
        <button 
          onClick={handleWishlist}
          className="absolute top-2 right-2 z-20 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-sm hover:bg-white transition-colors"
        >
          <span className={isWishlisted ? 'text-red-500' : 'text-slate-300'}>
            {isWishlisted ? '❤️' : '🤍'}
          </span>
        </button>

        {/* Image */}
        <div className="aspect-square bg-slate-50 relative overflow-hidden">
          <ProductImage product={product} fit="cover" className="h-full w-full" imageClassName="group-hover:scale-[1.03] transition-transform duration-300" />
          
          {/* Urgency Tag */}
          {product.urgencyTag && (
            <div className="absolute bottom-2 left-2 bg-red-100 text-red-600 text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-tighter">
              ⚡ {product.urgencyTag}
            </div>
          )}
        </div>

        <div className="p-3 sm:p-4 flex flex-col flex-1 gap-1">
          {/* Brand */}
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{brand}</p>
          
          {/* Name */}
          <h3 className="text-sm font-bold text-slate-800 line-clamp-2 leading-snug min-h-[40px] group-hover:text-green-700 transition-colors">
            {product.name}
          </h3>

          {/* Specs / Details */}
          {product.specs && (
            <p className="text-[10px] text-slate-500 font-medium italic -mt-1">{product.specs}</p>
          )}

          {/* Rating Badge */}
          {(rating || reviews) && <div className="flex items-center gap-2 mt-1">
            <div className="bg-green-50 px-1.5 py-0.5 rounded flex items-center gap-1">
              <span className="text-yellow-500 text-[10px]">★</span>
              <span className="text-[10px] font-bold text-green-800">{rating}</span>
            </div>
            <span className="text-[10px] text-slate-400 font-bold">| {reviews} {t('product.reviews')}</span>
          </div>}

          {/* Price & Savings */}
          <div className="mt-3">
            <div className="flex items-center gap-2">
              <span className="text-lg font-black text-slate-900">₹{formatAmount(price)}</span>
              {mrp > price && <span className="text-xs text-slate-400 line-through">₹{formatAmount(mrp)}</span>}
            </div>
            {Number(savings) > 0 && <p className="text-[10px] text-green-600 font-bold">{t('product.youSave')} ₹{formatAmount(savings)}</p>}
          </div>

          {/* Action Row */}
          <div
            className="mt-auto pt-4 flex items-stretch gap-1.5 rounded-xl border border-slate-200 bg-slate-100/80 p-1.5 shadow-[0_4px_14px_rgba(15,23,42,0.07)] transition-shadow duration-200 group-hover:shadow-[0_6px_18px_rgba(15,23,42,0.1)]"
            onClick={(e) => { e.preventDefault(); e.stopPropagation() }}
          >
            <select 
              aria-label={`Select pack size for ${product.name}`}
              onClick={(e) => { e.preventDefault(); e.stopPropagation() }}
              className="min-h-11 min-w-0 flex-1 cursor-pointer rounded-lg border border-slate-200 bg-white px-2 text-[10px] font-black uppercase text-slate-700 outline-none transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/40 sm:px-3"
            >
              <option>{product.unit_label || product.variantLabel || '1 UNIT'}</option>
              {(product.unit_label === 'per kg' || product.variantLabel === 'per kg') && <option>5 KG</option>}
              {(product.unit_label === 'per kg' || product.variantLabel === 'per kg') && <option>10 KG</option>}
            </select>
            <button 
              type="button"
              aria-label={`Add ${product.name} to cart`}
              onClick={handleAddToCart}
              className="z-10 flex min-h-11 shrink-0 items-center justify-center gap-1 rounded-lg bg-[#155b32] px-3 text-[11px] font-black uppercase tracking-wide text-white shadow-[0_3px_8px_rgba(21,91,50,0.25)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-green-700 hover:shadow-[0_5px_12px_rgba(21,91,50,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:ring-offset-2 active:translate-y-0 active:scale-[0.97] active:shadow-sm sm:px-4"
            >
              <Plus aria-hidden="true" className="h-3.5 w-3.5 stroke-[3]" />
              {t('product.add')}
            </button>
          </div>
        </div>
      </motion.div>
    </Link>
  )
}
