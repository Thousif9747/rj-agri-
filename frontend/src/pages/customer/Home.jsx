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
  const [offers, setOffers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [catRes, bannerRes, adRes, offerRes, prodRes] = await Promise.all([
        get('/catalog/categories/'),
        get('/catalog/products/', { homepage_banner: true }),
        get('/catalog/ad-banners/'),
        get('/catalog/offers/', { is_homepage_banner: true }),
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
              object_position: image.object_position || product.object_position || '50% 50%',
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
            object_position: ad.object_position || '50% 50%',
          }))
        : []
      const offerSlides = offerRes.ok
        ? extractList(offerRes.data).map((offer, index) => ({
            kind: 'offer',
            id: offer.id || `offer-${index}`,
            image_url: offer.image_url,
            product_slug: '',
            product_name: offer.name,
            category_name: 'offer',
            offer_info: { discount_type: offer.discount_type, discount_value: offer.discount_value, badge_label: offer.badge_label },
            base_price: null,
            link_url: '',
            title: offer.name,
            object_position: offer.object_position || '50% 50%',
          }))
        : []
      setBannerSlides([...adSlides, ...offerSlides, ...productSlides])
      if (prodRes.ok) setFeatured(extractList(prodRes.data))
      if (offerRes.ok) setOffers(extractList(offerRes.data))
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
        object_position: product.object_position || '50% 50%',
      }))
  const categoryPreview = categories.slice(0, 4)

  return (
    <div className="bg-[#f4faf4]">
      <section className="relative overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(58,125,68,0.18),transparent_30%),radial-gradient(circle_at_top_right,rgba(35,80,41,0.16),transparent_28%),linear-gradient(135deg,#f8fff8_0%,#eaf6ea_52%,#dbebdc_100%)] text-eco-900">
        <div className="absolute inset-0 opacity-[0.12] bg-[linear-gradient(rgba(26,61,31,0.10)_1px,transparent_1px),linear-gradient(90deg,rgba(26,61,31,0.10)_1px,transparent_1px)] bg-[size:64px_64px]" />
        <div className="absolute -top-24 right-[-4rem] h-72 w-72 rounded-full bg-primary-300/25 blur-3xl" />
        <div className="absolute -bottom-24 left-[-5rem] h-80 w-80 rounded-full bg-eco-300/25 blur-3xl" />

        <div className="relative max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 pt-4 pb-8 lg:pt-12 lg:pb-16">
          <div className="flex flex-col gap-3 xl:grid xl:grid-cols-2 xl:gap-4">
            {/* Carousel — first on mobile (like Flipkart/Amazon), second column on desktop */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="xl:order-2 h-52 sm:h-72 xl:h-[460px]"
            >
              {heroProducts.length > 0 ? (
                <AutoCarousel
                  slides={heroProducts}
                  interval={4200}
                  className="rounded-2xl sm:rounded-[2.25rem] border border-white/70 bg-white/72 shadow-[0_20px_70px_rgba(26,61,31,0.10)] backdrop-blur-xl h-full"
                  viewportClassName="rounded-xl sm:rounded-[1.85rem] h-full"
                  slideClassName="h-full"
                  showControls={false}
                  showDots
                  renderSlide={(product) => {
                    const img = (
                      <img
                        src={product.image_url || `https://placehold.co/1200x800/d4ebd4/1a3d1f?text=${product.product_name?.charAt(0) || 'A'}`}
                        alt={product.product_name}
                        className="h-full w-full object-cover"
                        style={product.object_position ? { objectPosition: product.object_position } : {}}
                      />
                    )
                    if (product.kind === 'offer') {
                      return (
                        <Link to="/offers" className="block h-full w-full overflow-hidden rounded-xl sm:rounded-[1.85rem] bg-[#eef8ee]">
                          {img}
                        </Link>
                      )
                    }
                    if (product.kind === 'ad' && product.link_url) {
                      return (
                        <a href={product.link_url} target="_blank" rel="noreferrer" className="block h-full w-full overflow-hidden rounded-xl sm:rounded-[1.85rem] bg-[#eef8ee]">
                          {img}
                        </a>
                      )
                    }
                    if (product.product_slug) {
                      return (
                        <Link to={`/products/${product.product_slug}`} className="block h-full w-full overflow-hidden rounded-xl sm:rounded-[1.85rem] bg-[#eef8ee]">
                          {img}
                        </Link>
                      )
                    }
                    return (
                      <div className="block h-full w-full overflow-hidden rounded-xl sm:rounded-[1.85rem] bg-[#eef8ee]">
                        {img}
                      </div>
                    )
                  }}
                />
              ) : (
                <div className="rounded-2xl sm:rounded-[2.25rem] border border-white/70 bg-white/72 p-4 sm:p-6 shadow-[0_20px_70px_rgba(26,61,31,0.10)] backdrop-blur-xl h-full flex items-center">
                  <div className="rounded-xl sm:rounded-[1.75rem] border border-dashed border-eco-900/15 bg-gradient-to-br from-white to-[#edf8ed] p-5 sm:p-7 w-full">
                    <p className="text-sm text-eco-500">No featured products yet</p>
                    <h3 className="mt-2 font-display text-xl sm:text-3xl text-eco-900">Your banner will show here.</h3>
                    <p className="mt-2 sm:mt-3 max-w-lg text-xs sm:text-sm leading-relaxed text-eco-700">
                      Add featured products in the admin panel to make this section rotate automatically.
                    </p>
                  </div>
                </div>
              )}
            </motion.div>

            {/* Text content — second on mobile, first column on desktop */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="xl:order-1"
            >
              <div className="rounded-2xl sm:rounded-[2.25rem] border border-white/70 bg-white/82 p-4 sm:p-6 lg:p-8 xl:p-7 shadow-[0_20px_70px_rgba(26,61,31,0.10)] backdrop-blur-xl overflow-hidden xl:h-[460px] xl:flex xl:flex-col xl:justify-center">
                <div className="inline-flex items-center gap-2 rounded-full border border-primary-200 bg-primary-50 px-3 sm:px-4 py-1.5 sm:py-2 text-[10px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-primary-700">
                  Today&apos;s picks
                </div>
                <h1 className="mt-3 sm:mt-6 xl:mt-5 max-w-xl font-display text-2xl sm:text-5xl md:text-7xl xl:text-6xl leading-[1.1] sm:leading-[0.95] text-eco-900">
                  Fresh products.
                  <span className="block text-primary-500">Simple shopping.</span>
                </h1>
                <p className="mt-2 sm:mt-5 xl:mt-4 max-w-xl text-sm sm:text-base md:text-lg xl:text-base leading-relaxed text-eco-800">
                  Browse featured products, explore collections, and move through the store with a smoother, more visual ecommerce experience.
                </p>

                <div className="mt-3 sm:mt-7 xl:mt-5 flex flex-wrap gap-2 sm:gap-3">
                  <Link to="/products">
                    <Button size="sm" className="sm:!text-sm !px-4 sm:!px-8 !py-2 sm:!py-2.5 !bg-eco-900 !text-white hover:!bg-eco-800 shadow-lg">
                      Shop Now
                    </Button>
                  </Link>
                  <Link to="/products?sort=featured">
                    <Button variant="outline" size="sm" className="sm:!text-sm !px-4 sm:!px-8 !py-2 sm:!py-2.5 border-eco-900/15 bg-white/80 text-eco-800 hover:bg-white">
                      Featured Products
                    </Button>
                  </Link>
                </div>

                <div className="mt-3 sm:mt-7 xl:mt-5 grid grid-cols-3 gap-1.5 sm:gap-3">
                  {[
                    { label: 'Fast dispatch', value: '24-48 hrs' },
                    { label: 'Fresh stock', value: 'Updated daily' },
                    { label: 'Easy returns', value: 'Simple process' },
                  ].map(item => (
                    <div key={item.label} className="rounded-xl sm:rounded-2xl border border-eco-900/10 bg-white/90 p-2 sm:p-4 xl:p-2">
                      <p className="text-[9px] sm:text-[11px] uppercase tracking-[0.22em] text-eco-500">{item.label}</p>
                      <p className="mt-0.5 sm:mt-2 xl:mt-1 text-[11px] sm:text-sm font-semibold text-eco-900">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {categoryPreview.length > 0 && (
        <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-10 lg:py-14">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-6 sm:mb-12"
          >
            <p className="text-[10px] sm:text-xs uppercase tracking-[0.28em] text-primary-600 mb-1 sm:mb-2">Shop by category</p>
            <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl text-eco-800 mb-2 sm:mb-3">Quick categories</h2>
            <div className="w-12 sm:w-20 h-0.5 sm:h-1 bg-primary-500 mx-auto rounded-full" />
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4">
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
                    <div className="relative h-20 sm:h-28 lg:h-36 overflow-hidden bg-gradient-to-br from-[#f4fbf4] to-[#dceddc]">
                      {cat.image_url ? (
                        <img
                          src={cat.image_url}
                          alt={cat.name}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-3xl sm:text-5xl font-display text-eco-500">
                          {cat.name?.charAt(0) || 'C'}
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
                    </div>
                    <div className="p-2.5 sm:p-3 lg:p-4">
                      <p className="text-[9px] sm:text-xs lg:text-sm uppercase tracking-[0.22em] text-primary-600">Collection</p>
                      <h3 className="mt-1 lg:mt-2 font-medium text-eco-900 text-sm lg:text-lg">{cat.name}</h3>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-10 lg:py-14">
        <div className="flex flex-col gap-2 sm:gap-4 sm:flex-row sm:items-end sm:justify-between mb-4 sm:mb-8">
          <div>
            <p className="text-[10px] sm:text-xs uppercase tracking-[0.28em] text-primary-600 mb-1 sm:mb-2">Featured picks</p>
            <h2 className="font-display text-2xl sm:text-4xl text-eco-800">Products worth exploring</h2>
          </div>
          <Link to="/products" className="text-xs sm:text-sm font-medium text-primary-600 hover:text-primary-700">
            View all products &rarr;
          </Link>
        </div>

        {featured.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3">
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
                    <div className="relative aspect-square bg-gradient-to-br from-[#f4fbf4] to-[#dceddc] overflow-hidden">
                      <img
                        src={product.image_url || `https://placehold.co/300x300/dceddc/64748b?text=${product.name?.charAt(0)}`}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        style={product.card_object_position ? { objectPosition: product.card_object_position } : {}}
                      />
                      {product.offer_info?.badge_label && (
                        <div className="absolute left-3 top-3">
                          <Badge variant="eco">{product.offer_info.badge_label}</Badge>
                        </div>
                      )}
                    </div>
                    <div className="p-2.5 flex-1 flex flex-col">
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

      {/* ── Why GrowNest? ── */}
      <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-10 lg:py-14">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-6 sm:mb-12"
        >
          <p className="text-[10px] sm:text-xs uppercase tracking-[0.28em] text-primary-600 mb-1 sm:mb-2">Why GrowNest?</p>
          <h2 className="font-display text-2xl sm:text-4xl md:text-5xl text-eco-800 mb-2 sm:mb-3">We&apos;re committed to a greener future</h2>
          <div className="w-12 sm:w-20 h-0.5 sm:h-1 bg-primary-500 mx-auto rounded-full" />
        </motion.div>

        <div className="grid gap-3 sm:gap-5 md:grid-cols-3">
          {[
            {
              title: '100% Biodegradable',
              description: 'All our products decompose naturally within 90 days. No harmful chemicals, no microplastics — just pure, sustainable materials.',
              icon: (
                <svg className="w-5 h-5 sm:w-7 sm:h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z" />
                </svg>
              ),
            },
            {
              title: 'Carbon Neutral Delivery',
              description: 'We offset 100% of our shipping emissions through verified carbon credits and reforestation partnerships worldwide.',
              icon: (
                <svg className="w-5 h-5 sm:w-7 sm:h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
                </svg>
              ),
            },
            {
              title: 'Premium Quality',
              description: 'Restaurant-grade durability that doesn\'t compromise the planet. Our products are rigorously tested for strength, safety, and sustainability.',
              icon: (
                <svg className="w-5 h-5 sm:w-7 sm:h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                </svg>
              ),
            },
          ].map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <Card hover className="h-full p-4 sm:p-6 lg:p-7 bg-white/90 border-beige-200">
                <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-primary-100 flex items-center justify-center text-primary-600 mb-2 sm:mb-4">
                  {item.icon}
                </div>
                <h3 className="font-display text-base sm:text-xl text-eco-800 mb-1 sm:mb-2">{item.title}</h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{item.description}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Offers Section ── */}
      {offers.length > 0 && (
        <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-10 lg:py-14">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-4 sm:mb-10"
          >
            <p className="text-[10px] sm:text-xs uppercase tracking-[0.28em] text-primary-600 mb-1 sm:mb-2">Limited time</p>
            <h2 className="font-display text-2xl sm:text-4xl md:text-5xl text-eco-800 mb-2 sm:mb-3">Special Offers</h2>
            <div className="w-12 sm:w-20 h-0.5 sm:h-1 bg-primary-500 mx-auto rounded-full" />
          </motion.div>

          <div className="grid grid-cols-2 gap-2 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {offers.slice(0, 6).map((offer, i) => (
              <motion.div
                key={offer.id || i}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Link to="/offers" className="block h-full">
                  <Card hover className="overflow-hidden h-full bg-white/90 border-beige-200 group">
                    {offer.image_url ? (
                      <div className="relative aspect-[1.8] overflow-hidden bg-gradient-to-br from-[#f4fbf4] to-[#dceddc]">
                        <img
                          src={offer.image_url}
                          alt={offer.name}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                    ) : (
                      <div className="aspect-[1.8] bg-gradient-to-br from-primary-100 to-eco-100 flex items-center justify-center">
                        <p className="text-4xl font-display text-primary-600">%</p>
                      </div>
                    )}
                    <div className="p-2.5">
                      {offer.badge_label && (
                        <Badge variant="eco" className="mb-1 sm:mb-2">{offer.badge_label}</Badge>
                      )}
                      <h3 className="font-medium text-eco-900 text-sm">{offer.name}</h3>
                      {offer.description && (
                        <p className="mt-0.5 text-xs text-gray-500 line-clamp-2">{offer.description}</p>
                      )}
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>

          {offers.length > 6 && (
            <div className="mt-4 sm:mt-8 text-center">
              <Link to="/offers">
                <Button variant="outline">View All Offers &rarr;</Button>
              </Link>
            </div>
          )}
        </section>
      )}

      {/* ── For Businesses ── */}
      <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-10 lg:py-14">
        <div className="rounded-2xl sm:rounded-[2.25rem] bg-gradient-to-br from-eco-900 via-eco-800 to-eco-900 text-white overflow-hidden">
          <div className="absolute inset-0 opacity-[0.07] bg-[linear-gradient(rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.12)_1px,transparent_1px)] bg-[size:48px_48px]" />
          <div className="relative p-5 sm:p-8 lg:p-12">
            <div className="grid gap-4 sm:gap-8 lg:grid-cols-2 lg:items-center">
              <div>
                <p className="text-[10px] sm:text-xs uppercase tracking-[0.28em] text-primary-300 mb-1 sm:mb-2">For Businesses</p>
                <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl text-white mb-2 sm:mb-4">Need in Bulk?</h2>
                <p className="text-xs sm:text-base text-eco-100/90 leading-relaxed max-w-lg">
                  From restaurants to corporate events, we supply premium eco-friendly products at wholesale prices.
                  Custom branding available for orders over 100 units.
                </p>
                <div className="mt-3 sm:mt-6">
                  <Link to="/products">
                    <Button className="!bg-white !text-eco-900 hover:!bg-eco-100 px-5 sm:px-8 !py-2 sm:!py-2.5 !text-xs sm:!text-sm">Explore Bulk Deals</Button>
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:gap-4">
                {[
                  { value: '500+', label: 'Business Partners', icon: (
                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
                    </svg>
                  )},
                  { value: '50K+', label: 'Trees Planted', icon: (
                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18m0-18a9 9 0 019 9m-9-9a9 9 0 00-9 9m18 0a9 9 0 01-9 9m9-9h-3m3 0h3m-12 0a9 9 0 019 9m-9-9a9 9 0 00-9 9m18 0a9 9 0 01-9 9m-9-9h3m-3 0H3" />
                    </svg>
                  )},
                  { value: '98%', label: 'Customer Satisfaction', icon: (
                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.182 15.182a4.5 4.5 0 01-6.364 0M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75zm-.375 0h.008v.015h-.008V9.75zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75zm-.375 0h.008v.015h-.008V9.75z" />
                    </svg>
                  )},
                ].map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08 }}
                    className="rounded-xl sm:rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 p-2 sm:p-4 lg:p-5 text-center"
                  >
                    <div className="w-7 h-7 sm:w-10 sm:h-10 mx-auto rounded-lg sm:rounded-xl bg-white/15 flex items-center justify-center text-primary-300 mb-1 sm:mb-3">
                      {stat.icon}
                    </div>
                    <p className="text-lg sm:text-3xl font-bold text-white">{stat.value}</p>
                    <p className="text-[9px] sm:text-xs text-eco-100/80 mt-0.5 sm:mt-1">{stat.label}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── About Us ── */}
      <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-10 lg:py-14">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="rounded-2xl sm:rounded-[2.25rem] bg-gradient-to-br from-primary-50 via-white to-eco-50 border border-primary-100 overflow-hidden">
            <div className="p-5 sm:p-8 lg:p-12">
              <div className="grid gap-4 sm:gap-8 lg:grid-cols-2 lg:items-center">
                <div>
                  <p className="text-[10px] sm:text-xs uppercase tracking-[0.28em] text-primary-600 mb-1 sm:mb-2">About GNS</p>
                  <h2 className="font-display text-2xl sm:text-4xl md:text-5xl text-eco-800 mb-2 sm:mb-4">India&apos;s Trusted Eco-Friendly Paper Products Manufacturer</h2>
                  <p className="text-xs sm:text-base text-gray-600 leading-relaxed max-w-lg">
                    We supply premium paper plates and glasses to wholesale buyers, retailers, and event planners across India.
                    With sustainable materials and consistent quality, we&apos;re building a greener future for the food service industry.
                  </p>
                  <div className="mt-3 sm:mt-6 flex flex-wrap gap-2 sm:gap-3">
                    <Link to="/about">
                      <Button className="!bg-eco-900 !text-white hover:!bg-eco-800 px-4 sm:px-8 !py-2 sm:!py-2.5 !text-xs sm:!text-sm">Learn Our Story</Button>
                    </Link>
                    <Link to="/products">
                      <Button variant="outline" className="border-eco-900/15 text-eco-800 px-4 sm:px-8 !py-2 sm:!py-2.5 !text-xs sm:!text-sm">View Products</Button>
                    </Link>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:gap-4">
                  {[
                    { value: '10+', label: 'Years in Industry' },
                    { value: '500+', label: 'Business Partners' },
                    { value: '50+', label: 'Products Available' },
                    { value: '98%', label: 'Satisfaction Rate' },
                  ].map((stat, i) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.07 }}
                      className="rounded-xl sm:rounded-2xl bg-white/90 border border-eco-900/10 p-3 sm:p-5 text-center"
                    >
                      <p className="text-xl sm:text-3xl font-bold text-primary-600">{stat.value}</p>
                      <p className="text-[10px] sm:text-xs text-gray-500 mt-0.5 sm:mt-1">{stat.label}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <section id="contact" className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 pb-8 sm:pb-16 lg:pb-20">
        <div className="text-center mb-4 sm:mb-10">
          <p className="text-[10px] sm:text-xs uppercase tracking-[0.28em] text-primary-600 mb-1 sm:mb-2">Find us</p>
          <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl text-eco-800">Our Location</h2>
          <div className="w-12 sm:w-20 h-0.5 sm:h-1 bg-primary-500 mx-auto mt-2 sm:mt-3 rounded-full" />
        </div>

        <a
          href="https://maps.google.com/maps?daddr=GNS+Factory+Road,+Jadigenahalli,+Karnataka+562114"
          target="_blank"
          rel="noopener noreferrer"
          className="group block rounded-2xl sm:rounded-[2rem] overflow-hidden border border-white/70 bg-white shadow-[0_18px_60px_rgba(26,61,31,0.08)] hover:shadow-[0_22px_70px_rgba(26,61,31,0.12)] transition-all"
        >
          <div className="grid md:grid-cols-2">
            <div className="relative min-h-[200px] sm:min-h-[280px] overflow-hidden">
              <iframe
                title="Store Location"
                src="https://maps.google.com/maps?q=GNS+Factory+Road,+Jadigenahalli,+Karnataka+562114&output=embed"
                className="absolute inset-0 w-full h-full pointer-events-none"
                style={{ border: 0 }}
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black/5 group-hover:bg-black/10 transition-colors" />
            </div>

            <div className="p-5 sm:p-8 flex flex-col justify-center bg-gradient-to-br from-white to-[#edf8ed]">
              <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 mb-2 sm:mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 sm:w-6 sm:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>

              <h3 className="font-display text-lg sm:text-2xl text-eco-800 mb-0.5 sm:mb-1">GNS</h3>
              <p className="text-sm sm:text-lg text-gray-600 leading-relaxed mb-3 sm:mb-5">
                GNS Factory Road<br />
                Jadigenahalli, Karnataka<br />
                562114
              </p>

              <div className="space-y-2 sm:space-y-3 text-xs sm:text-sm text-gray-500">
                <div className="flex items-center gap-2 sm:gap-3">
                  <svg className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Mon - Sat: 10:00 AM - 8:00 PM</span>
                </div>
                <div className="flex items-center gap-2 sm:gap-3">
                  <svg className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <span>+91 9738085880</span>
                </div>
                <div className="flex items-center gap-2 sm:gap-3">
                  <svg className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <span>gnspaperproducts50@gmail.com</span>
                </div>
              </div>
            </div>
          </div>
        </a>
      </section>
    </div>
  )
}
