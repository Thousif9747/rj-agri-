import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { get, extractList } from '../../api/client'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import Badge from '../../components/ui/Badge'
import AutoCarousel from '../../components/ui/AutoCarousel'
import { formatPrice } from '../../utils/formatters'

export default function Home() {
  const [categories, setCategories] = useState([])
  const [featured, setFeatured] = useState([])
  const [bannerSlides, setBannerSlides] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [catRes, bannerRes, adRes, prodRes] = await Promise.all([
        get('/catalog/categories/'),
        get('/catalog/products/', { homepage_banner: true }),
        get('/catalog/ad-banners/'),
        get('/catalog/products/', { is_featured: true }),
      ])
      if (catRes.ok) setCategories(extractList(catRes.data))
      const productSlides = bannerRes.ok
        ? extractList(bannerRes.data).flatMap(product =>
            (product.homepage_banner_images || []).map((image, index) => ({
              kind: 'product',
              id: `${product.id}-${image.id || index}`,
              image_url: image.image_url,
              product_slug: product.slug,
              product_name: product.name,
              category_name: product.category_name,
              offer_info: product.offer_info,
              base_price: product.base_price,
            }))
          )
        : []
      const adSlides = adRes.ok
        ? extractList(adRes.data).map((ad, index) => ({
            kind: 'ad',
            id: ad.id || `ad-${index}`,
            image_url: ad.image_url,
            product_slug: '',
            product_name: ad.title || 'Advertisement',
            category_name: 'External ad',
            offer_info: null,
            base_price: null,
            link_url: ad.link_url || '',
            title: ad.title || '',
          }))
        : []
      setBannerSlides([...adSlides, ...productSlides])
      if (prodRes.ok) setFeatured(extractList(prodRes.data))
      setLoading(false)
    }
    load()
  }, [])

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><Spinner /></div>
  }

  const heroProducts = bannerSlides.length > 0
    ? bannerSlides.slice(0, 6)
    : featured.slice(0, 5).map(product => ({
        id: product.id,
        image_url: product.image_url,
        product_slug: product.slug,
        product_name: product.name,
        category_name: product.category_name,
        offer_info: product.offer_info,
        base_price: product.base_price,
      }))
  const categoryPreview = categories.slice(0, 4)
  const moreCategories = categories.slice(0, 6)
  const heroProducts = featured.slice(0, 2)

  return (
    <div className="bg-[#f4faf4]">
      <section className="relative overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(58,125,68,0.18),transparent_30%),radial-gradient(circle_at_top_right,rgba(35,80,41,0.16),transparent_28%),linear-gradient(135deg,#f8fff8_0%,#eaf6ea_52%,#dbebdc_100%)] text-eco-900">
        <div className="absolute inset-0 opacity-[0.12] bg-[linear-gradient(rgba(26,61,31,0.10)_1px,transparent_1px),linear-gradient(90deg,rgba(26,61,31,0.10)_1px,transparent_1px)] bg-[size:64px_64px]" />
        <div className="absolute -top-24 right-[-4rem] h-72 w-72 rounded-full bg-primary-300/25 blur-3xl" />
        <div className="absolute -bottom-24 left-[-5rem] h-80 w-80 rounded-full bg-eco-300/25 blur-3xl" />

        <div className="relative max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 pb-12 lg:pt-12 lg:pb-16">
          <div className="grid items-stretch gap-4 xl:grid-cols-[0.95fr_1.25fr]">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex h-full flex-col justify-between rounded-[2.25rem] border border-white/70 bg-white/82 p-6 lg:p-8 shadow-[0_20px_70px_rgba(26,61,31,0.10)] backdrop-blur-xl"
            >
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-primary-200 bg-primary-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-primary-700">
                  Today&apos;s picks
                </div>
                <h1 className="mt-6 max-w-xl font-display text-5xl md:text-7xl leading-[0.95] text-eco-900">
                  Fresh products.
                  <span className="block text-primary-500">Simple shopping.</span>
                </h1>
                <p className="mt-5 max-w-xl text-base md:text-lg leading-relaxed text-eco-800">
                  Browse featured products, explore collections, and move through the store with a smoother, more visual ecommerce experience.
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link to="/products">
                    <Button size="lg" className="!bg-eco-900 !text-white hover:!bg-eco-800 px-8 shadow-lg">
                      Shop Now
                    </Button>
                  </Link>
                  <Link to="/products?sort=featured">
                    <Button variant="outline" size="lg" className="border-eco-900/15 bg-white/80 text-eco-800 hover:bg-white px-8">
                      Featured Products
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="mt-7 grid gap-3 sm:grid-cols-3">
                {[
                  { label: 'Fast dispatch', value: '24-48 hrs' },
                  { label: 'Fresh stock', value: 'Updated daily' },
                  { label: 'Easy returns', value: 'Simple process' },
                ].map(item => (
                  <div key={item.label} className="rounded-2xl border border-eco-900/10 bg-white/90 p-4">
                    <p className="text-[11px] uppercase tracking-[0.22em] text-eco-500">{item.label}</p>
                    <p className="mt-2 text-sm font-semibold text-eco-900">{item.value}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="flex h-full flex-col gap-3"
            >
              <div className="rounded-[2rem] border border-white/70 bg-white/72 px-5 py-3.5 shadow-[0_18px_55px_rgba(26,61,31,0.08)] backdrop-blur-xl">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-eco-500">Homepage banners</p>
                    <h2 className="mt-1 font-display text-2xl text-eco-900">Auto scrolling ads</h2>
                  </div>
                  <div className="rounded-2xl bg-primary-100 px-4 py-2 text-right ring-1 ring-primary-200">
                    <p className="text-[11px] uppercase tracking-[0.18em] text-primary-700">Live</p>
                    <p className="text-sm font-semibold text-eco-900">{heroProducts.length} slides</p>
                  </div>
                </div>
              </div>

              {heroProducts.length > 0 ? (
                <AutoCarousel
                  slides={heroProducts}
                  interval={4200}
                  className="rounded-[2.25rem] border border-white/70 bg-white/72 p-3 shadow-[0_20px_70px_rgba(26,61,31,0.10)] backdrop-blur-xl"
                  viewportClassName="rounded-[1.85rem]"
                  slideClassName="h-full"
                  showControls
                  showDots
                  renderSlide={(product) => (
                    product.kind === 'ad' && product.link_url ? (
                      <a href={product.link_url} target="_blank" rel="noreferrer" className="block h-full">
                        <div className="grid h-full gap-3 rounded-[1.6rem] bg-gradient-to-br from-[#edf9ed] via-[#cfead0] to-[#8fc08f] p-3 lg:grid-cols-[1.12fr_0.88fr]">
                          <div className="flex h-full flex-col justify-between rounded-[1.4rem] bg-white/82 p-3.5 text-eco-900">
                            <div>
                              <Badge variant="eco" className="mb-2.5">Advertisement</Badge>
                              <h3 className="font-display text-2xl lg:text-[2.15rem] leading-tight">{product.product_name}</h3>
                              {product.category_name && (
                                <p className="mt-2.5 text-sm font-medium text-eco-700">{product.category_name}</p>
                              )}
                            </div>
                            <div className="mt-4">
                              <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-eco-800">External link</span>
                            </div>
                          </div>

                          <div className="relative min-h-[250px] overflow-hidden rounded-[1.4rem] bg-[#eef8ee]">
                            <img
                              src={product.image_url || `https://placehold.co/900x900/d4ebd4/1a3d1f?text=${product.product_name?.charAt(0) || 'A'}`}
                              alt={product.product_name}
                              className="h-full w-full object-cover"
                            />
                            <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-white/92 p-3 shadow-lg ring-1 ring-black/5">
                              <p className="text-[11px] uppercase tracking-[0.18em] text-primary-700">Advertisement</p>
                              <p className="mt-1 text-sm font-semibold text-eco-900 line-clamp-1">{product.product_name}</p>
                            </div>
                          </div>
                        </div>
                      </a>
                    ) : (
                      <Link to={`/products/${product.product_slug}`} className="block h-full">
                      <div className="grid h-full gap-3 rounded-[1.6rem] bg-gradient-to-br from-[#edf9ed] via-[#cfead0] to-[#8fc08f] p-3 lg:grid-cols-[1.12fr_0.88fr]">
                        <div className="flex h-full flex-col justify-between rounded-[1.4rem] bg-white/82 p-3.5 text-eco-900">
                          <div>
                            <Badge variant="eco" className="mb-2.5">Featured</Badge>
                            <h3 className="font-display text-2xl lg:text-[2.15rem] leading-tight">{product.product_name}</h3>
                            {product.category_name && (
                              <p className="mt-2.5 text-sm font-medium text-eco-700">{product.category_name}</p>
                            )}
                          </div>

                          <div className="mt-4 flex flex-wrap items-end gap-3">
                            {product.offer_info ? (
                              <>
                                <p className="text-2xl lg:text-[2rem] font-bold text-eco-900">{formatPrice(product.offer_info.discounted_price)}</p>
                                <p className="text-sm text-eco-700 line-through">{formatPrice(product.base_price)}</p>
                              </>
                            ) : (
                              <p className="text-2xl lg:text-[2rem] font-bold text-eco-900">
                                {product.base_price ? formatPrice(product.base_price) : 'New arrival'}
                              </p>
                            )}
                          </div>

                          <div className="mt-4">
                            <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-eco-800">Tap to view</span>
                          </div>
                        </div>

                        <div className="relative min-h-[250px] overflow-hidden rounded-[1.4rem] bg-[#eef8ee]">
                          <img
                            src={product.image_url || `https://placehold.co/900x900/d4ebd4/1a3d1f?text=${product.product_name?.charAt(0) || 'G'}`}
                            alt={product.product_name}
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-white/92 p-3 shadow-lg ring-1 ring-black/5">
                            <p className="text-[11px] uppercase tracking-[0.18em] text-primary-700">
                              {product.kind === 'ad' ? 'Advertisement' : 'Now showing'}
                            </p>
                            <p className="mt-1 text-sm font-semibold text-eco-900 line-clamp-1">{product.product_name}</p>
                          </div>
                        </div>
                      </div>
                    </Link>
                    )
                  )}
                />
              ) : (
                <div className="rounded-[2.25rem] border border-white/70 bg-white/72 p-6 shadow-[0_20px_70px_rgba(26,61,31,0.10)] backdrop-blur-xl">
                  <div className="rounded-[1.75rem] border border-dashed border-eco-900/15 bg-gradient-to-br from-white to-[#edf8ed] p-7">
                    <p className="text-sm text-eco-500">No featured products yet</p>
                    <h3 className="mt-2 font-display text-3xl text-eco-900">Your banner will show here.</h3>
                    <p className="mt-3 max-w-lg text-sm leading-relaxed text-eco-700">
                      Add featured products in the admin panel to make this section rotate automatically.
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {categoryPreview.length > 0 && (
        <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <p className="text-xs uppercase tracking-[0.28em] text-primary-600 mb-2">Shop by category</p>
            <h2 className="font-display text-4xl md:text-5xl text-eco-800 mb-3">Quick categories</h2>
            <div className="w-20 h-1 bg-primary-500 mx-auto rounded-full" />
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {categoryPreview.map((cat, i) => (
              <motion.div
                key={cat.id || cat.slug}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Link to={`/products?category=${cat.slug}`}>
                  <Card hover className="group overflow-hidden p-0 h-full bg-white/90 border-white/70 shadow-card-hover">
                    <div className="relative h-36 overflow-hidden bg-gradient-to-br from-[#f4fbf4] to-[#dceddc]">
                      {cat.image ? (
                        <img
                          src={cat.image}
                          alt={cat.name}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-5xl font-display text-eco-500">
                          {cat.name?.charAt(0) || 'C'}
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
                    </div>
                    <div className="p-4">
                      <p className="text-xs uppercase tracking-[0.22em] text-primary-600">Collection</p>
                      <h3 className="mt-2 font-medium text-eco-900 text-lg">{cat.name}</h3>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-primary-600 mb-2">Featured picks</p>
            <h2 className="font-display text-4xl text-eco-800">Products worth exploring</h2>
          </div>
          <Link to="/products" className="text-sm font-medium text-primary-600 hover:text-primary-700">
            View all products &rarr;
          </Link>
        </div>

        {featured.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
            {featured.slice(0, 4).map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Link to={`/products/${product.slug}`}>
                  <Card hover className="overflow-hidden h-full flex flex-col group bg-white border-white/70 shadow-card-hover">
                    <div className="relative aspect-[0.95] bg-gradient-to-br from-[#f4fbf4] to-[#dceddc] overflow-hidden">
                      <img
                        src={product.image_url || `https://placehold.co/300x300/dceddc/64748b?text=${product.name?.charAt(0)}`}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {product.offer_info?.badge_label && (
                        <div className="absolute left-3 top-3">
                          <Badge variant="eco">{product.offer_info.badge_label}</Badge>
                        </div>
                      )}
                    </div>
                    <div className="p-3.5 flex-1 flex flex-col">
                      <Badge variant="eco" className="self-start mb-2">Featured</Badge>
                      <h3 className="font-medium text-eco-900 text-[13px] line-clamp-2">{product.name}</h3>
                      {product.offer_info ? (
                        <>
                          <p className="mt-1 text-base font-bold text-primary-600">{formatPrice(product.offer_info.discounted_price)}</p>
                          <p className="text-xs text-gray-400 line-through">{formatPrice(product.base_price)}</p>
                        </>
                      ) : (
                        <p className="mt-1 text-base font-bold text-primary-600">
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
          <EmptyState emoji="*" title="No featured products" description="Check back soon for your latest product drops." />
        )}
      </section>

      <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 pb-16 lg:pb-20">
        <div className="text-center mb-10">
          <p className="text-xs uppercase tracking-[0.28em] text-primary-600 mb-2">Find us</p>
          <h2 className="font-display text-4xl md:text-5xl text-eco-800">Our Location</h2>
          <div className="w-20 h-1 bg-primary-500 mx-auto mt-3 rounded-full" />
        </div>

        <a
          href="https://maps.google.com/maps?daddr=GNS+Factory+Road,+Jadigenahalli,+Karnataka+562114"
          target="_blank"
          rel="noopener noreferrer"
          className="group block rounded-[2rem] overflow-hidden border border-white/70 bg-white shadow-[0_18px_60px_rgba(26,61,31,0.08)] hover:shadow-[0_22px_70px_rgba(26,61,31,0.12)] transition-all"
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

            <div className="p-8 flex flex-col justify-center bg-gradient-to-br from-white to-[#edf8ed]">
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
                  <span>Mon - Sat: 10:00 AM - 8:00 PM</span>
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
