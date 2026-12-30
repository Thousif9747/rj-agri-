import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, ShoppingCart } from 'lucide-react'
import { useCart } from '../context/CartContext'
import ProductImage from './product/ProductImage'
import { formatAmount, getDiscountPercent, getProductMrp, getProductPrice } from '../utils/catalogPresentation'

export default function ProductCard({ product }) {
  const { addItem } = useCart()
  const [wishlisted, setWishlisted] = useState(false)

  const price = getProductPrice(product)
  const mrp = getProductMrp(product)
  const discount = product.discountPercent || getDiscountPercent(price, mrp)
  const rating = product.average_rating || product.rating
  const reviews = product.review_count || product.reviewCount
  const inStock = product.is_available !== false && (product.stock == null || Number(product.stock) > 0)

  const handleAddToCart = (e) => {
    e.preventDefault()
    e.stopPropagation()
    addItem(product, 1)
  }

  const handleWishlist = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setWishlisted((v) => !v)
  }

  return (
    <Link to={`/products/${product.slug || product.id}`} className="block h-full">
      <motion.div
        whileHover={{ y: -3 }}
        className="product-card flex flex-col h-full"
      >
        {/* Image */}
        <div className="product-card-image relative bg-[#F8FAF7]">
          <ProductImage product={product} fit="cover" className="h-full w-full" imageClassName="group-hover:scale-[1.03] transition-transform duration-300" />
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className="absolute top-2 right-2 w-9 h-9 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow-sm hover:bg-white transition-colors"
          >
            <Heart width={17} height={17} className={wishlisted ? 'fill-[#DC2626] text-[#DC2626]' : 'text-[#647067]'} />
          </button>
          {discount > 0 && (
            <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-[#FF6B00] text-white text-[10px] font-extrabold">
              {discount}% OFF
            </span>
          )}
          {!inStock && (
            <span className="absolute inset-x-0 bottom-0 bg-[#DC2626]/90 text-white text-center text-[10px] font-bold py-1">
              Out of stock
            </span>
          )}
        </div>

        {/* Body */}
        <div className="p-3 flex flex-col flex-1">
          <h3 className="text-sm font-bold text-[#17251C] line-clamp-2 leading-snug min-h-[38px]">
            {product.name}
          </h3>
          {product.unit_label && (
            <p className="text-[11px] text-[#647067] mt-0.5 truncate">{product.unit_label}</p>
          )}
          {(rating > 0 || reviews > 0) && (
            <div className="flex items-center gap-1 mt-1.5">
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#EAF5E3] text-[10px] font-bold text-[#064B20]">
                <span className="text-[#FF6B00]">★</span> {Number(rating).toFixed(1)}
              </span>
              {reviews > 0 && <span className="text-[10px] text-[#647067]">({reviews})</span>}
            </div>
          )}
          <div className="mt-2 flex items-baseline gap-1.5 flex-wrap">
            <span className="text-base font-extrabold text-[#17251C]">₹{formatAmount(price)}</span>
            {mrp > price && <span className="text-xs text-[#647067] line-through">₹{formatAmount(mrp)}</span>}
          </div>
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!inStock}
            aria-label={`Add ${product.name} to cart`}
            className="btn-green mt-auto w-full mt-3 !min-h-11 !text-xs !rounded-[10px] disabled:opacity-50"
          >
            <ShoppingCart width={15} height={15} className="mr-1.5" /> Add to Cart
          </button>
        </div>
      </motion.div>
    </Link>
  )
}
