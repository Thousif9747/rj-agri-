import { useEffect, useState, useRef, useMemo } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import { get, extractList } from '../../api/client'
import { useCart } from '../../context/CartContext'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import AutoCarousel from '../../components/ui/AutoCarousel'
import { formatPrice } from '../../utils/formatters'

/* ── Animated counter ── */
function AnimatedNumber({ target }) {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  useEffect(() => {
    if (!inView) return
    const num = parseFloat(target.replace(/[^0-9.]/g, ''))
    const duration = 1800
    const start = performance.now()
    const raf = (now) => {
      const p = Math.min((now - start) / duration, 1)
      const e = 1 - Math.pow(1 - p, 3)
      setCount(Math.floor(e * num))
      if (p < 1) requestAnimationFrame(raf)
    }
    requestAnimationFrame(raf)
  }, [inView, target])
  const display = target.includes('+') ? `${count}+` : target.includes('%') ? `${count}%` : `${count}`
  return <span ref={ref}>{display}</span>
}

/* ── Floating leaf SVG ── */
function FloatingLeaf({ style }) {
  return (
    <motion.div
      className="absolute pointer-events-none select-none"
      style={style}
      animate={{ y: [-10, 10], rotate: [-8, 8], opacity: [0.15, 0.3, 0.15] }}
      transition={{ duration: 4 + Math.random() * 3, repeat: Infinity, ease: 'easeInOut', delay: Math.random() * 2 }}
    >
      <svg width="26" height="26" viewBox="0 0 24 24" fill="rgba(58,125,68,0.45)">
        <path d="M17 8C8 10 5.9 16.17 3.82 22c4.02-2.39 7.94-4.56 13.18-4.56C22 17.44 22 10 17 8z"/>
      </svg>
    </motion.div>
  )
}

/* ── Trust ticker items ── */
const TICKER = [
  'Free Delivery on Bulk Orders',
  '100% Biodegradable & Compostable',
  'Premium Restaurant-Grade Quality',
  'Trusted by 500+ Businesses',
  'Carbon Neutral Shipping',
  'BIS Certified Products',
  'Custom Branding Available',
  'Wholesale Pricing',
  'Eco-Friendly Manufacturing',
  'Pan India Delivery',
]

const TickerDot = () => (
  <svg className="w-1.5 h-1.5 flex-shrink-0 text-gold-400" viewBox="0 0 6 6" fill="currentColor">
    <circle cx="3" cy="3" r="3" />
  </svg>
)

const LeafIcon = () => (
  <svg className="w-3.5 h-3.5 flex-shrink-0 text-gold-400" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17 8C8 10 5.9 16.17 3.82 22c4.02-2.39 7.94-4.56 13.18-4.56C22 17.44 22 10 17 8z"/>
  </svg>
)

/* ── Testimonials data ── */
const FALLBACK_REVIEWS = [
  { name: 'Ramesh K.', role: 'Restaurant Owner, Bengaluru', text: 'GNS paper plates are the best we have used. Strong, eco-friendly, and perfect for our restaurant. Clients love them!', rating: 5 },
  { name: 'Priya S.', role: 'Event Planner, Mumbai', text: 'Ordered 5000 units for a corporate event. Delivery was on time, quality was exceptional. Highly recommend for bulk orders.', rating: 5 },
  { name: 'Anand M.', role: 'Caterer, Hyderabad', text: 'Switched to GNS eco products two years ago. Best decision for our business and the environment. Will not go back!', rating: 5 },
  { name: 'Sunita R.', role: 'Hotel Manager, Chennai', text: 'GNS products hold up well even with hot food. Our guests appreciate the eco-conscious approach. Great quality!', rating: 5 },
  { name: 'Vikram T.', role: 'Canteen Contractor, Pune', text: 'Competitive pricing for wholesale. GNS team is responsive and delivery is always on schedule. Excellent service.', rating: 5 },
]

/* ── Motion variants ── */
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.09 } } }
const fadeUp = { hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } } }
const fadeIn = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.5 } } }

/* ── Shared slide render ── */
function renderBannerSlide(slide) {
  const img = (
    <img
      src={slide.image_url || 'https://placehold.co/1600x900/1a3d1f/d4ebd4?text=Grow+Nest+Eco+Products'}
      alt={slide.product_name || 'Grow Nest'}
      className="h-full w-full object-cover max-sm:object-contain max-sm:bg-eco-50"
      style={slide.object_position ? { objectPosition: slide.object_position } : {}}
    />
  )
  const cls = 'block h-full w-full'
  if (slide.kind === 'offer') return <Link to="/offers" className={cls}>{img}</Link>
  if (slide.kind === 'ad' && slide.link_url) return <a href={slide.link_url} target="_blank" rel="noreferrer" className={cls}>{img}</a>
  if (slide.product_slug) return <Link to={`/products/${slide.product_slug}`} className={cls}>{img}</Link>
  return <div className={cls}>{img}</div>
}

