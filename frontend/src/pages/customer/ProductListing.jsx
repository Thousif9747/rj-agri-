import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { get } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import { formatPrice } from '../../utils/formatters'
import { NAV_LINKS } from '../../utils/constants'

const sortOptions = [
  { label: 'Newest', value: 'created_at' },
  { label: 'Price: Low to High', value: 'base_price' },
  { label: 'Price: High to Low', value: '-base_price' },
  { label: 'Name: A-Z', value: 'name' },
]

export default function ProductListing() {
  const { user } = useAuth()
  const { addItem, totalItems } = useCart()
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(null)

  const category = searchParams.get('category') || ''
  const ordering = searchParams.get('ordering') || 'created_at'
  const search = searchParams.get('search') || ''
  const activeCategory = categories.find(cat => cat.slug === category)

  useEffect(() => {
    get('/catalog/categories/').then(res => {
      if (res.ok) setCategories(res.data.results || res.data)
    })
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = { ordering }
    if (category) params.category = category
    if (search) params.search = search
    get('/catalog/products/', params)
      .then(res => {
        if (res.ok) setProducts(res.data.results || res.data)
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

  return (
    <div className="h-screen overflow-hidden bg-cream flex flex-col">
      <header className="h-16 shrink-0 border-b border-beige-200 bg-white/95 backdrop-blur flex items-center justify-between px-4 lg:px-6">
        <Link to="/" className="font-display text-xl font-bold text-primary-700 tracking-tight">
          GNS
        </Link>
        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map(link => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${isActive ? 'text-primary-600' : 'text-gray-600 hover:text-primary-500'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <Link to="/cart" className="relative text-gray-600 hover:text-primary-500 transition-colors">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-2 bg-primary-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full font-semibold">
                {totalItems > 99 ? '99+' : totalItems}
              </span>
            )}
          </Link>
          <span className="hidden sm:inline text-sm text-eco-800">{user?.full_name || user?.email || 'Guest'}</span>
          <Badge variant="eco">{user?.role === 'ADM' ? 'Admin' : 'Customer'}</Badge>
        </div>
      </header>

      <div className="flex flex-1 min-h-0 overflow-hidden">
        <aside className="w-72 shrink-0 border-r border-beige-200 bg-gradient-to-b from-white to-beige-50 overflow-y-auto">
          <div className="px-5 py-6 border-b border-beige-200/80">
            <p className="text-xs uppercase tracking-[0.3em] text-primary-600 mb-2">Collections</p>
            <h2 className="text-2xl font-bold text-eco-900">Products</h2>
            {search && <p className="mt-2 text-sm text-gray-500">Search results for "{search}"</p>}
          </div>

          <div className="p-4 space-y-2">
            <button
              type="button"
              onClick={() => updateParam('category', '')}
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
                onClick={() => updateParam('category', cat.slug)}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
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
                      <Card hover className="overflow-hidden h-full flex flex-col group">
                        <Link to={`/products/${product.slug}`}>
                          <div className="aspect-square bg-beige-100 overflow-hidden">
                            <img
                              src={product.image_url || `https://placehold.co/300x300/f1f5f9/64748b?text=${product.name?.charAt(0)}`}
                              alt={product.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          </div>
                        </Link>
                        <div className="p-4 flex-1 flex flex-col">
                          {product.category_name && (
                            <Badge variant="eco" className="self-start mb-2">
                              {product.category_name}
                            </Badge>
                          )}
                          <Link to={`/products/${product.slug}`}>
                            <h3 className="font-medium text-eco-900 text-sm line-clamp-2 group-hover:text-primary-600 transition-colors">
                              {product.name}
                            </h3>
                          </Link>
                          <p className="mt-1 text-lg font-bold text-primary-600">
                            {product.base_price ? formatPrice(product.base_price) : 'Price on request'}
                          </p>
                          <div className="mt-auto pt-3">
                            <Button
                              size="sm"
                              className="w-full rounded-full"
                              onClick={() => handleAdd(product)}
                              disabled={adding === product.id}
                            >
                              {adding === product.id ? 'Adding...' : 'Add to Cart'}
                            </Button>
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
    </div>
  )
}
