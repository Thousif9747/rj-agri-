import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { get, extractList } from '../../api/client'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import Badge from '../../components/ui/Badge'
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
      if (catRes.ok) setCategories(extractList(catRes.data))
      if (prodRes.ok) setFeatured(extractList(prodRes.data))
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner /></div>

  const floatingProducts = featured.slice(0, 3)

  return (
    <div className="bg-cream">
      <section className="relative min-h-[600px] h-screen flex items-center overflow-hidden" style={{ backgroundImage: 'linear-gradient(135deg, #3A7D44 0%, #235029 100%)' }}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(217,164,65,0.12),transparent_30%)]" />
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <svg className="absolute -top-24 -right-24 w-96 h-96 text-white/10" viewBox="0 0 200 200" fill="none">
            <path d="M100 0C155.228 0 200 44.7718 200 100C200 155.228 155.228 200 100 200C44.7718 200 0 155.228 0 100C0 44.7718 44.7718 0 100 0Z" fill="currentColor" opacity="0.25" />
            <path d="M100 30C138.66 30 170 61.3401 170 100C170 138.66 138.66 170 100 170C61.3401 170 30 138.66 30 100C30 61.3401 61.3401 30 100 30Z" fill="currentColor" opacity="0.45" />
          </svg>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 w-full">
          <div className="flex items-center gap-12 lg:gap-16">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex-1 max-w-2xl"
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold-500/20 border border-gold-500/30 text-gold-300 text-sm font-medium mb-6">
                🌿 Fresh picks for modern living
              </div>
              <h1 className="font-display text-5xl md:text-7xl lg:text-8xl text-white leading-tight mb-4">
                Shop Smarter
                <span className="block text-gold-400">Live Better</span>
              </h1>
              <div className="w-24 h-1 bg-gold-500 rounded-full mb-6" />
              <p className="text-lg md:text-xl text-white/80 mb-10 max-w-xl leading-relaxed">
                Discover premium products curated for your lifestyle. Fast delivery, great prices, and exceptional quality - all in one place.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/products">
                  <Button size="lg" className="bg-eco-50 text-eco-800 hover:bg-white hover:text-eco-700 shadow-lg px-10 font-semibold">
                    Shop Now
                  </Button>
                </Link>
                <Link to="/products">
                  <Button variant="outline" size="lg" className="border-white text-white hover:bg-white/10 px-10">
                    Explore Offers
                  </Button>
                </Link>
              </div>
            </motion.div>

            <div className="hidden lg:grid grid-cols-2 gap-4 shrink-0 w-[28rem]">
              <div className="glass-strong rounded-[2rem] p-4 shadow-modal col-span-2">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-primary-100 flex items-center justify-center text-3xl">🛍️</div>
                  <div>
                    <p className="text-sm text-gray-500">Curated storefront</p>
                    <h3 className="font-display text-2xl text-eco-900">EcoTrack-inspired UI</h3>
                  </div>
                </div>
              </div>
              {floatingProducts.map((product, index) => (
                <div key={product.id || index} className="glass-strong rounded-[2rem] p-4 shadow-modal">
                  <div className="aspect-square rounded-2xl overflow-hidden bg-beige-100">
                    <img
                      src={product.image_url || `https://placehold.co/400x400/f5e6d3/1a3d1f?text=${product.name?.charAt(0) || 'G'}`}
                      alt={product.name || 'Featured product'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="mt-4">
                    <Badge variant="gold" className="mb-2">Featured</Badge>
                    <h3 className="font-display text-xl text-eco-900 line-clamp-1">{product.name || 'Premium selection'}</h3>
                    <p className="text-primary-600 font-semibold mt-1">{product.base_price ? formatPrice(product.base_price) : 'New arrivals'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="font-display text-4xl md:text-5xl text-eco-800 mb-3">Shop by Category</h2>
            <div className="w-20 h-1 bg-accent-500 mx-auto mb-4 rounded-full" />
            <p className="text-gray-500 text-lg max-w-lg mx-auto">Browse the collections your customers reach for most.</p>
          </motion.div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
            {categories.map((cat, i) => (
              <motion.div
                key={cat.id || cat.slug}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link to={`/products?category=${cat.slug}`}>
                  <Card hover className="p-6 text-center h-full">
                    <div className="w-14 h-14 mx-auto bg-primary-100 rounded-2xl overflow-hidden mb-4">
                      {cat.image_url ? (
                        <img src={cat.image_url} alt={cat.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl">🛍️</div>
                      )}
                    </div>
                    <h3 className="font-medium text-eco-900">{cat.name}</h3>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-4xl text-eco-800">Featured Products</h2>
          <Link to="/products" className="text-sm font-medium text-primary-600 hover:text-primary-700">
            View All &rarr;
          </Link>
        </div>
        {featured.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {featured.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link to={`/products/${product.slug}`}>
                  <Card hover className="overflow-hidden h-full flex flex-col group">
                    <div className="aspect-square bg-beige-100 overflow-hidden">
                      <img
                        src={product.image_url || `https://placehold.co/300x300/f1f5f9/64748b?text=${product.name?.charAt(0)}`}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col">
                      <Badge variant="eco" className="self-start mb-2">Featured</Badge>
                      <h3 className="font-medium text-eco-900 text-sm line-clamp-2">{product.name}</h3>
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
