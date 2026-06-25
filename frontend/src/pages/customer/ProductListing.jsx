import { useEffect, useMemo, useState, useRef } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { get, post, del, extractList } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import { formatPrice } from '../../utils/formatters'
import StarRating from '../../components/ui/StarRating'

const sortOptions = [
  { label: 'Newest first', value: 'created_at' },
  { label: 'Price: Low → High', value: 'base_price' },
  { label: 'Price: High → Low', value: '-base_price' },
  { label: 'Name: A → Z', value: 'name' },
]

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  show: (i) => ({ opacity: 1, y: 0, transition: { duration: 0.4, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] } }),
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } },
}

export default function ProductListing() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { addItem, setDirectCheckoutItem } = useCart()
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(null)
  const [addedId, setAddedId] = useState(null)
  const [wishlist, setWishlist] = useState(new Set())
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [localSearch, setLocalSearch] = useState(searchParams.get('search') || '')
  const sidebarRef = useRef(null)

  useEffect(() => {
    if (user) {
      get('/commerce/wishlist-items/').then(res => {
        if (res.ok) setWishlist(new Set(extractList(res.data).map(i => i.product)))
      })
    }
  }, [user])

  async function toggleWishlist(productId, e) {
    e.preventDefault()
    if (!user) return
    const liked = wishlist.has(productId)
    if (liked) {
      const items = await get('/commerce/wishlist-items/')
      if (items.ok) {
        const found = extractList(items.data).find(i => i.product === productId)
        if (found) await del(`/commerce/wishlist-items/${found.id}/`)
      }
      setWishlist(prev => { const n = new Set(prev); n.delete(productId); return n })
    } else {
      await post('/commerce/wishlist-items/', { product: productId })
      setWishlist(prev => new Set(prev).add(productId))
    }
  }

  const category = searchParams.get('category') || ''
  const ordering = searchParams.get('ordering') || 'created_at'
  const search = searchParams.get('search') || ''
  const activeCategory = categories.find(cat => cat.slug === category)

  useEffect(() => {
    get('/catalog/categories/').then(res => { if (res.ok) setCategories(extractList(res.data)) })
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = { ordering }
    if (category) params.category = category
    if (search) params.search = search
    get('/catalog/products/', params)
      .then(res => { if (res.ok) setProducts(extractList(res.data)); else setProducts([]) })
      .finally(() => setLoading(false))
  }, [category, ordering, search])

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value); else next.delete(key)
    setSearchParams(next)
  }

  function handleSearchSubmit(e) {
    e.preventDefault()
    updateParam('search', localSearch.trim())
  }

  async function handleAdd(product, e) {
    e.preventDefault()
    setAdding(product.id)
    const variant = product.cheapest_variant || null
    await addItem(product, 1, variant)
    setAdding(null)
    setAddedId(product.id)
    setTimeout(() => setAddedId(null), 1800)
  }

  function handleBuyNow(product, e) {
    e.preventDefault()
    e.stopPropagation()
    const variant = product.cheapest_variant || null
    const price = variant?.price || product?.offer_info?.discounted_price || product?.base_price
    setDirectCheckoutItem({
      product: product.id,
      variant: variant?.id || null,
      variant_name: variant?.name || '',
      product_name: product.name,
      product_slug: product.slug,
      product_price: price,
      base_price: product?.base_price,
      product_image: product.image_url || '',
      quantity: 1,
      line_total: price,
      offer_info: product?.offer_info || null,
    })
    navigate('/checkout')
  }

  const filteredCount = useMemo(() => products.length, [products])

  return (
    <div className="flex flex-1 min-h-0 overflow-hidden bg-[#f4faf4]">

      {/* ── Mobile sidebar overlay ── */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-eco-900/30 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* ── Sidebar ── */}
      <aside
        ref={sidebarRef}
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 shrink-0 border-r border-eco-100/60 bg-white/95 backdrop-blur-xl overflow-y-auto transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        {/* Sidebar header */}
        <div className="px-5 py-6 border-b border-eco-100/60 bg-gradient-to-b from-eco-50/50 to-white">
          <div className="flex items-center justify-between lg:hidden mb-3">
            <p className="text-xs uppercase tracking-[0.3em] text-eco-500 font-semibold">Filters</p>
            <button onClick={() => setSidebarOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-full text-gray-500 hover:text-gray-700 hover:bg-eco-50 transition-all">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
          <span className="chip text-[10px] mb-2 block w-fit">Collections</span>
          <h2 className="text-2xl font-display font-bold text-eco-900">Products</h2>
          {search && (
            <p className="mt-1.5 text-sm text-eco-600 font-medium">
              Results for &ldquo;{search}&rdquo;
            </p>
          )}
        </div>

        {/* Search */}
        <div className="px-4 pt-4 pb-2">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              value={localSearch}
              onChange={e => setLocalSearch(e.target.value)}
              placeholder="Search products…"
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-2xl border border-eco-100 bg-eco-50/50 focus:outline-none focus:border-eco-400 focus:bg-white focus:ring-2 focus:ring-eco-100 transition-all"
            />
            <button type="submit" className="absolute left-3 top-1/2 -translate-y-1/2 text-eco-400 hover:text-eco-600">
              <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            </button>
          </form>
        </div>

        {/* Category list */}
        <div className="p-3 space-y-1">
          <button
            type="button"
            onClick={() => { updateParam('category', ''); setSidebarOpen(false) }}
            className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border text-left transition-all text-sm font-medium ${
              !category
                ? 'bg-gradient-to-r from-eco-500 to-eco-700 text-white border-eco-500 shadow-sm'
                : 'bg-white text-gray-700 border-eco-100 hover:bg-eco-50 hover:border-eco-200'
            }`}
          >
            <span>All Products</span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${!category ? 'bg-white/20 text-white' : 'bg-eco-100 text-eco-600'}`}>
              {filteredCount}
            </span>
          </button>

          {categories.map((cat, i) => (
            <motion.button
              key={cat.slug}
              type="button"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => { updateParam('category', cat.slug); setSidebarOpen(false) }}
              className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border text-left transition-all text-sm font-medium ${
                category === cat.slug
                  ? 'bg-gradient-to-r from-eco-500 to-eco-700 text-white border-eco-500 shadow-sm'
                  : 'bg-white text-gray-700 border-eco-100 hover:bg-eco-50 hover:border-eco-200'
              }`}
            >
              <span>{cat.name}</span>
              {category === cat.slug && (
                <svg className="w-4 h-4 text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
              )}
            </motion.button>
          ))}
        </div>

        {/* Active filter card */}
        <div className="px-4 pb-6 pt-2">
          <div className="rounded-2xl bg-gradient-to-br from-eco-50 to-white border border-eco-100 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-eco-500 font-semibold mb-1">Active filter</p>
            <p className="font-semibold text-eco-900 text-sm">
              {activeCategory ? activeCategory.name : 'All products'}
            </p>
            <p className="mt-1 text-xs text-gray-400">
              {search ? `Searching "${search}"` : `${filteredCount} product${filteredCount !== 1 ? 's' : ''} found`}
            </p>
            {(category || search) && (
              <button
                onClick={() => { setLocalSearch(''); setSearchParams(new URLSearchParams()) }}
                className="mt-2 text-xs text-eco-600 hover:text-eco-700 font-medium hover:underline"
              >
                Clear all filters ×
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main className="flex-1 min-w-0 overflow-y-auto">
        <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8">

          {/* Top bar */}
          <div className="flex items-center gap-3 mb-6 flex-wrap">
            {/* Mobile filter toggle */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-eco-200 bg-white text-sm font-semibold text-gray-700 shadow-sm hover:bg-eco-50 hover:border-eco-300 transition-all"
            >
              <svg className="w-4 h-4 text-eco-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
              Filters
              {category && <span className="ml-1 px-1.5 py-0.5 rounded-full bg-eco-100 text-eco-700 text-[10px] font-bold">1</span>}
            </button>

            {/* Mobile search */}
            <form onSubmit={handleSearchSubmit} className="flex-1 relative lg:hidden">
              <input
                value={localSearch}
                onChange={e => setLocalSearch(e.target.value)}
                placeholder="Search…"
                className="w-full pl-9 pr-4 py-2.5 text-sm rounded-2xl border border-eco-200 bg-white focus:outline-none focus:border-eco-400 focus:ring-2 focus:ring-eco-100 transition-all"
              />
              <button type="submit" className="absolute left-3 top-1/2 -translate-y-1/2 text-eco-400">
                <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
              </button>
            </form>

            <div className="ml-auto flex items-center gap-3">
              {filteredCount > 0 && (
                <span className="hidden sm:block text-xs text-gray-400 font-medium">
                  {filteredCount} result{filteredCount !== 1 ? 's' : ''}
                </span>
              )}
              <select
                value={ordering}
                onChange={e => updateParam('ordering', e.target.value)}
                className="px-4 py-2.5 rounded-2xl border border-eco-200 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-eco-400 focus:border-eco-400 transition-all cursor-pointer"
              >
                {sortOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>

          {/* Page header */}
          <div className="rounded-2xl lg:rounded-3xl overflow-hidden border border-eco-100/60 bg-gradient-to-r from-white via-eco-50/30 to-white shadow-sm mb-6">
            <div className="p-5 lg:p-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <span className="chip text-[10px] mb-2 block w-fit">Storefront</span>
                <h1 className="font-display text-3xl sm:text-4xl text-eco-800">
                  {activeCategory ? activeCategory.name : 'Browse Products'}
                </h1>
                {search && <p className="mt-1 text-sm text-eco-600">Showing results for &ldquo;{search}&rdquo;</p>}
              </div>
              <div className="flex items-center gap-2">
                {category && (
                  <button
                    onClick={() => updateParam('category', '')}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-eco-100 text-eco-700 text-xs font-semibold hover:bg-eco-200 transition-all"
                  >
                    {activeCategory?.name} ×
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Products grid */}
          {loading ? (
            <div className="py-20 flex flex-col items-center gap-4">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                className="w-10 h-10 rounded-full border-4 border-eco-200 border-t-eco-500"
              />
              <p className="text-sm text-eco-500 animate-pulse">Loading products…</p>
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
              <AnimatePresence mode="popLayout">
                {products.filter(Boolean).map((product, i) => (
                  <motion.div
                    key={product.id}
                    layout
                    custom={i}
                    variants={cardVariants}
                    initial="hidden"
                    animate="show"
                    exit="exit"
                  >
                    <Card hover glow className={`overflow-hidden h-full flex flex-col group bg-white border-eco-100/50 ${!product.is_available ? 'opacity-60 grayscale' : ''}`}>
                      <Link to={`/products/${product.slug}`} className="block">
                        <div className="aspect-square bg-gradient-to-br from-eco-50 to-eco-100 overflow-hidden relative">
                          {/* Badges */}
                          {product?.offer_info?.badge_label && (
                            <div className="absolute left-2 top-2 z-10">
                              <Badge variant="primary">{product?.offer_info.badge_label}</Badge>
                            </div>
                          )}
                          {!product.is_available && (
                            <div className="absolute left-2 top-2 z-10">
                              <Badge variant="neutral">Out of Stock</Badge>
                            </div>
                          )}

                          {/* Wishlist */}
                          {user && (
                            <motion.button
                              onClick={e => toggleWishlist(product.id, e)}
                              whileTap={{ scale: 0.85 }}
                              className="absolute top-2 right-2 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-white/85 hover:bg-white shadow-sm transition-all"
                            >
                              <svg width="16" height="16" viewBox="0 0 24 24"
                                fill={wishlist.has(product.id) ? '#ef4444' : 'none'}
                                stroke={wishlist.has(product.id) ? '#ef4444' : '#9ca3af'}
                                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                              </svg>
                            </motion.button>
                          )}

                          <img
                            src={product.image_url || `https://placehold.co/300x300/f0f7f0/3A7D44?text=${product.name?.charAt(0)}`}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            style={product.card_object_position ? { objectPosition: product.card_object_position } : {}}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-eco-900/25 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        </div>
                      </Link>

                      <div className="p-3 flex-1 flex flex-col">
                        {product.category_name && (
                          <Badge variant="eco" className="self-start mb-2 text-[10px]">{product.category_name}</Badge>
                        )}
                        <Link to={`/products/${product.slug}`}>
                          <h3 className="font-semibold text-eco-900 text-[13px] line-clamp-2 group-hover:text-primary-600 transition-colors leading-snug">
                            {product.name}
                          </h3>
                        </Link>

                        {product.cheapest_variant ? (
                          <p className="mt-1.5 text-base font-bold text-primary-600">
                            {formatPrice(product.cheapest_variant.price)}
                          </p>
                        ) : product?.offer_info ? (
                          <div className="mt-1.5">
                            <p className="text-base font-bold text-primary-600">{formatPrice(product?.offer_info.discounted_price)}</p>
                            <p className="text-xs text-gray-400 line-through">{formatPrice(product?.base_price)}</p>
                          </div>
                        ) : (
                          <p className="mt-1.5 text-base font-bold text-primary-600">
                            {product?.base_price ? formatPrice(product?.base_price) : 'Price on request'}
                          </p>
                        )}
                        {product.unit_label && <p className="text-[11px] text-gray-400 mt-0.5">{product.unit_label}</p>}

                        {product.average_rating > 0 && (
                          <div className="flex items-center gap-1 mt-1.5">
                            <StarRating rating={Math.round(product.average_rating)} size="sm" />
                            <span className="text-[11px] text-gray-400">({product.review_count})</span>
                          </div>
                        )}

                        <div className="mt-auto pt-3">
                          {product.is_available ? (
                            <div className="flex rounded overflow-hidden shadow-sm">
                              <button
                                onClick={(e) => handleAdd(product, e)}
                                disabled={adding === product.id}
                                className={`flex-1 flex items-center justify-center gap-1 text-[11px] sm:text-xs font-extrabold py-2.5 uppercase tracking-wide transition-all duration-200 active:scale-[0.98] ${
                                  addedId === product.id
                                    ? 'bg-eco-500 text-white'
                                    : 'bg-[#ff9f00] hover:bg-[#e8910a] text-white disabled:opacity-60'
                                }`}
                              >
                                {adding === product.id ? (
                                  <span className="flex items-center justify-center gap-1.5">
                                    <svg className="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24">
                                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                                    </svg>
                                    Adding…
                                  </span>
                                ) : addedId === product.id ? (
                                  <span className="flex items-center justify-center gap-1.5">
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7"/></svg>
                                    Added
                                  </span>
                                ) : (
                                  <>
                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                    Cart
                                  </>
                                )}
                              </button>
                              <div className="w-px bg-white/40 flex-shrink-0" />
                              <button
                                onClick={(e) => handleBuyNow(product, e)}
                                className="flex-1 flex items-center justify-center gap-1 text-[11px] sm:text-xs font-extrabold py-2.5 uppercase tracking-wide bg-[#fb641b] hover:bg-[#e55a15] text-white transition-all duration-200 active:scale-[0.98]"
                              >
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                                Buy Now
                              </button>
                            </div>
                          ) : (
                            <div className="w-full py-2.5 px-3 text-[11px] font-bold text-center text-gray-400 bg-gray-100 border border-gray-200 rounded">
                              Unavailable
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <EmptyState
              emoji="🔍"
              title="No products found"
              description="Try a different category or search term."
            >
              <Button variant="outline" onClick={() => { setLocalSearch(''); setSearchParams(new URLSearchParams()) }}>
                Clear Filters
              </Button>
            </EmptyState>
          )}
        </div>
      </main>
    </div>
  )
}
