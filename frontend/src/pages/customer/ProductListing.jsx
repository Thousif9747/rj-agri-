import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { get } from '../../api/client'
import { useCart } from '../../context/CartContext'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import { formatPrice } from '../../utils/formatters'

const sortOptions = [
  { label: 'Newest', value: 'created_at' },
  { label: 'Price: Low to High', value: 'base_price' },
  { label: 'Price: High to Low', value: '-base_price' },
  { label: 'Name: A-Z', value: 'name' },
]

export default function ProductListing() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { addItem } = useCart()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(null)

  const category = searchParams.get('category') || ''
  const ordering = searchParams.get('ordering') || 'created_at'
  const search = searchParams.get('search') || ''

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <section className="relative overflow-hidden rounded-[2rem] glass-strong p-8 lg:p-12 mb-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(58,125,68,0.08),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(217,164,65,0.08),transparent_30%)]" />
        <div className="relative flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div>
            <Badge variant="gold" className="mb-4">Collections</Badge>
            <h1 className="font-display text-4xl md:text-5xl text-eco-800">Products</h1>
            {search && <p className="text-sm text-gray-500 mt-2">Search results for "{search}"</p>}
          </div>
          <div className="flex items-center gap-3">
            <select
              value={ordering}
              onChange={e => updateParam('ordering', e.target.value)}
              className="px-4 py-3 rounded-full border border-beige-300 bg-white/90 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {sortOptions.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap gap-2 mb-8">
        <button
          onClick={() => updateParam('category', '')}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            !category ? 'bg-primary-500 text-white' : 'bg-beige-100 text-gray-600 hover:bg-beige-200'
          }`}
        >
          All
        </button>
        {categories.map(cat => (
          <button
            key={cat.slug}
            onClick={() => updateParam('category', cat.slug)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              category === cat.slug ? 'bg-primary-500 text-white' : 'bg-beige-100 text-gray-600 hover:bg-beige-200'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-20"><Spinner /></div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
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
                      {formatPrice(product.base_price)}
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
          <Link to="/products">
            <Button variant="outline">Clear Filters</Button>
          </Link>
        </EmptyState>
      )}
    </div>
  )
}
