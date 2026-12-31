import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { get, extractList } from '../../api/client'
import { ChevronLeft, ChevronRight, Megaphone, ArrowRight, CheckCircle2, Droplets, Sprout, Package } from 'lucide-react'
import ProductCard from '../../components/ProductCard'
import CompactCategoryStrip from '../../components/CompactCategoryStrip'
import HeroCarousel from '../../components/HeroCarousel'
import { isHiddenStorefrontCategory, normalizeSlug, getCategorySlug } from '../../utils/catalogPresentation'
import { getCategoryArt } from '../../utils/categoryArt'

const HERO_IMAGE = '/images/hero-farmer.jpg'
const IRRIGATION_IMAGE = 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=900'

export default function Home() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [advertisements, setAdvertisements] = useState([])
  const [announcements, setAnnouncements] = useState([])
  const [announcementIndex, setAnnouncementIndex] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      get('/catalog/products/', { all: 1 }),
      get('/catalog/categories/', { all: 1 }),
      get('/catalog/ad-banners/'),
      get('/announcements/active/'),
    ]).then(([productRes, categoryRes, adRes, annRes]) => {
      if (productRes.ok) setProducts(extractList(productRes.data))
      if (categoryRes.ok) setCategories(extractList(categoryRes.data))
      if (adRes.ok) setAdvertisements(extractList(adRes.data))
      if (annRes.ok) setAnnouncements(extractList(annRes.data))
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const visibleCategories = useMemo(
    () => categories.filter((c) => c.is_active !== false && !isHiddenStorefrontCategory(c)),
    [categories]
  )

  const heroSlides = useMemo(() => {
    const slides = [{
      image: HERO_IMAGE,
      headline: 'Grow Smarter Farm Better with RJ Agri Mart',
      subtext: 'Quality Products • Best Prices • Fast Delivery',
      link: '/products',
      tag: 'Agri Inputs',
      objectPosition: 'right center',
    }]
    const active = advertisements
      .filter((a) => a?.is_active && a.image_url)
      .sort((a, b) => Number(a.display_order || 0) - Number(b.display_order || 0))
      .map((a) => ({
        image: a.image_url,
        headline: a.title || 'Advertisement',
        link: a.link_url?.trim() || '/products',
        objectPosition: a.object_position || 'center',
        isAdvertisement: true,
      }))
    return [...slides, ...active]
  }, [advertisements])

  const trendingProducts = useMemo(() => {
    return [...products]
      .sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || Number(b.is_active) - Number(a.is_active))
      .slice(0, 8)
  }, [products])

  // Group real products by category, up to 4 per category with attractive section headings
  const categorySections = useMemo(() => {
    const bySlug = new Map()
    products.forEach((p) => {
      if (p.is_active === false) return
      const slug = normalizeSlug(getCategorySlug(p))
      if (!slug) return
      if (!bySlug.has(slug)) bySlug.set(slug, [])
      bySlug.get(slug).push(p)
    })
    return visibleCategories
      .map((cat) => {
        const slug = normalizeSlug(cat.slug)
        const items = (bySlug.get(slug) || []).slice(0, 4)
        return items.length ? { category: cat, slug, items } : null
      })
      .filter(Boolean)
      .sort((a, b) => Number(a.category.display_order || 0) - Number(b.category.display_order || 0)
        || a.category.name.localeCompare(b.category.name))
  }, [products, visibleCategories])

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <div className="skeleton skeleton-image !h-64 md:!h-96" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton skeleton-image" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-[#FAF8F2] pb-6">
      {/* Announcement bar */}
      {announcements.length > 0 && (
        <div className="bg-[#FFF1E2] border-b border-[#FF6B00]/20 text-[#17251C]">
          <div className="max-w-7xl mx-auto flex items-center gap-3 px-4 py-2 text-xs font-semibold">
            <Megaphone className="h-4 w-4 shrink-0 text-[#FF6B00]" />
            <p className="min-w-0 flex-1 truncate" aria-live="polite">{announcements[announcementIndex]?.text}</p>
            {announcements.length > 1 && (
              <div className="flex items-center gap-1 shrink-0">
                <button aria-label="Previous announcement" onClick={() => setAnnouncementIndex(i => (i - 1 + announcements.length) % announcements.length)} className="p-1 rounded hover:bg-[#FF6B00]/10">
                  <ChevronLeft size={15} />
                </button>
                <button aria-label="Next announcement" onClick={() => setAnnouncementIndex(i => (i + 1) % announcements.length)} className="p-1 rounded hover:bg-[#FF6B00]/10">
                  <ChevronRight size={15} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Desktop hero: farmer banner + two promo cards */}
      <section className="hidden md:block max-w-7xl mx-auto px-4 lg:px-8 pt-4">
        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-2 relative rounded-[var(--radius-banner)] overflow-hidden min-h-[320px] bg-gradient-to-r from-[#064B20] via-[#087F08] to-[#65B32E]">
            <img src="/images/hero-farmer.jpg" alt="Indian farmer with RJ Agri Mart" className="absolute right-0 top-0 h-full w-[58%] object-cover object-top" />
            <div
              className="absolute inset-0"
              style={{ background: 'linear-gradient(90deg, #064B20 0%, #064B20 38%, rgba(6,75,32,0.82) 50%, rgba(6,75,32,0) 74%)' }}
            />
            <div className="relative p-7 max-w-lg flex flex-col justify-center h-full">
              <h1 className="text-white text-4xl font-black leading-tight drop-shadow">
                Grow Smarter<br />Farm Better<br /><span className="text-[#FF6B00]">with RJ Agri Mart</span>
              </h1>
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-white text-xs font-bold">
                <span className="flex items-center gap-1"><CheckCircle2 size={15} className="text-[#65B32E]" /> Quality Products</span>
                <span className="flex items-center gap-1"><CheckCircle2 size={15} className="text-[#65B32E]" /> Best Prices</span>
                <span className="flex items-center gap-1"><CheckCircle2 size={15} className="text-[#65B32E]" /> Fast Delivery</span>
              </div>
              <Link to="/products" className="btn-orange mt-6 w-fit !rounded-full !px-6">
                Shop Farming Essentials <ArrowRight size={16} className="ml-2" />
              </Link>
            </div>
          </div>
          <div className="grid grid-rows-2 gap-4">
            <Link to="/products?category=shade-net" className="relative rounded-[var(--radius-banner)] overflow-hidden bg-gradient-to-br from-[#087F08] to-[#064B20] p-5 flex flex-col justify-end">
              <span className="absolute top-4 right-4 w-16 h-16 rounded-full bg-[#65B32E]/20" />
              <h3 className="text-white text-xl font-black">Shade Nets</h3>
              <p className="text-[#EAF5E3] text-xs font-semibold mt-1">UV stabilized • All sizes</p>
              <span className="text-[#FF6B00] text-xs font-extrabold mt-3 flex items-center gap-1">Explore Now <ArrowRight size={13} /></span>
            </Link>
            <Link to="/products?category=equipment" className="relative rounded-[var(--radius-banner)] overflow-hidden bg-gradient-to-br from-[#FF6B00] to-[#E85D04] p-5 flex flex-col justify-end">
              <h3 className="text-white text-xl font-black">Battery Sprayers</h3>
              <p className="text-white/90 text-xs font-semibold mt-1">Efficient crop spraying</p>
              <span className="text-white text-xs font-extrabold mt-3 flex items-center gap-1">Explore Now <ArrowRight size={13} /></span>
            </Link>
          </div>
        </div>
      </section>

      {/* Mobile hero */}
      <section className="md:hidden px-4 pt-3">
        <HeroCarousel slides={heroSlides} />
      </section>

      {/* Compact pastel category tiles (4x2 mobile, single row desktop) */}
      <CompactCategoryStrip categories={visibleCategories} />

      {/* Compact promo banners: Bulk Orders first on mobile like reference */}
      <section className="max-w-7xl mx-auto px-3 md:px-4 lg:px-8 mt-3 md:mt-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
          <Link to="/bulk-enquiry" className="order-1 md:order-2 relative h-28 md:h-36 rounded-[var(--radius-banner)] overflow-hidden bg-gradient-to-r from-[#FFF1E2] to-[#FFE4C9] flex items-center">
            <div className="relative p-4 md:p-5 max-w-xs">
              <h3 className="text-[#E85D04] font-black text-base md:text-lg flex items-center gap-2"><Package size={18} /> Bulk Orders</h3>
              <p className="text-[#17251C] text-[11px] md:text-xs font-semibold mt-0.5">for Farmers &amp; Dealers — special pricing</p>
              <span className="mt-2 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FF6B00] text-white text-[11px] font-bold">Enquire Now <ArrowRight size={12} /></span>
            </div>
          </Link>
          <Link to="/products?category=drip-irrigation" className="order-2 md:order-1 relative h-28 md:h-36 rounded-[var(--radius-banner)] overflow-hidden bg-[#064B20] flex items-center">
            <div className="absolute inset-0">
              <img src={IRRIGATION_IMAGE} alt="Irrigation Solutions" className="w-full h-full object-cover opacity-40" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#064B20]/90 to-[#064B20]/30" />
            </div>
            <div className="relative p-4 md:p-5">
              <h3 className="text-white font-black text-base md:text-lg flex items-center gap-2"><Droplets size={18} className="text-[#65B32E]" /> Irrigation Solutions</h3>
              <p className="text-white/85 text-[11px] md:text-xs mt-0.5">Save Water, Increase Yield</p>
              <span className="mt-2 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#087F08] text-white text-[11px] font-bold">Explore Now <ArrowRight size={12} /></span>
            </div>
          </Link>
        </div>
      </section>

      {/* Trending Products */}
      <section className="max-w-7xl mx-auto px-3 md:px-4 lg:px-8 mt-5 md:mt-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg md:text-xl font-black text-[#17251C] flex items-center gap-2">
            <Sprout size={22} className="text-[#087F08]" /> Trending Products
          </h2>
          <Link to="/products" className="text-xs font-bold text-[#087F08] hover:underline">View All →</Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
          {trendingProducts.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>

      {/* Category-wise product sections: 4 top products from each category */}
      {categorySections.map(({ category, slug, items }) => {
        const art = getCategoryArt(category)
        return (
          <section key={category.id || slug} className="max-w-7xl mx-auto px-3 md:px-4 lg:px-8 mt-6 md:mt-8">
            <div className="flex items-end justify-between gap-3 mb-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-[var(--radius-sm)] bg-[#EAF5E3] flex items-center justify-center overflow-hidden shrink-0 border border-[#087F08]/10">
                  {art ? (
                    <img src={art} alt="" className="w-full h-full object-contain" loading="lazy" />
                  ) : (
                    <Sprout size={22} className="text-[#087F08]" />
                  )}
                </div>
                <div className="min-w-0">
                  <h2 className="text-base md:text-xl font-black text-[#17251C] truncate">{category.name}</h2>
                  <p className="text-[11px] md:text-xs text-[#647067]">Top picks from our {category.name} collection</p>
                </div>
              </div>
              <Link to={`/products?category=${encodeURIComponent(slug)}`} className="text-xs font-bold text-[#087F08] hover:underline whitespace-nowrap">
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
              {items.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          </section>
        )
      })}

    </div>
  )
}
