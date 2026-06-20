import { useEffect, useMemo, useState, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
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
  { label: 'Newest', value: 'created_at' },
  { label: 'Price: Low to High', value: 'base_price' },
  { label: 'Price: High to Low', value: '-base_price' },
  { label: 'Name: A-Z', value: 'name' },
]

export default function ProductListing() {
  const { user } = useAuth()
  const { addItem } = useCart()
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(null)
  const [wishlist, setWishlist] = useState(new Set())

  useEffect(() => {
    if (user) {
      get('/commerce/wishlist-items/').then(res => {
        if (res.ok) {
          const items = extractList(res.data)
          setWishlist(new Set(items.map(i => i.product)))
        }
      })
    }
  }, [user])

  async function toggleWishlist(productId) {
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
    get('/catalog/categories/').then(res => {
      if (res.ok) setCategories(extractList(res.data))
    })
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = { ordering }
    if (category) params.category = category
    if (search) params.search = search
    get('/catalog/products/', params)
      .then(res => {
        if (res.ok) setProducts(extractList(res.data))
        else setProducts([])
      })
      .finally(() => setLoading(false))
  }, [category, ordering, search])

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    setSearchParams(next)
  }

  async function handleAdd(product) {
    setAdding(product.id)
    await addItem(product)
    setAdding(null)
  }

  const filteredCount = useMemo(() => products.length, [products])
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const sidebarRef = useRef(null)

  return (
    <div className="flex flex-1 min-h-0 overflow-hidden bg-cream">
        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <aside
          ref={sidebarRef}
          className={`fixed lg:static inset-y-0 left-0 z-50 w-72 shrink-0 border-r border-beige-200 bg-gradient-to-b from-white to-beige-50 overflow-y-auto transition-transform duration-300 lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="px-5 py-6 border-b border-beige-200/80">
            <div className="flex items-center justify-between lg:hidden mb-2">
              <p className="text-xs uppercase tracking-[0.3em] text-primary-600">Filters</p>
              <button onClick={() => setSidebarOpen(false)} className="p-1 text-gray-500 hover:text-gray-700">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <p className="text-xs uppercase tracking-[0.3em] text-primary-600 mb-2">Collections</p>
            <h2 className="text-2xl font-bold text-eco-900">Products</h2>
            {search && <p className="mt-2 text-sm text-gray-500">Search results for "{search}"</p>}
          </div>

          <div className="p-4 space-y-2">
            <button
              type="button"
              onClick={() => { updateParam('category', ''); setSidebarOpen(false) }}
              className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border text-left transition-all ${
                !category
                  ? 'bg-primary-50 text-primary-700 border-primary-200 shadow-sm'
                  : 'bg-white text-gray-700 border-beige-200 hover:bg-beige-50 hover:border-primary-200'
              }`}
            >
              <span className="font-medium">All</span>
              <span className="text-xs text-gray-500">{filteredCount}</span>
            </button>

            {categories.map(cat => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => { updateParam('category', cat.slug); setSidebarOpen(false) }}
                className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border text-left transition-all ${
                  category === cat.slug
                    ? 'bg-primary-50 text-primary-700 border-primary-200 shadow-sm'
                    : 'bg-white text-gray-700 border-beige-200 hover:bg-beige-50 hover:border-primary-200'
                }`}
              >
                <span className="font-medium">{cat.name}</span>
                <span className="text-xs text-gray-500">{cat.slug}</span>
              </button>
            ))}
          </div>

          <div className="px-4 pb-6">
            <Card className="p-4 bg-white/90 border-beige-200 shadow-card">
              <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Current filter</p>
              <p className="mt-2 font-semibold text-eco-900">
                {activeCategory ? activeCategory.name : 'All products'}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {search ? `Searching for "${search}"` : 'Use the category list to narrow results.'}
              </p>
            </Card>
          </div>
        </aside>

        <main className="flex-1 min-w-0 overflow-y-auto">
          <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
            {/* Mobile filter toggle */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden flex items-center gap-2 mb-4 px-4 py-2.5 rounded-xl border border-beige-300 bg-white text-sm font-medium text-gray-700 shadow-sm hover:bg-beige-50"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
              Filters
              {category && <span className="ml-1 px-1.5 py-0.5 rounded-full bg-primary-100 text-primary-700 text-[10px] font-semibold">1</span>}
            </button>
            <section className="rounded-[2rem] overflow-hidden border border-beige-200 bg-white/90 shadow-card mb-6">
              <div className="p-6 lg:p-8 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.28em] text-primary-600 mb-2">Storefront</p>
                  <h1 className="font-display text-4xl text-eco-800">Browse Products</h1>
                  <p className="mt-2 text-gray-600">A clean collection view with the same left-rail structure as the admin screen.</p>
                </div>

                <div className="flex items-center gap-3">
                  <select
                    value={ordering}
                    onChange={e => updateParam('ordering', e.target.value)}
                    className="px-4 py-3 rounded-2xl border border-beige-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    {sortOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {loading ? (
              <div className="py-20"><Spinner /></div>
            ) : products.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                <AnimatePresence mode="popLayout">
                  {products.map((product, i) => (
                    <motion.div
                      key={product.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: i * 0.03 }}
                    >
                      <Card hover className={`overflow-hidden h-full flex flex-col group ${!product.is_available ? 'opacity-60 grayscale' : ''}`}>
                        <Link to={`/products/${product.slug}`}>
                          <div className="aspect-square bg-beige-100 overflow-hidden relative">
                            {product.offer_info?.badge_label && (
                              <span className="absolute top-2 left-2 z-10 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-red-500 text-white shadow-md">
                                {product.offer_info.badge_label}
                              </span>
                            )}
                            {!product.is_available && (
                              <span className="absolute top-2 left-2 z-10 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-gray-700 text-white shadow-md">
                                Not Available
                              </span>
                            )}
                            {user && (
                              <button
                                onClick={e => { e.preventDefault(); toggleWishlist(product.id) }}
                                className="absolute top-2 right-2 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-white/80 hover:bg-white shadow-sm transition-colors"
                              >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill={wishlist.has(product.id) ? '#ef4444' : 'none'} stroke={wishlist.has(product.id) ? '#ef4444' : '#6b7280'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                                </svg>
                              </button>
                            )}
                            <img
                              src={product.image_url || `https://placehold.co/300x300/f1f5f9/64748b?text=${product.name?.charAt(0)}`}
                              alt={product.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              style={product.card_object_position ? { objectPosition: product.card_object_position } : {}}
                            />
                          </div>
                        </Link>
                        <div className="p-2.5 flex-1 flex flex-col">
                          {product.category_name && (
                            <Badge variant="eco" className="self-start mb-2">
                              {product.category_name}
                            </Badge>
                          )}
                          <Link to={`/products/${product.slug}`}>
                            <h3 className="font-medium text-eco-900 text-[13px] line-clamp-2 group-hover:text-primary-600 transition-colors">
                              {product.name}
                            </h3>
                          </Link>
                          {product.offer_info ? (
                            <div className="mt-1">
                              <p className="text-base font-bold text-primary-600">
                                {formatPrice(product.offer_info.discounted_price)}
                              </p>
                              <p className="text-sm text-gray-400 line-through">
                                {formatPrice(product.base_price)}
                              </p>
                            </div>
                          ) : (
                            <p className="mt-1 text-base font-bold text-primary-600">
                              {product.base_price ? formatPrice(product.base_price) : 'Price on request'}
                            </p>
                          )}
                          {product.average_rating && (
                            <div className="flex items-center gap-1 mt-1">
                              <StarRating rating={Math.round(product.average_rating)} size="sm" />
                              <span className="text-xs text-gray-400">({product.review_count})</span>
                            </div>
                          )}
                          <div className="mt-auto pt-3">
                            {product.is_available ? (
                              <Button
                                size="sm"
                                className="w-full rounded-full"
                                onClick={() => handleAdd(product)}
                                disabled={adding === product.id}
                              >
                                {adding === product.id ? 'Adding...' : 'Add to Cart'}
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                className="w-full rounded-full"
                                disabled
                                variant="ghost"
                              >
                                Unavailable
                              </Button>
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
                <Button variant="outline" onClick={() => setSearchParams(new URLSearchParams())}>
                  Clear Filters
                </Button>
              </EmptyState>
            )}
          </div>
        </main>
      </div>
  )
}
