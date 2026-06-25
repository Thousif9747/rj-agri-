import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { get, post, del, extractList } from '../../api/client'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import StarRating from '../../components/ui/StarRating'
import ReviewCard from '../../components/reviews/ReviewCard'
import ReviewFormInline from '../../components/reviews/ReviewFormInline'
import AutoCarousel from '../../components/ui/AutoCarousel'
import { formatPrice, timeAgo } from '../../utils/formatters'

export default function ProductDetails() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { addItem, setDirectCheckoutItem } = useCart()
  const { user } = useAuth()
  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [quantity, setQuantity] = useState(1)
  const [adding, setAdding] = useState(false)
  const [wishlisted, setWishlisted] = useState(false)
  const [wishlistId, setWishlistId] = useState(null)
  const [selectedVariant, setSelectedVariant] = useState(null)
  const [reviews, setReviews] = useState([])
  const [reviewLoading, setReviewLoading] = useState(true)
  const [lightboxIndex, setLightboxIndex] = useState(null)

  useEffect(() => {
    if (user && product) {
      get('/commerce/wishlist-items/').then(res => {
        if (res.ok) {
          const items = extractList(res.data)
          const found = items.find(i => i.product === product.id)
          if (found) {
            setWishlisted(true)
            setWishlistId(found.id)
          }
        }
      })
    }
  }, [user, product])

  async function toggleWishlist() {
    if (!user || !product) return
    if (wishlisted && wishlistId) {
      await del(`/commerce/wishlist-items/${wishlistId}/`)
      setWishlisted(false)
      setWishlistId(null)
    } else {
      const res = await post('/commerce/wishlist-items/', { product: product.id })
      if (res.ok) {
        setWishlisted(true)
        setWishlistId(res.data.id)
      }
    }
  }

  function fetchReviews(productId) {
    setReviewLoading(true)
    get(`/catalog/reviews/?product=${productId}`)
      .then(res => {
        if (res.ok) setReviews(extractList(res.data))
        else setReviews([])
      })
      .catch(() => setReviews([]))
      .finally(() => setReviewLoading(false))
  }

  useEffect(() => {
    setLoading(true)
    setNotFound(false)
    setSelectedVariant(null)
    setQuantity(1)
    get(`/catalog/products/${slug}/`)
      .then(res => {
        if (res.ok) {
          setProduct(res.data)
          fetchReviews(res.data.id)
          // Auto-select the first available variant (standard ecommerce UX)
          if (res.data.variants?.length > 0) {
            const firstAvail = res.data.variants.find(v => parseInt(v.stock) > 0) || res.data.variants[0]
            setSelectedVariant(firstAvail)
          }
          if (res.data.category) {
            get('/catalog/products/', { category: typeof res.data.category === 'object' ? res.data.category.slug : res.data.category, page_size: 5 })
              .then(r => {
                if (r.ok) setRelated(extractList(r.data).filter(p => p.slug !== slug).slice(0, 4))
              })
          }
        } else if (res.status === 404) setNotFound(true)
      })
      .finally(() => setLoading(false))
  }, [slug])

  const effectivePrice = selectedVariant
    ? parseFloat(selectedVariant.price)
    : (product?.offer_info ? product?.offer_info.discounted_price : parseFloat(product?.base_price))

  async function handleAdd() {
    setAdding(true)
    await addItem(product, quantity, selectedVariant)
    setAdding(false)
  }

  async function handleBuyNow() {
    if (!user) {
      navigate('/login')
      return
    }
    setDirectCheckoutItem({
      product: product.id,
      variant: selectedVariant?.id || null,
      variant_name: selectedVariant?.name || '',
      product_name: product.name,
      product_slug: product.slug,
      product_price: selectedVariant ? parseFloat(selectedVariant.price) : product?.base_price,
      product_image: product.image_url || (product.images?.[0]?.image_url) || '',
      quantity,
      offer_info: product?.offer_info || null,
      line_total: effectivePrice * quantity,
    })
    navigate('/checkout')
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner /></div>
  if (notFound) return <div className="max-w-7xl mx-auto px-4 py-20"><EmptyState emoji="404" title="Product not found" description="This product doesn't exist or has been removed."><Link to="/products"><Button variant="outline">Browse Products</Button></Link></EmptyState></div>

  const categoryName = typeof product.category === 'object' ? product.category?.name : ''
  const catSlug = product.category_slug || (typeof product.category === 'object' ? product.category?.slug : product.category)
  const productImages = product.images?.length
    ? product.images
    : product.image_urls?.length
      ? product.image_urls.map(url => ({ image_url: url, card_object_position: product.card_object_position }))
      : product.image_url
        ? [{ image_url: product.image_url, card_object_position: product.card_object_position }]
        : []

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <nav className="text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-primary-600">Home</Link>
        <span className="mx-2">/</span>
        <Link to="/products" className="hover:text-primary-600">Products</Link>
        {catSlug && (
          <>
            <span className="mx-2">/</span>
            <Link to={`/products?category=${catSlug}`} className="hover:text-primary-600">{categoryName || catSlug}</Link>
          </>
        )}
        <span className="mx-2">/</span>
        <span className="text-gray-900">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-12">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className={`relative ${!product.is_available ? 'opacity-70 grayscale' : ''}`}
        >
          {productImages.length > 0 ? (
            <AutoCarousel
              slides={productImages}
              autoPlay={productImages.length > 1}
              className="rounded-[2rem] border border-white/70 bg-white p-3 shadow-[0_16px_50px_rgba(26,61,31,0.10)]"
              viewportClassName="rounded-[1.5rem]"
              slideClassName="cursor-pointer"
              renderSlide={(image, index) => (
                <div
                  className="relative aspect-square overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-beige-50 to-gold-50"
                  onClick={() => setLightboxIndex(index)}
                >
                  <img
                    src={image.image_url || image}
                    alt={`${product.name} ${index + 1}`}
                    className="h-full w-full object-cover"
                    style={image.card_object_position ? { objectPosition: image.card_object_position } : {}}
                  />
                  <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-eco-700 shadow-sm">
                    {index + 1} / {productImages.length}
                  </div>
                </div>
              )}
            />
          ) : (
            <div className="aspect-square rounded-[2rem] bg-gray-100 overflow-hidden" />
          )}
          {!product.is_available && (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-700/80 text-white shadow-md">Not Available</span>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col"
        >
          {categoryName && (
            <Badge className="bg-primary-50 text-primary-700 self-start mb-3">
              {categoryName}
            </Badge>
          )}
          <div className="flex items-center gap-3">
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">{product.name}</h1>
            {user && (
              <button
                onClick={toggleWishlist}
                className="shrink-0 w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill={wishlisted ? '#ef4444' : 'none'} stroke={wishlisted ? '#ef4444' : '#6b7280'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </button>
            )}
          </div>
          <div className="mt-4">
            <div className="flex items-center gap-3">
              <p className="text-3xl font-bold text-primary-600">{formatPrice(effectivePrice)}</p>
              {product?.offer_info?.badge_label && (
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                  {product?.offer_info.badge_label}
                </span>
              )}
            </div>
            {product?.offer_info && (
              <>
                <p className="text-sm text-gray-400 line-through mt-1">{formatPrice(product?.base_price)}</p>
                <p className="text-xs text-green-600 font-medium mt-1">
                  You save {formatPrice(product?.base_price - effectivePrice)}
                </p>
              </>
            )}
            {product.unit_label && (
              <p className="text-xs text-gray-400 mt-1">{product.unit_label}</p>
            )}
          </div>

          {/* ── Variant Selector (Flipkart-style) ── */}
          {product.variants && product.variants.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Available Options</h3>
              <div className="flex flex-wrap gap-2">
                {product.variants.map(v => {
                  const isSelected = selectedVariant?.id === v.id
                  const isOutOfStock = parseInt(v.stock) < 1
                  return (
                    <button
                      key={v.id}
                      onClick={() => !isOutOfStock && setSelectedVariant(v)}
                      disabled={isOutOfStock}
                      className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all duration-150 ${
                        isSelected
                          ? 'border-primary-500 bg-primary-50 text-primary-700 shadow-sm'
                          : isOutOfStock
                            ? 'border-gray-200 bg-gray-50 text-gray-300 cursor-not-allowed line-through'
                            : 'border-gray-200 bg-white text-gray-700 hover:border-gray-400 hover:shadow-sm'
                      }`}
                    >
                      <span>{v.name}</span>
                      <span className={`text-xs ${isSelected ? 'text-primary-500' : 'text-gray-400'}`}>
                        ₹{parseFloat(v.price).toFixed(0)}
                      </span>
                      {isOutOfStock && (
                        <span className="text-[10px] text-gray-400 ml-1">(Out of Stock)</span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <div className="mt-6 rounded-[1.5rem] border border-white/70 bg-white p-5 shadow-[0_10px_30px_rgba(26,61,31,0.06)]">
            <h3 className="text-sm font-medium text-gray-900 mb-2">Description</h3>
            <div className="max-h-72 overflow-y-auto pr-1 text-sm text-gray-600 leading-relaxed whitespace-pre-line break-words">
              {product.description || <span className="text-gray-400 italic">No description available.</span>}
            </div>
            {product.description && product.description.length > 500 && (
              <div className="mt-1 text-[11px] text-gray-400 text-center border-t border-gray-100 pt-2">
                Scroll to read full description &darr;
              </div>
            )}
          </div>

          <div className="mt-8 space-y-4">
            {product.is_available ? (
              <>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Qty</span>
                  <div className="flex items-center border-2 border-gray-200 rounded-lg overflow-hidden">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3.5 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 font-bold transition-colors border-r border-gray-200"
                    >
                      −
                    </button>
                    <span className="px-5 py-2 text-sm font-bold text-gray-900 min-w-[3.5rem] text-center">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="px-3.5 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 font-bold transition-colors border-l border-gray-200"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="flex rounded-lg overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.15)]">
                  <button
                    onClick={handleAdd}
                    disabled={adding}
                    className="flex-1 flex items-center justify-center gap-2 py-4 px-4 bg-[#ff9f00] hover:bg-[#e8910a] disabled:opacity-70 text-white font-extrabold text-sm uppercase tracking-[0.06em] transition-all duration-200 active:scale-[0.98]"
                  >
                    <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    {adding ? 'Adding…' : 'Add to Cart'}
                  </button>
                  <div className="w-px bg-white/40 flex-shrink-0" />
                  <button
                    onClick={handleBuyNow}
                    className="flex-1 flex items-center justify-center gap-2 py-4 px-4 bg-[#fb641b] hover:bg-[#e55a15] text-white font-extrabold text-sm uppercase tracking-[0.06em] transition-all duration-200 active:scale-[0.98]"
                  >
                    <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Buy Now
                  </button>
                </div>
              </>
            ) : (
              <div className="w-full p-4 bg-gray-100 rounded-xl text-center">
                <p className="text-sm font-semibold text-gray-500">Currently Unavailable</p>
                <p className="text-xs text-gray-400 mt-1">This product is not available for purchase right now.</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Reviews Section */}
      <section className="mb-12">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-900">Customer Reviews</h2>
          {product.average_rating && (
            <div className="flex items-center gap-2 mt-1">
              <StarRating rating={Math.round(product.average_rating)} size="sm" />
              <span className="text-sm text-gray-500">
                {product.average_rating} &bull; {product.review_count || 0} review{(product.review_count || 0) !== 1 ? 's' : ''}
              </span>
            </div>
          )}
        </div>

        {reviewLoading ? (
          <Card className="p-6"><Spinner /></Card>
        ) : reviews.length > 0 ? (
          <Card className="p-4 sm:p-6">
            {reviews.map(r => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </Card>
        ) : (
          <Card className="p-6 text-center">
            <p className="text-gray-400 text-sm">No reviews yet.</p>
            {!user && (
              <p className="text-xs text-gray-400 mt-1"><Link to="/login" className="text-primary-600 hover:underline">Sign in</Link> to leave a review.</p>
            )}
          </Card>
        )}

        {user && (
          <div className="mt-6">
            <ReviewFormInline
              productId={product.id}
              onSuccess={() => fetchReviews(product.id)}
            />
          </div>
        )}
      </section>

      {related.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-6">Related Products</h2>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {related.filter(Boolean).map(p => (
              <Link key={p.id} to={`/products/${p.slug}`}>
                <Card hover className="overflow-hidden">
                  <div className="aspect-square bg-gray-100 overflow-hidden">
                    <img
                      src={p.image_url || `https://placehold.co/300x300/f1f5f9/64748b?text=${p.name?.charAt(0)}`}
                      alt={p.name}
                      className="w-full h-full object-cover"
                      style={p.card_object_position ? { objectPosition: p.card_object_position } : {}}
                    />
                  </div>
                  <div className="p-3">
                    <h3 className="font-medium text-gray-900 text-sm line-clamp-1">{p.name}</h3>
                    {p.cheapest_variant ? (
                      <p className="mt-1 text-primary-600 font-bold">{formatPrice(p.cheapest_variant.price)}</p>
                    ) : p?.offer_info ? (
                      <>
                        <p className="mt-1 text-primary-600 font-bold">{formatPrice(p?.offer_info.discounted_price)}</p>
                        <p className="text-xs text-gray-400 line-through">{formatPrice(p?.base_price)}</p>
                      </>
                    ) : (
                      <p className="mt-1 text-primary-600 font-bold">{formatPrice(p?.base_price)}</p>
                    )}
                    {p.unit_label && <p className="text-[11px] text-gray-400 mt-0.5">{p.unit_label}</p>}
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── Image lightbox viewer ── */}
      {lightboxIndex !== null && productImages.length > 0 && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm"
          onClick={() => setLightboxIndex(null)}
        >
          {/* Close button */}
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Counter */}
          <div className="absolute top-4 left-4 z-10 rounded-full bg-white/15 px-3 py-1 text-sm font-medium text-white">
            {lightboxIndex + 1} / {productImages.length}
          </div>

          {/* Previous */}
          {productImages.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setLightboxIndex((lightboxIndex - 1 + productImages.length) % productImages.length)
              }}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors"
              aria-label="Previous image"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}

          {/* Image */}
          <img
            src={productImages[lightboxIndex]?.image_url || productImages[lightboxIndex]}
            alt={`${product.name} ${lightboxIndex + 1}`}
            className="max-h-[90vh] max-w-[90vw] object-contain select-none"
            onClick={(e) => e.stopPropagation()}
          />

          {/* Next */}
          {productImages.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setLightboxIndex((lightboxIndex + 1) % productImages.length)
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors"
              aria-label="Next image"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )}
        </div>
      )}
    </div>
  )
}
