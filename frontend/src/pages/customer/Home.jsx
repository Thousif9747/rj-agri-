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

  const categoryPreview = categories.slice(0, 4)
  const moreCategories = categories.slice(0, 6)

  return (
    <div className="bg-cream">
      <section className="relative overflow-hidden bg-gradient-to-br from-[#edf2e7] via-[#e2eadb] to-[#d9e3d0] text-eco-900">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(58,125,68,0.08),transparent_32%),radial-gradient(circle_at_bottom_left,rgba(217,164,65,0.08),transparent_28%)]" />
        <div className="absolute inset-0 opacity-[0.10] bg-[linear-gradient(rgba(26,61,31,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(26,61,31,0.12)_1px,transparent_1px)] bg-[size:60px_60px]" />

        <div className="relative max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
          <div className="grid items-stretch gap-6 xl:grid-cols-[1.05fr_1.1fr_0.75fr]">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65 }}
              className="flex h-full flex-col justify-between rounded-[2.25rem] border border-eco-900/10 bg-white/62 p-8 lg:p-10 shadow-[0_20px_60px_rgba(26,61,31,0.09)] backdrop-blur-md"
            >
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-eco-900/12 bg-white/70 px-4 py-2 text-sm text-eco-700 backdrop-blur">
                  Curated essentials for modern living
                </div>
                <h1 className="mt-6 font-display text-5xl md:text-7xl leading-[0.95] text-eco-900">
                  Shop smarter.
                  <span className="block text-gold-400">Live better.</span>
                </h1>
                <p className="mt-6 max-w-2xl text-lg md:text-xl leading-relaxed text-eco-800">
                  Discover premium products, fast delivery, and thoughtful curation in one refined storefront built to make browsing feel effortless.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/products">
                  <Button size="lg" className="!bg-white !text-eco-900 hover:!bg-beige-50 shadow-xl px-10 font-semibold">
                    Shop Now
                  </Button>
                </Link>
                <Link to="/products?sort=featured">
                  <Button variant="outline" size="lg" className="border-eco-900/18 text-eco-800 hover:bg-white/80 px-10">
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
                  <div key={item.label} className="rounded-2xl border border-eco-900/10 bg-white/68 p-4 backdrop-blur">
                    <p className="text-xs uppercase tracking-[0.2em] text-eco-500">{item.label}</p>
                    <p className="mt-2 text-base font-semibold text-eco-900">{item.value}</p>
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
              <div className="rounded-[2rem] border border-eco-900/10 bg-white/64 p-5 backdrop-blur-md shadow-[0_20px_50px_rgba(26,61,31,0.07)]">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-eco-500">Storefront snapshot</p>
                    <h3 className="mt-1 font-display text-2xl text-eco-900">EcoTrack-inspired UI</h3>
                  </div>
                  <div className="rounded-2xl bg-gold-100 px-4 py-2 text-right ring-1 ring-gold-200/80">
                    <p className="text-xs uppercase tracking-[0.18em] text-gold-700">Curated</p>
                    <p className="text-sm font-semibold text-eco-900">{featured.length} products</p>
                  </div>
                </div>
              </div>

              <div className="rounded-[2rem] border border-eco-900/10 bg-white/64 p-5 backdrop-blur-md shadow-[0_20px_50px_rgba(26,61,31,0.07)]">
                <p className="text-xs uppercase tracking-[0.22em] text-eco-500">Focus</p>
                <h3 className="mt-2 font-display text-3xl text-eco-900">One clean featured collection</h3>
                <p className="mt-3 text-sm leading-relaxed text-eco-700">
                  The home page now keeps the spotlight on the main featured section below, so products do not repeat across multiple hero blocks.
                </p>
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  {[
                    { label: 'New arrivals', value: 'Fresh drops' },
                    { label: 'Best sellers', value: 'Top picks' },
                    { label: 'Edited range', value: 'Fewer repeats' },
                  ].map(item => (
                    <div key={item.label} className="rounded-2xl border border-eco-900/10 bg-beige-50/90 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-eco-500">{item.label}</p>
                      <p className="mt-2 text-sm font-semibold text-eco-900">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            <motion.aside
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16 }}
              className="flex h-full flex-col gap-4 rounded-[2.25rem] border border-eco-900/10 bg-white/64 p-6 lg:p-7 backdrop-blur-md shadow-[0_20px_50px_rgba(26,61,31,0.07)]"
            >
              <div>
                <p className="text-sm text-eco-500">Quick browse</p>
                <h3 className="mt-1 font-display text-2xl text-eco-900">Popular collections</h3>
              </div>

              <div className="space-y-2">
                {moreCategories.length > 0 ? moreCategories.map(cat => (
                  <Link
                    key={cat.id || cat.slug}
                    to={`/products?category=${cat.slug}`}
                    className="flex items-center justify-between rounded-2xl border border-eco-900/10 bg-white/68 px-4 py-3 text-sm text-eco-900 hover:bg-beige-50 transition-colors"
                  >
                    <span className="font-medium">{cat.name}</span>
                    <span className="text-xs text-eco-500">{cat.slug}</span>
                  </Link>
                )) : (
                  <div className="rounded-2xl border border-eco-900/10 bg-white/68 px-4 py-3 text-sm text-eco-700">
                    No categories yet
                  </div>
                )}
              </div>

              <div className="mt-auto rounded-[1.75rem] border border-eco-900/10 bg-white/68 p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-eco-500">Why shop here</p>
                <ul className="mt-3 space-y-3 text-sm text-eco-700">
                  <li>- Handpicked collections, not product overload</li>
                  <li>- Smooth browsing and fast checkout</li>
                  <li>- Clear pricing and clean product cards</li>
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
            {featured.slice(0, 4).map((product, i) => (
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
