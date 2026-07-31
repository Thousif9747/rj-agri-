import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { formatPrice } from '../../utils/formatters'
import ProductImage from '../product/ProductImage'

export default function ProductCard({ product = {}, onAddToCart, onQuickView, onAddToWishlist, isInWishlist }) {
  const [isHovered, setIsHovered] = useState(false)
  
  const name = product.name || 'Product'
  const price = product.base_price || 0
  const discounted = product.offer_info?.discounted_price || null
  const discount = product.offer_info?.discount_percentage || null
  const rating = product.average_rating || 0
  const reviews = product.review_count || 0
  const stock = product.stock || 0
  const isAvailable = stock > 0 && product.is_available
  const slug = product.slug || ''

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.4 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative"
    >
      <Link to={`/products/${slug}`} className="block">
        <div className="relative overflow-hidden rounded-2xl bg-white border border-eco-100 shadow-card hover:shadow-card-hover transition-all duration-300">
          
          {/* Image Container */}
          <div className="relative h-64 overflow-hidden bg-gradient-to-br from-eco-50 to-beige-50">
            <ProductImage product={product} alt={name} className="h-full w-full" imageClassName="p-5 transition-transform duration-500 group-hover:scale-105" />
            
            {/* Discount Badge */}
            {discount && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute top-4 right-4 bg-gradient-to-r from-eco-600 to-eco-700 text-white px-3 py-1.5 rounded-full text-sm font-semibold shadow-lg"
              >
                {discount}% OFF
              </motion.div>
            )}

            {/* Stock Status Badge */}
            {!isAvailable && (
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <span className="text-white font-semibold text-lg">Out of Stock</span>
              </div>
            )}

            {/* Hover Overlay with Actions */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={isHovered ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-3 backdrop-blur-sm"
            >
              {onQuickView && (
                <motion.button
                  onClick={(e) => {
                    e.preventDefault()
                    onQuickView(product)
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-5 py-2.5 bg-white text-eco-600 font-semibold rounded-full hover:bg-gold-100 transition-colors"
                >
                  Quick View
                </motion.button>
              )}
              
              {isAvailable && onAddToCart && (
                <motion.button
                  onClick={(e) => {
                    e.preventDefault()
                    onAddToCart(product)
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-5 py-2.5 bg-gradient-to-r from-eco-600 to-eco-700 text-white font-semibold rounded-full hover:shadow-lg transition-all"
                >
                  Add to Cart
                </motion.button>
              )}
            </motion.div>
          </div>

          {/* Content Section */}
          <div className="p-4 space-y-3">
            
            {/* Category/Brand */}
            <div className="text-xs text-eco-600 font-semibold uppercase tracking-wide">
              Agriculture Supplies
            </div>

            {/* Product Name */}
            <h3 className="font-semibold text-gray-800 line-clamp-2 group-hover:text-eco-700 transition-colors">
              {name}
            </h3>

            {/* Rating */}
            {reviews > 0 && (
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <span
                      key={i}
                      className={`text-lg ${
                        i < Math.round(rating)
                          ? 'text-gold-400'
                          : 'text-gray-300'
                      }`}
                    >
                      ★
                    </span>
                  ))}
                </div>
                <span className="text-xs text-gray-500">({reviews})</span>
              </div>
            )}

            {/* Pricing */}
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold text-gray-900">
                ₹{formatPrice(discounted || price)}
              </span>
              {discounted && (
                <span className="text-sm text-gray-400 line-through">
                  ₹{formatPrice(price)}
                </span>
              )}
            </div>

            {/* Stock Status */}
            <div className="text-xs font-medium">
              {isAvailable ? (
                <span className="text-eco-600">✓ In Stock</span>
              ) : (
                <span className="text-red-500">Out of Stock</span>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-2">
              {isAvailable && onAddToCart && (
                <motion.button
                  onClick={(e) => {
                    e.preventDefault()
                    onAddToCart(product)
                  }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-1 py-2.5 bg-gradient-to-r from-eco-600 to-eco-700 text-white font-semibold rounded-lg hover:shadow-lg transition-all"
                >
                  Add to Cart
                </motion.button>
              )}
              
              {onAddToWishlist && (
                <motion.button
                  onClick={(e) => {
                    e.preventDefault()
                    onAddToWishlist(product)
                  }}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className={`p-2.5 rounded-lg border-2 transition-all ${
                    isInWishlist
                      ? 'bg-red-50 border-red-300 text-red-500'
                      : 'bg-white border-eco-200 text-gray-400 hover:border-red-300 hover:text-red-500'
                  }`}
                >
                  ❤
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
