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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          {search && <p className="text-sm text-gray-500 mt-1">Search results for "{search}"</p>}
        </div>
        <div className="flex items-center gap-3">
          <select
            value={ordering}
            onChange={e => updateParam('ordering', e.target.value)}
            className="px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            {sortOptions.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        <button
          onClick={() => updateParam('category', '')}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
            !category ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          All
        </button>
        {categories.map(cat => (
          <button
            key={cat.slug}
            onClick={() => updateParam('category', cat.slug)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              category === cat.slug ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-20"><Spinner /></div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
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
                <Card className="overflow-hidden h-full flex flex-col">
                  <Link to={`/products/${product.slug}`}>
                    <div className="aspect-square bg-gray-100 overflow-hidden">
                      <img
                        src={product.image_url || `https://placehold.co/300x300/f1f5f9/64748b?text=${product.name?.charAt(0)}`}
                        alt={product.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  </Link>
                  <div className="p-4 flex-1 flex flex-col">
                    {product.category_name && (
                      <Badge className="bg-primary-50 text-primary-700 self-start mb-2">
                        {product.category_name}
                      </Badge>
                    )}
                    <Link to={`/products/${product.slug}`}>
                      <h3 className="font-medium text-gray-900 text-sm line-clamp-2 hover:text-primary-600 transition-colors">
                        {product.name}
                      </h3>
                    </Link>
                    <p className="mt-1 text-lg font-bold text-primary-600">
                      {formatPrice(product.base_price)}
                    </p>
                    <div className="mt-auto pt-3">
                      <Button
                        size="sm"
                        className="w-full"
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
