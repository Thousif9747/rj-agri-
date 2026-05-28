import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { get } from '../../api/client'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import { formatPrice } from '../../utils/formatters'

export default function Home() {
  const [categories, setCategories] = useState([])
  const [featured, setFeatured] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [catRes, prodRes] = await Promise.all([
        get('/catalog/categories/'),
        get('/catalog/products/', { is_featured: true }),
      ])
      if (catRes.ok) setCategories(catRes.data.results || catRes.data)
      if (prodRes.ok) setFeatured(prodRes.data.results || prodRes.data)
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner /></div>

  return (
    <div>
      <section className="bg-gradient-to-br from-primary-900 via-primary-800 to-accent-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl"
          >
            <h1 className="text-4xl lg:text-5xl font-bold leading-tight">
              Shop Smarter,{' '}
              <span className="text-accent-300">Live Better</span>
            </h1>
            <p className="mt-4 text-lg text-gray-300 leading-relaxed">
              Discover premium products curated for your lifestyle. Fast delivery, 
              great prices, and exceptional quality — all in one place.
            </p>
            <Link to="/products">
              <Button size="lg" className="mt-8 !bg-white !text-primary-800 hover:!bg-gray-100">
                Explore Products
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Shop by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {categories.map((cat, i) => (
              <motion.div
                key={cat.id || cat.slug}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link to={`/products?category=${cat.slug}`}>
                  <Card hover className="p-6 text-center">
                    <div className="w-12 h-12 mx-auto bg-primary-100 rounded-full flex items-center justify-center mb-3">
                      <span className="text-xl">{cat.icon || '🛍️'}</span>
                    </div>
                    <h3 className="font-medium text-gray-900">{cat.name}</h3>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Featured Products</h2>
          <Link to="/products" className="text-sm font-medium text-primary-600 hover:text-primary-700">
            View All &rarr;
          </Link>
        </div>
        {featured.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link to={`/products/${product.slug}`}>
                  <Card hover className="overflow-hidden h-full flex flex-col">
                    <div className="aspect-square bg-gray-100 overflow-hidden">
                      <img
                        src={product.image_url || `https://placehold.co/300x300/f1f5f9/64748b?text=${product.name?.charAt(0)}`}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col">
                      <h3 className="font-medium text-gray-900 text-sm line-clamp-2">{product.name}</h3>
                      <p className="mt-1 text-lg font-bold text-primary-600">{formatPrice(product.base_price)}</p>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <EmptyState emoji="🌟" title="No featured products" description="Check back soon for our latest products." />
        )}
      </section>
    </div>
  )
}
