import { useEffect, useMemo, useState } from 'react'
import { get, extractList } from '../../api/client'
import { findLiveCategory, getCategorySlug, isHiddenStorefrontCategory, normalizeSlug } from '../../utils/catalogPresentation'
import { useLanguage } from '../../context/LanguageContext'
import { ChevronLeft, ChevronRight, Megaphone } from 'lucide-react'

// New Components
import HeroCarousel from '../../components/HeroCarousel'
import CategoryQuickLinks from '../../components/CategoryQuickLinks'
import ExclusiveOffersGrid from '../../components/ExclusiveOffersGrid'
import RankedProductCarousel from '../../components/RankedProductCarousel'
import ShopByCategory from '../../components/ShopByCategory'
import ProductGridSection from '../../components/ProductGridSection'
import BrandStrip from '../../components/BrandStrip'
import TrustBadges from '../../components/TrustBadges'
import StatsBanner from '../../components/StatsBanner'

// Sample Data for Client Demo
const HERO_SLIDES = [
  {
    image: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&q=80&w=1920',
    headline: 'PREMIUM SEEDS\nFOR BOUNTIFUL HARVEST',
    subtext: 'Get up to 40% OFF on top-rated vegetable and fruit seeds.',
    link: '/products?category=seeds',
    tag: 'Trending'
  },
  {
    image: 'https://images.unsplash.com/photo-1592982537447-6f2a6a0c3c1b?auto=format&fit=crop&q=80&w=1920',
    headline: 'COMPLETE CROP\nPROTECTION SOLUTIONS',
    subtext: 'Safeguard your farm with India\'s most trusted pesticide brands.',
    link: '/products?category=protection',
    tag: 'Essential'
  },
  {
    image: 'https://images.unsplash.com/photo-1622383563227-04401ab4e5ea?auto=format&fit=crop&q=80&w=1920',
    headline: 'MODERN FARM\nMACHINERY & TOOLS',
    subtext: 'High-performance sprayers and equipment for efficient farming.',
    link: '/products?category=machinery',
    tag: 'New Launch'
  }
]

const QUICK_LINKS = [
  { label: 'Mulching', icon: '🎞️', bgColor: 'bg-stone-50', slug: 'mulching' },
  { label: 'Weed Mat', icon: '🟫', bgColor: 'bg-amber-50', slug: 'weed-mat' },
  { label: 'Drip Irrigation', icon: '💧', bgColor: 'bg-blue-50', slug: 'drip-irrigation' },
  { label: 'Shade Net', icon: '🕸️', bgColor: 'bg-emerald-50', slug: 'shade-net' },
  { label: 'Equipment', icon: '🚜', bgColor: 'bg-orange-50', slug: 'equipment' },
  { label: 'Bamboo/Sticks', icon: '🎍', bgColor: 'bg-stone-100', slug: 'bamboo-sticks' },
  { label: 'Threads', icon: '🧵', bgColor: 'bg-indigo-50', slug: 'threads' },
  { label: 'Crop Cover', icon: '⚪', bgColor: 'bg-slate-50', slug: 'crop-cover' }
]

const PESTS = [
  { name: 'Leaf Spot', icon: '🍂' },
  { name: 'Mites', icon: '🕷️' },
  { name: 'Sucking Pests', icon: '🦟' },
  { name: 'Fruit Borer', icon: '🐛' },
  { name: 'Powdery Mildew', icon: '⚪' },
  { name: 'Root Rot', icon: '🪵' }
]

const BRANDS = [
  { name: 'Syngenta' }, { name: 'Bayer' }, { name: 'BASF' }, 
  { name: 'Corteva' }, { name: 'FMC' }, { name: 'Sumitomo' },
  { name: 'UPL' }, { name: 'Dhanuka' }
]

const STATS = [
  { number: '400+', label: 'Trusted Brands' },
  { number: '30M+', label: 'Farmers Served' },
  { number: '9K+', label: 'Products' },
  { number: '95%+', label: 'Pincodes Served' }
]