export default function Home() {
  const [categories, setCategories] = useState([])
  const [featured, setFeatured] = useState([])
  const [bannerSlides, setBannerSlides] = useState([])
  const [offers, setOffers] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeReview, setActiveReview] = useState(0)
  const [reviews, setReviews] = useState([])
  const activeReviews = reviews.length > 0 ? reviews : FALLBACK_REVIEWS
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  function handleSearch(e) {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`)
    }
  }
  const { addItem, setDirectCheckoutItem } = useCart()
  const [addedProductId, setAddedProductId] = useState(null)
  function handleAddToCart(product, e) {
    e.preventDefault()
    e.stopPropagation()
    addItem(product)
    setAddedProductId(product.id)
    setTimeout(() => setAddedProductId(null), 1200)
  }
  function handleBuyNow(product, e) {
    e.preventDefault()
    e.stopPropagation()
    const price = product?.offer_info?.discounted_price || product?.base_price
    setDirectCheckoutItem({
      product: product.id,
      product_name: product.name,
      product_slug: product.slug,
      product_price: price,
      base_price: product?.base_price,
      product_image: product.image_url || '',
      quantity: 1,
      line_total: price * 1,
      offer_info: product?.offer_info || null,
    })
    navigate('/checkout')
  }
  const scrollRef = useRef(null)
  const [containerWidth, setContainerWidth] = useState(0)
  const [cardWidth, setCardWidth] = useState(340)

  /* Measure container + responsive card width (re-measure after loading) */
  useEffect(() => {
    const measure = () => {
      if (scrollRef.current) setContainerWidth(scrollRef.current.offsetWidth)
      if (window.innerWidth >= 1024) setCardWidth(380)
      else if (window.innerWidth >= 640) setCardWidth(320)
      else setCardWidth(280)
    }
    if (!loading) {
      /* small RAF to let DOM settle after loading → false */
      requestAnimationFrame(() => requestAnimationFrame(measure))
    }
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [loading])

  /* Auto-advance */
  useEffect(() => {
    if (activeReviews.length === 0) return
    const t = setInterval(() => setActiveReview(p => (p + 1) % activeReviews.length), 4500)
    return () => clearInterval(t)
  }, [activeReviews.length])

  useEffect(() => {
    async function load() {
      const [catRes, bannerRes, adRes, offerRes, prodRes, revRes] = await Promise.all([
        get('/catalog/categories/'),
        get('/catalog/products/', { homepage_banner: true }),
        get('/catalog/ad-banners/'),
        get('/catalog/offers/', { is_homepage_banner: true }),
        get('/catalog/products/', { is_featured: true }),
        get('/catalog/reviews/'),
      ])
      if (catRes.ok) setCategories(extractList(catRes.data))
      const productSlides = bannerRes.ok
        ? extractList(bannerRes.data).flatMap(product =>
            (product.homepage_banner_images || []).map((image, index) => ({
              kind: 'product', id: `${product.id}-${image.id || index}`,
              image_url: image.image_url, product_slug: product.slug,
              product_name: product.name, category_name: product.category_name,
              offer_info: product?.offer_info, base_price: product?.base_price,
              object_position: image.object_position || product.object_position || '50% 50%',
            })))
        : []
      const adSlides = adRes.ok
        ? extractList(adRes.data).map((ad, i) => ({
            kind: 'ad', id: ad.id || `ad-${i}`, image_url: ad.image_url,
            product_slug: '', product_name: ad.title || 'Advertisement',
            link_url: ad.link_url || '', title: ad.title || '',
            object_position: ad.object_position || '50% 50%',
          }))
        : []
      const offerSlides = offerRes.ok
        ? extractList(offerRes.data).map((offer, i) => ({
            kind: 'offer', id: offer.id || `offer-${i}`, image_url: offer.image_url,
            product_name: offer.name, title: offer.name,
            offer_info: { discount_type: offer.discount_type, discount_value: offer.discount_value, badge_label: offer.badge_label },
            object_position: offer.object_position || '50% 50%',
          }))
        : []
      setBannerSlides([...adSlides, ...offerSlides, ...productSlides])
      if (prodRes.ok) setFeatured(extractList(prodRes.data))
      if (offerRes.ok) setOffers(extractList(offerRes.data))
      if (revRes.ok) setReviews(extractList(revRes.data))
      setLoading(false)
    }
    load()
  }, [])

  /* ── Scroll offset for review carousel (center active card) ── */
  const scrollOffset = useMemo(() => {
    if (!containerWidth || activeReviews.length === 0) return 0
    const step = cardWidth
    const totalContentWidth = activeReviews.length * cardWidth
    const maxScroll = 0
    const minScroll = totalContentWidth > containerWidth ? -(totalContentWidth - containerWidth) : 0
    let offset = -(activeReview * step) + (containerWidth - cardWidth) / 2
    // Clamp so we don't scroll beyond content boundaries
    return Math.max(minScroll, Math.min(maxScroll, offset))
  }, [activeReview, cardWidth, containerWidth, activeReviews.length])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-eco-50 to-white">
        <div className="flex flex-col items-center gap-4">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
            className="w-12 h-12 rounded-full border-4 border-eco-200 border-t-eco-500"
          />
          <p className="text-sm text-eco-600 font-medium animate-pulse">Loading Grow Nest…</p>
        </div>
      </div>
    )
  }

  const heroSlides = bannerSlides.length > 0
    ? bannerSlides.slice(0, 8)
    : featured.slice(0, 5).map(p => ({
        id: p.id, image_url: p.image_url, product_slug: p.slug,
        product_name: p.name, kind: 'product',
        object_position: p.object_position || '50% 50%',
      }))

  return (
    <div className="bg-[#f4faf4] overflow-x-hidden">

      {/* ══════════════════ HERO — full-bleed carousel ══════════════════ */}
      <section className="relative w-full overflow-hidden min-h-[35vh] sm:min-h-[55vh] lg:min-h-[78vh]">

        {/* Carousel fills the entire section */}
        {heroSlides.length > 0 ? (
          <div className="absolute inset-0">
            <AutoCarousel
              slides={heroSlides}
              interval={4500}
              className="h-full w-full"
              viewportClassName="h-full"
              slideClassName="h-full"
              showControls
              showDots
              renderSlide={renderBannerSlide}
            />
          </div>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-eco-800 via-eco-900 to-eco-900" />
        )}

        {/* Subtle overlay for visual depth — removed heavy gradient since no text overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-eco-950/10 via-transparent to-transparent pointer-events-none" />
        {/* Bottom fade into page background */}
        <div className="absolute bottom-0 left-0 right-0 h-28 pointer-events-none" style={{ background: 'linear-gradient(to top, #f4faf4, transparent)' }} />

        {/* Decorative floating leaves on the overlay */}
        <div className="particles-container z-10">
          {[{ top: '18%', left: '4%' }, { top: '55%', left: '1%' }, { top: '35%', left: '29%' }, { top: '72%', left: '25%' }].map((s, i) => (
            <FloatingLeaf key={i} style={s} />
          ))}
        </div>

        {/* Glow orb accent */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-gold-400/8 blur-3xl pointer-events-none" />


      </section>

      {/* ══════════════════ MARQUEE TICKER ══════════════════ */}
      <div className="bg-eco-900 overflow-hidden py-3 border-b border-eco-800/50">
        <div className="flex animate-marquee whitespace-nowrap select-none">
          {[...TICKER, ...TICKER].map((item, i) => (
            <span key={i} className="inline-flex items-center gap-3 mx-6 text-[11.5px] font-semibold uppercase tracking-[0.14em] text-eco-100/75">
              <LeafIcon />
              {item}
              <TickerDot />
            </span>
          ))}
        </div>
      </div>

      {/* ══════════════════ BRAND HERO TEXT ══════════════════ */}
      <section className="relative overflow-hidden">
        {/* Background layers with subtle animated gradient */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-br from-eco-50 via-white to-gold-50"
          animate={{ backgroundPosition: ['0% 0%', '100% 100%', '0% 0%'] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          style={{ backgroundSize: '200% 200%' }}
        />
        <div className="absolute inset-0 opacity-[0.04] bg-[linear-gradient(rgba(58,125,68,0.3)_1px,transparent_1px),linear-gradient(90deg,rgba(58,125,68,0.3)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
        
        {/* Animated glow orbs */}
        <motion.div
          className="absolute top-0 left-0 w-72 h-72 rounded-full bg-eco-400/15 blur-3xl pointer-events-none"
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-gold-400/15 blur-3xl pointer-events-none"
          animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        />
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-eco-300/5 blur-3xl pointer-events-none"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        />
        
        <div className="particles-container z-10">
          {[{ top: '15%', left: '5%' }, { top: '60%', right: '3%' }, { top: '30%', right: '15%' }, { top: '75%', left: '20%' }, { top: '45%', left: '45%' }].map((s, i) => (
            <FloatingLeaf key={i} style={s} />
          ))}
        </div>

        <div className="relative z-10 max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-14 py-16 sm:py-24 lg:py-28">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-10 lg:gap-16">
            
            <motion.div
              variants={stagger}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-80px' }}
              className="max-w-[620px]"
            >
              <motion.div variants={fadeUp}>
                <motion.span
                  className="inline-flex items-center gap-2 rounded-full border border-eco-200 bg-white/80 backdrop-blur-sm shadow-lg px-5 py-2 text-xs sm:text-sm font-bold uppercase tracking-[0.22em] text-eco-700 mb-6"
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: 'spring', stiffness: 400 }}
                >
                  <motion.span
                    className="w-1.5 h-1.5 rounded-full bg-gold-500"
                    animate={{ scale: [1, 1.5, 1], opacity: [1, 0.7, 1] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  />
                  India's #1 Eco Paper Brand
                </motion.span>
              </motion.div>

              <motion.h1 variants={fadeUp} className="font-display text-4xl sm:text-6xl lg:text-7xl xl:text-8xl leading-[1.06] text-eco-900">
                Premium
                <motion.span
                  className="block gradient-text-gold mt-1 sm:mt-2"
                  animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
                  transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                  style={{ backgroundSize: '200% 200%' }}
                >Eco Paper</motion.span>
                <span className="block text-eco-600 text-2xl sm:text-4xl lg:text-5xl mt-2 sm:mt-3 font-normal">for every table.</span>
              </motion.h1>

              <motion.p variants={fadeUp} className="mt-6 text-base sm:text-lg lg:text-xl text-gray-500 leading-relaxed max-w-xl">
                Wholesale biodegradable paper plates &amp; glasses — restaurant-grade quality, delivered pan India. Trusted by 500+ businesses.
              </motion.p>

              <motion.div variants={fadeUp} className="mt-10 flex flex-wrap gap-4">
                <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} transition={{ type: 'spring', stiffness: 400 }}>
                  <Link to="/products">
                    <button className="group relative inline-flex items-center gap-2 rounded-full bg-eco-600 hover:bg-eco-500 text-white font-bold text-sm sm:text-base px-7 sm:px-9 py-3 sm:py-4 shadow-[0_6px_28px_rgba(58,125,68,0.35)] hover:shadow-[0_8px_36px_rgba(58,125,68,0.45)] transition-all duration-300 overflow-hidden">
                      <span className="relative z-10">Shop Now</span>
                      <motion.svg
                        className="w-4 h-5 relative z-10"
                        fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
                        animate={{ x: [0, 4, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </motion.svg>
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                    </button>
                  </Link>
                </motion.div>
                <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} transition={{ type: 'spring', stiffness: 400 }}>
                  <Link to="/products?sort=featured">
                    <button className="inline-flex items-center gap-2 rounded-full border border-eco-300 bg-white/80 backdrop-blur-sm text-eco-700 font-semibold text-sm sm:text-base px-7 sm:px-9 py-3 sm:py-4 hover:bg-eco-50 hover:border-eco-400 hover:shadow-lg transition-all duration-300">
                      View Collections
                    </button>
                  </Link>
                </motion.div>
              </motion.div>

              <motion.div variants={fadeUp} className="mt-10 flex flex-wrap gap-3">
                {[
                  { svg: <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>, text: 'Free Bulk Delivery' },
                  { svg: <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>, text: '100% Eco' },
                  { svg: <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" /></svg>, text: '4.9 Star Rated' },
                ].map((b, idx) => (
                  <motion.span
                    key={b.text}
                    className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-white/80 backdrop-blur-sm border border-eco-200 shadow-sm px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-eco-700"
                    whileHover={{ scale: 1.06, y: -2, borderColor: 'rgba(58,125,68,0.4)', boxShadow: '0 4px 12px rgba(58,125,68,0.12)' }}
                    transition={{ type: 'spring', stiffness: 400 }}
                  >
                    <span className="text-gold-500">{b.svg}</span>
                    {b.text}
                  </motion.span>
                ))}
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="hidden lg:flex flex-shrink-0 items-center justify-center"
            >
              <motion.div
                className="relative w-64 h-64 xl:w-80 xl:h-80"
                animate={{ rotate: [0, 5, 0] }}
                transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
              >
                {/* Outer ring */}
                <motion.div
                  className="absolute inset-0 rounded-full border-2 border-eco-200/60"
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
                />
                {/* Middle ring */}
                <motion.div
                  className="absolute inset-4 rounded-full border-2 border-dashed border-gold-300/40"
                  animate={{ rotate: [360, 0] }}
                  transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
                />
                {/* Inner circle */}
                <motion.div
                  className="absolute inset-8 rounded-full bg-gradient-to-br from-eco-50 to-eco-100 flex items-center justify-center shadow-inner"
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                >
                  <motion.svg
                    className="w-20 h-20 xl:w-24 xl:h-24 text-eco-400"
                    viewBox="0 0 24 24" fill="currentColor"
                    animate={{ scale: [1, 1.08, 1], rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <path d="M17 8C8 10 5.9 16.17 3.82 22c4.02-2.39 7.94-4.56 13.18-4.56C22 17.44 22 10 17 8z" />
                  </motion.svg>
                </motion.div>
                {/* Orbiting dots */}
                {[0, 60, 120, 180, 240, 300].map((angle, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-2.5 h-2.5 rounded-full bg-gold-400/60"
                    style={{
                      top: `calc(50% + ${140 * Math.cos(angle * Math.PI / 180)}px)`,
                      left: `calc(50% + ${140 * Math.sin(angle * Math.PI / 180)}px)`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    animate={{ scale: [1, 1.6, 1], opacity: [0.4, 0.9, 0.4] }}
                    transition={{ duration: 2, repeat: Infinity, delay: i * 0.3, ease: 'easeInOut' }}
                  />
                ))}
                {/* Floating badge */}
                <motion.div
                  className="absolute -top-2 -right-2 w-12 h-12 rounded-2xl bg-gold-500 shadow-lg flex items-center justify-center"
                  animate={{ rotate: [0, 8, -8, 0], scale: [1, 1.08, 1] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  whileHover={{ scale: 1.15, rotate: 0 }}
                >
                  <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </motion.div>
              </motion.div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* ══════════════════ CATEGORIES ══════════════════ */}
      {categories.length > 0 && (
        <section className="relative py-14 sm:py-20 bg-white">
          <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(circle_at_1px_1px,#3A7D44_1px,transparent_0)] bg-[size:28px_28px] pointer-events-none" />
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.55 }}
            className="text-center mb-10"
          >
            <span className="chip mb-4">Collections</span>
            <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl text-eco-800 mt-2 leading-tight">Shop by Category</h2>
            <span className="section-accent-line mt-4" />
            <p className="mt-4 text-base sm:text-lg text-gray-500 max-w-lg mx-auto">
              Browse our eco-friendly paper product range — from plates to glasses, for every occasion
            </p>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {categories.slice(0, 8).map((cat, i) => (
              <motion.div
                key={cat.id || cat.slug}
                initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.07, duration: 0.5 }}
              >
                <Link to={`/products?category=${cat.slug}`}>
                  <div className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-eco-100 bg-white hover:border-eco-300 hover:shadow-[0_20px_50px_rgba(58,125,68,0.13)] transition-all duration-300 cursor-pointer">
                    {/* Image */}
                    <div className="relative h-32 sm:h-40 lg:h-48 overflow-hidden bg-gradient-to-br from-eco-50 to-eco-100">
                      {cat.image_url ? (
                        <img
                          src={cat.image_url} alt={cat.name}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <span className="font-display text-7xl text-eco-300">{cat.name?.charAt(0) || 'C'}</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-eco-900/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    </div>
                    {/* Label */}
                    <div className="p-4 sm:p-5 flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-eco-900 text-base sm:text-lg group-hover:text-eco-700 transition-colors">{cat.name}</p>
                        <p className="text-xs sm:text-sm text-gray-400 mt-0.5">Explore →</p>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-eco-50 group-hover:bg-eco-500 flex items-center justify-center transition-all duration-300 flex-shrink-0">
                        <svg className="w-3.5 h-3.5 text-eco-500 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          {categories.length > 8 && (
            <div className="mt-8 text-center">
              <Link to="/products"><Button variant="outline">View All Categories →</Button></Link>
            </div>
          )}
          </div>
        </section>
      )}

      {/* ══════════════════ FEATURED PRODUCTS ══════════════════ */}
      <section className="relative py-14 sm:py-20">
        <div className="absolute inset-0 bg-gradient-to-b from-[#edf7ed] via-[#f4faf4] to-[#f4faf4] pointer-events-none" />
        <div className="absolute top-10 right-10 w-80 h-80 rounded-full bg-eco-200/20 blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-10 w-56 h-56 rounded-full bg-gold-200/20 blur-3xl pointer-events-none" />
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-10 gap-4"
        >
          <div>
            <span className="chip mb-4">Best Sellers</span>
            <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl text-eco-800 mt-2 leading-tight">Featured Products</h2>
            <span className="section-accent-line mt-4" style={{ marginLeft: 0 }} />
          </div>
          <Link to="/products" className="inline-flex items-center gap-1.5 text-base sm:text-lg font-semibold text-eco-600 hover:text-eco-700 group">
            View all products
            <motion.span animate={{ x: [0, 4, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>→</motion.span>
          </Link>
        </motion.div>

        {featured.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {featured.slice(0, 4).filter(Boolean).map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.5 }}
              >
                <div className="group h-full flex flex-col rounded-2xl sm:rounded-3xl border border-eco-100 bg-white overflow-hidden hover:border-eco-300 hover:shadow-[0_20px_50px_rgba(58,125,68,0.14)] transition-all duration-300">
                  {/* Product image (clickable) */}
                  <Link to={`/products/${product.slug}`}>
                    <div className="relative aspect-square bg-gradient-to-br from-eco-50 to-eco-100 overflow-hidden">
                      <img
                        src={product.image_url || `https://placehold.co/300x300/dceddc/64748b?text=${product.name?.charAt(0)}`}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        style={product.card_object_position ? { objectPosition: product.card_object_position } : {}}
                      />
                      {product?.offer_info?.badge_label && (
                        <div className="absolute left-2.5 top-2.5">
                          <span className="rounded-full bg-eco-600 text-white text-[10px] font-bold uppercase px-2.5 py-1 shadow-sm">
                            {product?.offer_info.badge_label}
                          </span>
                        </div>
                      )}
                    </div>
                  </Link>
                  {/* Product info */}
                  <div className="p-3 sm:p-5 flex-1 flex flex-col">
                    <Link to={`/products/${product.slug}`}>
                      <span className="text-xs sm:text-sm font-bold uppercase tracking-[0.12em] text-eco-500 mb-1 hover:text-eco-600 transition-colors">{product.category_name || 'Featured'}</span>
                      <h3 className="font-semibold text-eco-900 text-sm sm:text-base line-clamp-2 group-hover:text-eco-700 transition-colors hover:text-eco-700">{product.name}</h3>
                    </Link>
                    <div className="mt-2 flex items-end justify-between gap-1">
                      {product?.offer_info ? (
                        <div>
                          <p className="text-base sm:text-lg font-bold text-eco-700">{formatPrice(product?.offer_info.discounted_price)}</p>
                          <p className="text-xs sm:text-sm text-gray-400 line-through">{formatPrice(product?.base_price)}</p>
                        </div>
                      ) : (
                        <p className="text-base sm:text-lg font-bold text-eco-700">
                          {product?.base_price ? formatPrice(product?.base_price) : 'Price on request'}
                        </p>
                      )}
                      {product.unit_label && <p className="text-[11px] text-gray-400 whitespace-nowrap">{product.unit_label}</p>}
                    </div>
                    {/* Action buttons — Flipkart style */}
                    <div className="mt-3 flex rounded overflow-hidden shadow-sm">
                      <button
                        onClick={(e) => handleAddToCart(product, e)}
                        className={`flex-1 flex items-center justify-center gap-1 text-[11px] sm:text-xs font-extrabold py-2.5 uppercase tracking-wide transition-all duration-200 active:scale-[0.98] ${
                          addedProductId === product.id
                            ? 'bg-eco-500 text-white'
                            : 'bg-[#ff9f00] hover:bg-[#e8910a] text-white'
                        }`}
                      >
                        {addedProductId === product.id ? (
                          <>
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                            Added
                          </>
                        ) : (
                          <>
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            Cart
                          </>
                        )}
                      </button>
                      <div className="w-px bg-white/40 flex-shrink-0" />
                      <button
                        onClick={(e) => handleBuyNow(product, e)}
                        className="flex-1 flex items-center justify-center gap-1 text-[11px] sm:text-xs font-extrabold py-2.5 uppercase tracking-wide bg-[#fb641b] hover:bg-[#e55a15] text-white transition-all duration-200 active:scale-[0.98]"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        Buy Now
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <EmptyState emoji="🌿" title="No featured products" description="Check back soon for our latest product drops." />
        )}

        {featured.length > 4 && (
          <div className="mt-10 text-center">
            <Link to="/products"><Button variant="outline" className="!px-10">Browse All Products →</Button></Link>
          </div>
        )}
        </div>
      </section>

      {/* ══════════════════ OFFERS — dark section with carousel ══════════════════ */}
      {offers.length > 0 && (
        <section
          className="relative overflow-hidden py-14 sm:py-20"
          style={{ background: 'linear-gradient(135deg, #0f2614 0%, #1a3d1f 55%, #235029 100%)' }}
        >
          {/* Subtle grid */}
          <div className="absolute inset-0 opacity-[0.04] bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] bg-[size:44px_44px] pointer-events-none" />
          {/* Glow orbs */}
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-gold-500/8 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/4 w-64 h-64 rounded-full bg-eco-400/10 blur-3xl pointer-events-none" />

          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 relative z-10">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-8 gap-4"
            >
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-gold-500/20 border border-gold-400/30 px-4 py-2 text-xs sm:text-sm font-bold uppercase tracking-[0.18em] text-gold-400 mb-4">
                  <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-pulse" />
                  Limited Time Deals
                </span>
                <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl text-white leading-tight">Special Offers</h2>
              </div>
              <Link to="/offers" className="hidden sm:inline-flex items-center gap-1.5 text-base sm:text-lg font-semibold text-gold-400 hover:text-gold-300">
                View all offers
                <motion.span animate={{ x: [0, 4, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>→</motion.span>
              </Link>
            </motion.div>

            {/* Offers display */}
            {offers.length >= 3 ? (
              <AutoCarousel
                slides={offers.slice(0, 8)}
                interval={3800}
                className="relative"
                viewportClassName="rounded-2xl sm:rounded-3xl overflow-hidden"
                showControls
                showDots
                renderSlide={(offer) => (
                  <Link to="/offers" className="block">
                    <div className="relative group">
                      {offer.image_url ? (
                        <div className="relative aspect-[2.8] sm:aspect-[3.2] lg:aspect-[4] overflow-hidden bg-eco-900">
                          <img
                            src={offer.image_url} alt={offer.name}
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                          />
                          <div className="absolute inset-0 bg-gradient-to-r from-eco-950/70 via-eco-950/30 to-transparent" />
                          <div className="absolute bottom-4 sm:bottom-6 left-5 sm:left-8">
                            {offer.badge_label && (
                              <span className="inline-block rounded-full bg-gold-500 text-eco-900 text-[10px] font-bold uppercase px-3 py-1 mb-2">
                                {offer.badge_label}
                              </span>
                            )}
                            <p className="text-white font-display text-xl sm:text-2xl font-semibold">{offer.name}</p>
                            {offer.discount_value && (
                              <p className="text-gold-400 font-bold text-lg mt-1">
                                {offer.discount_type === 'percentage' ? `${offer.discount_value}% OFF` : `₹${offer.discount_value} OFF`}
                              </p>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="aspect-[3.2] bg-gradient-to-br from-eco-800 to-eco-900 flex items-center justify-center">
                          <p className="font-display text-7xl text-gold-400/40">%</p>
                        </div>
                      )}
                    </div>
                  </Link>
                )}
              />
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {offers.slice(0, 2).map((offer, i) => (
                  <motion.div key={offer.id || i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12 }}>
                    <Link to="/offers" className="block group">
                      <div className="relative overflow-hidden rounded-2xl border border-white/10 hover:border-gold-400/40 transition-all">
                        {offer.image_url ? (
                          <div className="relative aspect-[2.2] overflow-hidden bg-eco-900">
                            <img src={offer.image_url} alt={offer.name} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                            <div className="absolute inset-0 bg-gradient-to-t from-eco-950/70 to-transparent" />
                            <div className="absolute bottom-4 left-4">
                              {offer.badge_label && <span className="inline-block rounded-full bg-gold-500 text-eco-900 text-[10px] font-bold uppercase px-3 py-1 mb-1.5">{offer.badge_label}</span>}
                              <p className="text-white font-semibold">{offer.name}</p>
                            </div>
                          </div>
                        ) : (
                          <div className="aspect-[2.2] bg-gradient-to-br from-eco-800 to-eco-900 flex items-center justify-center">
                            <p className="font-display text-6xl text-gold-400/40">%</p>
                          </div>
                        )}
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}

            <div className="mt-5 sm:hidden text-center">
              <Link to="/offers">
                <button className="rounded-full border border-gold-400/40 text-gold-400 hover:bg-gold-400/10 px-6 py-2.5 text-sm font-semibold transition-all">
                  View All Offers →
                </button>
              </Link>
            </div>
          </div>
        </section>
      )}



      {/* ══════════════════ WHY GNS ══════════════════ */}
      <section className="relative py-14 sm:py-20 bg-white">
        <div className="absolute inset-0 opacity-[0.025] bg-[linear-gradient(60deg,#3A7D44_1px,transparent_1px),linear-gradient(-60deg,#3A7D44_1px,transparent_1px)] bg-[size:30px_52px] pointer-events-none" />
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="chip mb-4">Why choose us</span>
          <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl text-eco-800 mt-2 leading-tight">
            Committed to a Greener Future
          </h2>
          <span className="section-accent-line mt-4" />
          <p className="mt-4 text-base sm:text-lg text-gray-500 max-w-xl mx-auto">
            Every product we make reduces plastic waste and contributes to a sustainable tomorrow
          </p>
        </motion.div>

        <div className="grid gap-4 sm:gap-5 md:grid-cols-3">
          {[
            {
              title: '100% Biodegradable',
              desc: 'All our products decompose naturally within 90 days. No harmful chemicals, no microplastics — just pure, sustainable materials.',
              color: 'from-eco-50 to-eco-100/60 border-eco-200',
              iconBg: 'bg-gradient-to-br from-eco-500 to-eco-700',
              icon: (<svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>),
            },
            {
              title: 'Carbon Neutral Delivery',
              desc: 'We offset 100% of our shipping emissions through verified carbon credits and reforestation partnerships across India.',
              color: 'from-sky-50 to-eco-50/60 border-eco-200',
              iconBg: 'bg-gradient-to-br from-eco-600 to-eco-800',
              icon: (<svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" /></svg>),
            },
            {
              title: 'Premium Quality',
              desc: 'Restaurant-grade durability without compromising the planet. Rigorously tested for strength, food safety, and sustainability.',
              color: 'from-gold-50 to-eco-50/60 border-gold-200',
              iconBg: 'bg-gradient-to-br from-gold-400 to-gold-600',
              icon: (<svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" /></svg>),
            },
          ].map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.5 }}
            >
              <Card hover glow className={`h-full p-6 lg:p-8 bg-gradient-to-br ${item.color}`}>
                <div className={`w-12 h-12 rounded-2xl ${item.iconBg} flex items-center justify-center mb-4 shadow-sm`}>
                  {item.icon}
                </div>
                <h3 className="font-display text-xl sm:text-2xl text-eco-800 mb-2">{item.title}</h3>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">{item.desc}</p>
              </Card>
            </motion.div>
          ))}
        </div>
        </div>
      </section>

      {/* ══════════════════ BUSINESS STATS ══════════════════ */}
      <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 pb-14 sm:pb-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative rounded-2xl sm:rounded-[2.5rem] overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-eco-gold" />
          <div className="absolute inset-0 opacity-[0.05] bg-[linear-gradient(rgba(255,255,255,0.2)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.2)_1px,transparent_1px)] bg-[size:40px_40px]" />
          <div className="absolute top-0 right-0 w-72 h-72 rounded-full bg-gold-400/20 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-56 h-56 rounded-full bg-eco-300/20 blur-3xl" />

          <div className="relative p-7 sm:p-10 lg:p-14 text-white">
            <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 sm:px-5 py-2 text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-eco-100/90 mb-4">For Businesses</span>
                <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl text-white mb-4 leading-tight">Need in Bulk?</h2>
                <p className="text-base sm:text-lg text-eco-100/80 leading-relaxed max-w-lg mb-6">
                  From restaurants to corporate events, we supply premium eco-friendly products at wholesale prices. Custom branding for orders over 100 units.
                </p>
                <Link to="/products">
                  <Button variant="white" size="md" className="!font-bold hover:!shadow-[0_6px_20px_rgba(255,255,255,0.2)]">
                    Explore Bulk Deals →
                  </Button>
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:gap-4">
                {[
                  { value: '500', suffix: '+', label: 'Business Partners', icon: (<svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>) },
                  { value: '50', suffix: 'K+', label: 'Trees Planted', icon: (<svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>) },
                  { value: '98', suffix: '%', label: 'Satisfaction Rate', icon: (<svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>) },
                ].map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                    className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 p-4 text-center hover:bg-white/15 transition-all"
                  >
                    <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center mx-auto mb-2">{stat.icon}</div>
                    <p className="text-2xl sm:text-3xl font-bold text-white">
                      <AnimatedNumber target={`${stat.value}${stat.suffix}`} />
                    </p>
                    <p className="text-[11px] text-eco-100/70 mt-1">{stat.label}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ══════════════════ TESTIMONIALS ══════════════════ */}
      <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 pb-14 sm:pb-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <span className="chip mb-4">Client Reviews</span>
          <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl text-eco-800 mt-2 leading-tight">What Our Clients Say</h2>
          <span className="section-accent-line mt-4" />
        </motion.div>

        <div className="relative max-w-5xl mx-auto" ref={scrollRef}>
          {/* Cards strip */}
          <div className="overflow-hidden">
            <motion.div
              className="flex"
              animate={{ x: scrollOffset }}
              transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            >
              {activeReviews.map((review, i) => (
                <motion.div
                  key={i}
                  animate={{
                    scale: i === activeReview ? 1 : 0.88,
                    opacity: i === activeReview ? 1 : 0.4,
                  }}
                  transition={{ duration: 0.4 }}
                  className="flex-shrink-0 px-3"
                  style={{ width: cardWidth }}
                >
                  <div
                    className={`rounded-2xl sm:rounded-3xl border bg-white p-6 sm:p-8 h-full transition-shadow duration-300 ${
                      i === activeReview
                        ? 'border-eco-300 shadow-[0_20px_60px_rgba(58,125,68,0.18)]'
                        : 'border-eco-100 shadow-sm'
                    }`}
                  >
                    {/* Stars */}
                    <div className="flex justify-center gap-1 mb-4">
                      {[...Array(review.rating)].map((_, si) => (
                        <svg key={si} className="w-4 h-4 sm:w-5 sm:h-5 text-gold-400" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                    {/* Quote mark */}
                    <div className="text-eco-200 font-display text-5xl leading-none text-center select-none">&ldquo;</div>
                    <p className="text-gray-600 text-sm sm:text-base leading-relaxed text-center line-clamp-4">
                      {review.content || review.text}
                    </p>
                    {/* Author */}
                    <div className="mt-5 flex items-center justify-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-eco-400 to-eco-600 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                        {(review.user_name || review.name || 'C').charAt(0)}
                      </div>
                      <div className="text-left">
                        <p className="font-semibold text-eco-900 text-sm">{review.user_name || review.name}</p>
                        <p className="text-xs text-gray-400">{review.is_verified_purchase ? 'Verified Purchase' : review.role || 'Customer'}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* Dots */}
          <div className="flex justify-center gap-2 mt-6">
            {activeReviews.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActiveReview(i)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === activeReview
                    ? 'w-8 bg-eco-500 shadow-[0_2px_8px_rgba(58,125,68,0.3)]'
                    : 'w-2 bg-eco-200 hover:bg-eco-300'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════ ABOUT STRIP ══════════════════ */}
      <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 pb-14 sm:pb-20">
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="rounded-2xl sm:rounded-[2.5rem] bg-gradient-to-br from-eco-50 via-white to-gold-50 border border-eco-100 overflow-hidden">
            <div className="p-7 sm:p-10 lg:p-14">
              <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
                <div>
                  <span className="chip mb-4">About Grow Nest</span>
                  <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl text-eco-800 mb-4 mt-2 leading-tight">
                    India&apos;s Trusted Eco-Friendly Paper Products Manufacturer
                  </h2>
                  <p className="text-base sm:text-lg text-gray-600 leading-relaxed max-w-xl mb-6">
                    We supply premium paper plates and glasses to wholesale buyers, retailers, and event planners across India.
                    With sustainable materials and consistent quality, we&apos;re building a greener future for the food service industry.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Link to="/about"><Button size="sm" className="!px-7">Learn Our Story</Button></Link>
                    <Link to="/products"><Button variant="outline" size="sm" className="!px-7">View Products</Button></Link>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  {[
                    { value: '10+', label: 'Years in Industry', icon: (<svg className="w-5 h-5 text-eco-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>) },
                    { value: '500+', label: 'Business Partners', icon: (<svg className="w-5 h-5 text-eco-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>) },
                    { value: '50+', label: 'Products Available', icon: (<svg className="w-5 h-5 text-eco-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>) },
                    { value: '98%', label: 'Satisfaction Rate', icon: (<svg className="w-5 h-5 text-gold-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" /></svg>) },
                  ].map((stat, i) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, scale: 0.92 }} whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                      className="rounded-2xl bg-white border border-eco-100 p-4 sm:p-5 text-center hover:border-eco-300 hover:shadow-sm transition-all"
                    >
                      <div className="w-10 h-10 rounded-xl bg-eco-50 flex items-center justify-center mx-auto mb-2">{stat.icon}</div>
                      <p className="text-2xl sm:text-3xl font-bold text-primary-600"><AnimatedNumber target={stat.value} /></p>
                      <p className="text-[11px] text-gray-500 mt-1">{stat.label}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ══════════════════ LOCATION ══════════════════ */}
      <section id="contact" className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 pb-14 sm:pb-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <span className="chip mb-4">Find us</span>
          <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl text-eco-800 mt-2 leading-tight">Our Location</h2>
          <span className="section-accent-line mt-4" />
        </motion.div>

        <motion.a
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          href="https://maps.google.com/maps?daddr=Grow+Nest+Factory+Road,+Jadigenahalli,+Karnataka+562114"
          target="_blank" rel="noopener noreferrer"
          className="group block rounded-2xl sm:rounded-[2rem] overflow-hidden border border-eco-100 bg-white shadow-[0_20px_60px_rgba(26,61,31,0.08)] hover:shadow-[0_24px_70px_rgba(26,61,31,0.12)] transition-all"
        >
          <div className="grid md:grid-cols-2">
            <div className="relative min-h-[220px] sm:min-h-[300px] overflow-hidden">
              <iframe
                title="Store Location"
                src="https://maps.google.com/maps?q=Grow+Nest+Factory+Road,+Jadigenahalli,+Karnataka+562114&output=embed"
                className="absolute inset-0 w-full h-full pointer-events-none"
                style={{ border: 0 }}
                loading="lazy"
              />
              <div className="absolute inset-0 bg-eco-900/5 group-hover:bg-eco-900/10 transition-colors" />
            </div>

            <div className="p-6 sm:p-10 flex flex-col justify-center bg-gradient-to-br from-white to-eco-50">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-eco-500 to-eco-700 flex items-center justify-center mb-4 shadow-sm">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h3 className="font-display text-2xl text-eco-800 mb-2">Grow Nest Paper Products</h3>
              <p className="text-base text-gray-600 leading-relaxed mb-5">
                Grow Nest Factory Road<br />
                Jadigenahalli, Karnataka<br />
                562114
              </p>
              <div className="space-y-3 text-sm text-gray-500">
                {[
                  { icon: <svg className="w-4 h-4 text-eco-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>, text: 'Mon–Sat: 10:00 AM – 8:00 PM' },
                  { icon: <svg className="w-4 h-4 text-eco-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>, text: '+91 9738085880' },
                  { icon: <svg className="w-4 h-4 text-eco-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>, text: 'gnspaperproducts50@gmail.com' },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    {item.icon}
                    <span>{item.text}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-eco-600 group-hover:text-eco-700 transition-colors">
                  Get Directions
                  <motion.span animate={{ x: [0, 4, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>→</motion.span>
                </span>
              </div>
            </div>
          </div>
        </motion.a>
      </section>
    </div>
  )
}
