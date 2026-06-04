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
  const heroProducts = featured.slice(0, 2)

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
                      {product.offer_info ? (
                        <>
                          <p className="mt-1 text-white font-semibold">{formatPrice(product.offer_info.discounted_price)}</p>
                          <p className="text-xs text-white/55 line-through">{formatPrice(product.base_price)}</p>
                        </>
                      ) : (
                        <p className="mt-1 text-white/75">
                          {product.base_price ? formatPrice(product.base_price) : 'New arrival'}
                        </p>
                      )}
                    </div>
                  </motion.div>
                ))}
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
                      {product.offer_info ? (
                        <>
                          <p className="mt-1 text-lg font-bold text-primary-600">{formatPrice(product.offer_info.discounted_price)}</p>
                          <p className="text-xs text-gray-400 line-through">{formatPrice(product.base_price)}</p>
                        </>
                      ) : (
                        <p className="mt-1 text-lg font-bold text-primary-600">
                          {product.base_price ? formatPrice(product.base_price) : 'Price on request'}
                        </p>
                      )}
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

      <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 pb-16 lg:pb-20">
        <div className="text-center mb-10">
          <p className="text-xs uppercase tracking-[0.28em] text-primary-600 mb-2">Find Us</p>
          <h2 className="font-display text-4xl md:text-5xl text-eco-800">Our Location</h2>
          <div className="w-20 h-1 bg-accent-500 mx-auto mt-3 rounded-full" />
        </div>

        <a
          href="https://maps.google.com/maps?daddr=GNS+Factory+Road,+Jadigenahalli,+Karnataka+562114"
          target="_blank"
          rel="noopener noreferrer"
          className="group block rounded-[2rem] overflow-hidden border border-beige-200 bg-white shadow-sm hover:shadow-lg hover:border-primary-300 transition-all"
        >
          <div className="grid md:grid-cols-2">
            <div className="relative min-h-[280px] overflow-hidden">
              <iframe
                title="Store Location"
                src="https://maps.google.com/maps?q=GNS+Factory+Road,+Jadigenahalli,+Karnataka+562114&output=embed"
                className="absolute inset-0 w-full h-full pointer-events-none"
                style={{ border: 0 }}
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black/5 group-hover:bg-black/10 transition-colors" />
            </div>

            <div className="p-8 flex flex-col justify-center">
              <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>

              <h3 className="font-display text-2xl text-eco-800 mb-1">GNS</h3>
              <p className="text-gray-600 text-lg leading-relaxed mb-5">
                GNS Factory Road<br />
                Jadigenahalli, Karnataka<br />
                562114
              </p>

              <div className="space-y-3 text-sm text-gray-500">
                <div className="flex items-center gap-3">
                  <svg className="w-4 h-4 flex-shrink-0 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Mon – Sat: 10:00 AM – 8:00 PM</span>
                </div>
                <div className="flex items-center gap-3">
                  <svg className="w-4 h-4 flex-shrink-0 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <span>+91 XXXXXXXXXX</span>
                </div>
              </div>
            </div>
          </div>
        </a>

      </section>
    </div>
  )
}