export default function Home() {
  const { t } = useLanguage()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [advertisements, setAdvertisements] = useState([])
  const [offers, setOffers] = useState([])
  const [announcements, setAnnouncements] = useState([])
  const [announcementIndex, setAnnouncementIndex] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productRes, categoryRes, advertisementRes, offerRes, announcementRes] = await Promise.all([
          get('/catalog/products/', { all: 1 }),
          get('/catalog/categories/', { all: 1 }),
          get('/catalog/ad-banners/'),
          get('/catalog/offers/', { all: 1 }),
          get('/announcements/active/'),
        ])
        if (productRes.ok) setProducts(extractList(productRes.data))
        if (categoryRes.ok) setCategories(extractList(categoryRes.data))
        if (advertisementRes.ok) setAdvertisements(extractList(advertisementRes.data))
        if (offerRes.ok) setOffers(extractList(offerRes.data))
        if (announcementRes.ok) setAnnouncements(extractList(announcementRes.data))
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const heroSlides = useMemo(() => {
    const activeAdvertisements = advertisements
      .filter(advertisement => advertisement?.is_active === true && advertisement.image_url)
      .sort((a, b) => Number(a.display_order || 0) - Number(b.display_order || 0))
      .map(advertisement => ({
        id: advertisement.id,
        image: advertisement.image_url,
        headline: advertisement.title || 'Featured at RJ Agri Mart',
        subtext: 'Discover this featured offer, selected for the RJ Agri Mart community.',
        link: advertisement.link_url?.trim() || '/products',
        objectPosition: advertisement.object_position || '50% 50%',
        tag: 'Featured',
      }))

    return activeAdvertisements.length ? activeAdvertisements : HERO_SLIDES
  }, [advertisements])

  const homepageOffers = useMemo(() => {
    const now = Date.now()
    return offers.filter(offer => {
      if (offer?.is_active !== true || offer.is_homepage_banner !== true || !offer.image_url) return false
      const startsAt = offer.start_date ? Date.parse(offer.start_date) : null
      const endsAt = offer.end_date ? Date.parse(offer.end_date) : null
      return (!Number.isFinite(startsAt) || startsAt <= now)
        && (!Number.isFinite(endsAt) || endsAt >= now)
    })
  }, [offers])

  const quickLinks = useMemo(() => {
    const categoryLinks = categories
      .filter(category => category.is_active !== false && !isHiddenStorefrontCategory(category))
      .map(category => {
        const preset = QUICK_LINKS.find(link => findLiveCategory([category], link.slug))
        return {
          icon: '🌱',
          bgColor: 'bg-emerald-50',
          ...preset,
          ...category,
          label: category.name,
          slug: category.slug,
        }
      })

    return categoryLinks
  }, [categories])

  const productsFor = (...slugs) => {
    const wanted = new Set(slugs.map(normalizeSlug))
    return products.filter(product => wanted.has(getCategorySlug(product)))
  }
  const topProducts = [...products]
    .sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || Number(a.id) - Number(b.id))
    .slice(0, 8)
  const mulchingProducts = productsFor('mulching')
  const dripProducts = productsFor('drip-irrigation')
  const farmEssentials = productsFor('equipment', 'bamboo-sticks', 'shade-net')
  const seedProducts = productsFor('seeds')
  const protectionProducts = productsFor('protection', 'crop-protection')
  const dripFittingProducts = productsFor('machinery', 'farm-machinery')
  const featuredProducts = products.filter(p => p.is_featured).slice(0, 8)

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center font-black text-green-700 text-2xl uppercase italic">Loading Marketplace...</div>
  }

  return (
    <div className="bg-white">
      {/* 2. Hero Carousel */}
      <HeroCarousel slides={heroSlides} />

      {announcements.length > 0 && <section aria-label="Store announcements" className="border-y border-amber-200 bg-[#fff8df]">
        <div className="mx-auto flex min-h-14 max-w-7xl items-center gap-3 px-4 py-2 text-[#4b3911]">
          <Megaphone className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
          <p className="min-w-0 flex-1 text-sm font-medium leading-5 line-clamp-2" aria-live="polite">{announcements[announcementIndex]?.text}{announcements[announcementIndex]?.link_url && <> <a className="whitespace-nowrap font-bold text-emerald-800 underline underline-offset-2" href={announcements[announcementIndex].link_url}>Learn more</a></>}</p>
          {announcements.length > 1 && <div className="flex shrink-0 items-center gap-1"><button aria-label="Previous announcement" onClick={() => setAnnouncementIndex(i => (i - 1 + announcements.length) % announcements.length)} className="grid h-11 w-11 place-items-center rounded-lg text-amber-900 hover:bg-amber-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"><ChevronLeft size={18}/></button><span className="hidden text-xs font-bold tabular-nums sm:block">{announcementIndex + 1}/{announcements.length}</span><button aria-label="Next announcement" onClick={() => setAnnouncementIndex(i => (i + 1) % announcements.length)} className="grid h-11 w-11 place-items-center rounded-lg text-amber-900 hover:bg-amber-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"><ChevronRight size={18}/></button></div>}
        </div>
      </section>}

      {/* 3. Category Quick-Links Grid */}
      <CategoryQuickLinks categories={quickLinks} />

      {/* Live homepage offer artwork configured by administrators */}
      <ExclusiveOffersGrid banners={homepageOffers} />

      {/* 4. Top Picks Horizontal Carousel */}
      <RankedProductCarousel 
        title={t('home.topPicks')}
        subtitle={t('home.topPicksSub')}
        icon="🏆"
        products={topProducts}
      />

      {/* Mulching Solutions */}
      <ProductGridSection 
        title={t('home.mulching')}
        subtitle={t('home.mulchingSub')}
        products={mulchingProducts}
        seeAllLink="/products?category=mulching"
      />

      {/* Drip Irrigation */}
      <ProductGridSection 
        title={t('home.drip')}
        subtitle={t('home.dripSub')}
        products={dripProducts}
        seeAllLink="/products?category=drip-irrigation"
      />

      {/* 6. Today's Offer Product Grid */}
      <ProductGridSection 
        title={t('home.offers')}
        subtitle={t('home.offersSub')}
        products={farmEssentials}
        seeAllLink="/products"
      />

      {/* 8. Shop by Pest & Disease Row */}
      <ShopByCategory 
        title={t('home.pests')}
        items={PESTS} 
        seeAllLink="/products" 
      />

      {/* 9. Best Selling Grid */}
      <ProductGridSection 
        title={t('home.essentials')}
        subtitle={t('home.essentialsSub')}
        products={farmEssentials}
        seeAllLink="/products"
      />

      {/* 11. Repeated Product Sections */}
      <ProductGridSection title="Seeds" subtitle="Quality Seeds, Proven Results" products={seedProducts} />
      
      {/* Brand Strip */}
      <BrandStrip brands={BRANDS} />

      <ProductGridSection title="Growth Promoters" subtitle="Boost crop growth naturally" products={protectionProducts} />
      <ProductGridSection
        title={t('home.dripFittings')}
        subtitle={t('home.dripFittingsSub')}
        products={dripFittingProducts}
        seeAllLink="/products?category=machinery"
      />
      
      {/* 12. Trust Badges Strip */}
      <TrustBadges />

      {/* 13. Stats Banner */}
      <StatsBanner tagline="India's Largest Agri Platform" stats={STATS} />

      {/* 14. Footer is already in MainLayout/App.jsx structure */}
    </div>
  )
}
