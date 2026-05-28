import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { get } from '../../api/client'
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
      if (catRes.ok) setCategories(catRes.data.results || catRes.data)
      if (prodRes.ok) setFeatured(prodRes.data.results || prodRes.data)
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner /></div>

  const heroProducts = featured.slice(0, 4)
  const categoryPreview = categories.slice(0, 4)
  const moreCategories = categories.slice(0, 6)

  return (
    <div className="bg-cream">
      <section className="relative overflow-hidden bg-gradient-to-br from-eco-900 via-eco-800 to-emerald-950 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent_34%),radial-gradient(circle_at_bottom_left,rgba(217,164,65,0.16),transparent_30%)]" />
        <div className="absolute inset-0 opacity-25 bg-[linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] bg-[size:60px_60px]" />

        <div className="relative max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
          <div className="grid items-stretch gap-6 xl:grid-cols-[1.05fr_1.1fr_0.75fr]">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65 }}
              className="flex h-full flex-col justify-between rounded-[2.25rem] border border-white/10 bg-white/8 p-8 lg:p-10 backdrop-blur"
            >
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-white/85 backdrop-blur">
                  Curated essentials for modern living
                </div>
                <h1 className="mt-6 font-display text-5xl md:text-7xl leading-[0.95]">
                  Shop smarter.
                  <span className="block text-gold-400">Live better.</span>
                </h1>
                <p className="mt-6 max-w-2xl text-lg md:text-xl leading-relaxed text-white/75">
                  Discover premium products, fast delivery, and thoughtful curation in one refined storefront built to make browsing feel effortless.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/products">
                  <Button size="lg" className="bg-white text-eco-900 hover:bg-beige-50 shadow-xl px-10 font-semibold">
                    Shop Now
                  </Button>
                </Link>
                <Link to="/products?sort=featured">
                  <Button variant="outline" size="lg" className="border-white/25 text-white hover:bg-white/10 px-10">
                    Explore Featured
                  </Button>
                </Link>
              </div>

              <div className="mt-10 grid gap-4 sm:grid-cols-3">
                {[
                  { label: 'Fast delivery', value: '24-48 hrs' },
                  { label: 'Curated picks', value: 'Premium only' },
                  { label: 'Support', value: 'Always on' },
                ].map(item => (
                  <div key={item.label} className="rounded-2xl border border-white/10 bg-white/8 p-4 backdrop-blur">
                    <p className="text-xs uppercase tracking-[0.2em] text-white/55">{item.label}</p>
                    <p className="mt-2 text-base font-semibold text-white">{item.value}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="grid gap-4"
            >
              <div className="rounded-[2rem] border border-white/10 bg-white/10 p-5 backdrop-blur shadow-2xl">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-white/65">Storefront snapshot</p>
                    <h3 className="mt-1 font-display text-2xl text-white">EcoTrack-inspired UI</h3>
                  </div>
                  <div className="rounded-2xl bg-gold-500/15 px-4 py-2 text-right">
                    <p className="text-xs uppercase tracking-[0.18em] text-gold-200">Featured</p>
                    <p className="text-sm font-semibold text-white">{featured.length} products</p>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {heroProducts.map((product, index) => (
                  <motion.div
                    key={product.id || index}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.12 + index * 0.06 }}
                    className="rounded-[2rem] border border-white/10 bg-white/10 p-4 backdrop-blur shadow-xl"
                  >
                    <div className="aspect-[4/3] rounded-[1.5rem] overflow-hidden bg-white/10">
                      <img
                        src={product.image_url || `https://placehold.co/600x450/f5e6d3/1a3d1f?text=${product.name?.charAt(0) || 'G'}`}
                        alt={product.name || 'Featured product'}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="mt-4">
                      <Badge variant="gold" className="mb-2">Featured</Badge>
                      <h3 className="font-display text-xl text-white line-clamp-1">{product.name || 'Premium selection'}</h3>
                      <p className="mt-1 text-white/75">
                        {product.base_price ? formatPrice(product.base_price) : 'New arrival'}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.aside
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16 }}
              className="flex h-full flex-col gap-4 rounded-[2.25rem] border border-white/10 bg-white/8 p-6 lg:p-7 backdrop-blur"
            >
              <div>
                <p className="text-sm text-white/65">Quick browse</p>
                <h3 className="mt-1 font-display text-2xl text-white">Popular collections</h3>
              </div>

              <div className="space-y-2">
                {moreCategories.length > 0 ? moreCategories.map(cat => (
                  <Link
                    key={cat.id || cat.slug}
                    to={`/products?category=${cat.slug}`}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/8 px-4 py-3 text-sm text-white/90 hover:bg-white/12 transition-colors"
                  >
                    <span className="font-medium">{cat.name}</span>
                    <span className="text-xs text-white/55">{cat.slug}</span>
                  </Link>
                )) : (
                  <div className="rounded-2xl border border-white/10 bg-white/8 px-4 py-3 text-sm text-white/70">
                    No categories yet
                  </div>
                )}
              </div>

              <div className="mt-auto rounded-[1.75rem] border border-white/10 bg-black/10 p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-white/55">Why shop here</p>
                <ul className="mt-3 space-y-3 text-sm text-white/80">
                  <li>• Handpicked featured products</li>
                  <li>• Smooth browsing and fast checkout</li>
                  <li>• Clear pricing and clean product cards</li>
                </ul>
              </div>
            </motion.aside>
          </div>
        </div>
      </section>

      {categoryPreview.length > 0 && (
        <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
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

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {categoryPreview.map((cat, i) => (
              <motion.div
                key={cat.id || cat.slug}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link to={`/products?category=${cat.slug}`}>
                  <Card hover className="p-6 text-center h-full">
                    {cat.image ? (
                      <div className="w-20 h-20 mx-auto rounded-2xl overflow-hidden mb-4">
                        <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-14 h-14 mx-auto bg-primary-100 rounded-2xl flex items-center justify-center mb-4 text-lg font-semibold text-eco-800">
                        {cat.name?.charAt(0) || 'C'}
                      </div>
                    )}
                    <h3 className="font-medium text-eco-900">{cat.name}</h3>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-primary-600 mb-2">Featured picks</p>
            <h2 className="font-display text-4xl text-eco-800">Products worth exploring</h2>
          </div>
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
                      <p className="mt-1 text-lg font-bold text-primary-600">
                        {product.base_price ? formatPrice(product.base_price) : 'Price on request'}
                      </p>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <EmptyState emoji="*" title="No featured products" description="Check back soon for our latest products." />
        )}
      </section>
    </div>
  )
}
