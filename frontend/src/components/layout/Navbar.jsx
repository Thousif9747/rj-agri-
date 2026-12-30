import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import { COMPANY_PHONE, COMPANY_PHONE_LINK, NAV_LINKS } from '../../utils/constants'
import { get, extractList } from '../../api/client'
import CartDrawer from '../cart/CartDrawer'
import { findLiveCategory, isHiddenStorefrontCategory, normalizeSlug } from '../../utils/catalogPresentation'
import { useLanguage } from '../../context/LanguageContext'

const CATEGORIES = [
  { label: 'Mulching', slug: 'mulching' },
  { label: 'Weed Mat', slug: 'weed-mat' },
  { label: 'Drip Irrigation', slug: 'drip-irrigation' },
  { label: 'Shade Net', slug: 'shade-net' },
  { label: 'Crop Cover', slug: 'crop-cover' },
  { label: 'Bamboo & Sticks', slug: 'bamboo-sticks' },
  { label: 'Threads', slug: 'threads' },
  { label: 'Equipment', slug: 'equipment' },
]

export default function Navbar() {
  const { totalItems } = useCart()
  const { language, toggleLanguage, t } = useLanguage()
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [liveCategories, setLiveCategories] = useState([])

  const apiBase = import.meta.env.VITE_API_BASE_URL || ''
  const backendLogoPath = '/media/logoimage/actual logo image.png'
  const backendLogo = `${apiBase}${encodeURI(backendLogoPath)}`

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    get('/catalog/categories/', { all: 1 })
      .then(res => {
        if (res.ok) setLiveCategories(extractList(res.data))
      })
      .catch(() => setLiveCategories([]))
  }, [])

  const categoryLinks = CATEGORIES
    .filter(category => !isHiddenStorefrontCategory(category.slug || category.label))
    .map(category => {
      const liveCategory = findLiveCategory(liveCategories, category.slug)
      return {
        ...category,
        label: liveCategory?.name || category.label,
        slug: liveCategory?.slug || normalizeSlug(category.slug),
      }
    })

  function handleSearchSubmit(e) {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`)
      setSuggestions([])
    }
  }

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-white">
      {/* ── 1. Top Utility Bar ── */}
      <div className="hidden md:block bg-green-700 text-white py-2 px-4 md:px-10">
        <div className="max-w-7xl mx-auto flex justify-between items-center text-[12px] font-bold tracking-tight">
          <div className="flex gap-6 items-center">
            <Link to="/contact" className="hover:text-yellow-400 transition-colors">{t('nav.sell')}</Link>
            <div className="w-px h-3 bg-white/20" />
            <Link to="/contact" className="hover:text-yellow-400 transition-colors">{t('nav.bulk')}</Link>
          </div>
          <div className="flex items-center gap-4">
            <a href={COMPANY_PHONE_LINK} className="bg-yellow-400 text-green-900 px-3 py-1 rounded-full flex items-center gap-2 hover:bg-white transition-colors">
              <span>📞</span> {t('nav.call')}: {COMPANY_PHONE}
            </a>
          </div>
        </div>
      </div>

      {/* ── 2. Main Header Row ── */}
      <div className={`border-b border-slate-100 transition-all ${scrolled ? 'shadow-md' : ''}`}>
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-10 py-2 md:py-0 min-h-[132px] md:min-h-24 flex flex-wrap md:flex-nowrap items-center gap-x-3 gap-y-2 md:gap-8">
          {/* Logo */}
          <Link to="/" className="shrink-0 order-1 md:order-none">
            <img
              src="/icons/ChatGPT%20Image%20Jul%2019,%202026,%2008_29_50%20AM.png"
              alt="RJ Agri Mart"
              width="1254"
              height="1254"
              className="storefront-logo max-w-[132px]"
            />
          </Link>

          {/* Search Bar */}
          <div className="order-3 md:order-none basis-full md:basis-auto flex-1 max-w-none md:max-w-2xl relative group">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('nav.search')}
                className="w-full h-11 pl-4 pr-14 bg-slate-100 border-2 border-transparent rounded-lg focus:bg-white focus:border-green-600 focus:ring-0 transition-all text-sm font-medium"
              />
              <div className="absolute right-4 flex items-center gap-3 text-slate-400">
                <button type="button" className="hover:text-green-600">🎙️</button>
                <button type="submit" className="text-green-600 hover:text-green-800">
                  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                </button>
              </div>
            </form>
          </div>

          {/* Right Icons */}
          <div className="order-2 md:order-none ml-auto flex items-center gap-1 sm:gap-3 lg:gap-6 text-slate-700">
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={language === 'en' ? 'ಕನ್ನಡಕ್ಕೆ ಬದಲಿಸಿ' : 'Switch to English'}
              className="flex min-h-11 min-w-11 flex-col items-center justify-center rounded-lg px-1 hover:bg-green-50 hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
            >
              <span className="text-xs font-black">{language === 'en' ? 'ಕನ್ನಡ' : 'EN'}</span>
              <span className="hidden sm:block text-[9px] uppercase opacity-60">{language === 'en' ? 'Kannada' : 'English'}</span>
            </button>
            <Link to="/orders" className="hidden md:flex flex-col items-center hover:text-green-600 transition-colors">
              <span className="text-xl">📍</span>
              <span className="text-[10px] font-bold uppercase mt-0.5">{t('nav.track')}</span>
            </Link>
            <button 
              onClick={() => setCartOpen(true)}
              aria-label={`Cart with ${totalItems} items`}
              className="flex min-h-11 min-w-11 flex-col items-center justify-center hover:text-green-600 transition-colors relative"
            >
              <span className="text-xl">🛒</span>
              <span className="hidden sm:block text-[10px] font-bold uppercase mt-0.5">{t('nav.cart')}</span>
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />

      {/* ── 3. Category Nav Bar ── */}
      <nav className="bg-white border-b border-slate-100 hidden md:block overflow-x-auto overscroll-x-contain [scrollbar-width:none]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 flex gap-5 lg:gap-8 w-max min-w-full">
          {categoryLinks.map(category => (
            <div key={category.slug} className="group relative">
              <Link 
                to={`/products?category=${encodeURIComponent(category.slug)}`}
                className="block py-3 text-[13px] font-bold text-slate-700 hover:text-green-700 border-b-2 border-transparent hover:border-green-700 transition-all uppercase tracking-wide"
              >
                {category.label}
              </Link>
              {/* Megamenu placeholder */}
              <div className="absolute top-full left-0 w-64 bg-white shadow-2xl border border-slate-100 rounded-b-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all p-4 z-50">
                <p className="text-xs text-slate-400 font-bold uppercase mb-2">{t('nav.popular')} {category.label}</p>
                <div className="space-y-2">
                  <div className="text-sm text-slate-600 hover:text-green-600 cursor-pointer transition-colors">Subcategory Item 1</div>
                  <div className="text-sm text-slate-600 hover:text-green-600 cursor-pointer transition-colors">Subcategory Item 2</div>
                  <div className="text-sm text-slate-600 hover:text-green-600 cursor-pointer transition-colors">Subcategory Item 3</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </nav>
    </header>
  )
}
