import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useCart } from '../../context/CartContext'
import { useLanguage } from '../../context/LanguageContext'
import {
  Menu,
  MapPin,
  Search,
  ShoppingCart,
  Truck,
  HelpCircle,
  MessageCircle,
  ChevronDown,
  X,
} from 'lucide-react'
import { COMPANY_WHATSAPP_LINK } from '../../utils/constants'

export default function AppHeader() {
  const { totalItems } = useCart()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [query, setQuery] = useState('')

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => setMenuOpen(false), [location.pathname])

  const handleSearch = (e) => {
    e.preventDefault()
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`)
    else navigate('/search')
  }

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Categories', to: '/categories' },
    { label: 'Deals', to: '/offers' },
    { label: 'Bulk Inquiry', to: '/bulk-enquiry' },
    { label: 'For Sellers', to: '/contact' },
  ]

  return (
    <header className={`sticky top-0 left-0 w-full z-50 bg-white transition-shadow ${scrolled ? 'shadow-md' : 'border-b border-[#E5E7EB]'}`}>
      {/* Desktop top row */}
      <div className="hidden md:block border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 h-16 flex items-center gap-6">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img src="/icons/logo-192x192.png?v=3" alt="RJ Agri Mart" className="w-10 h-10 object-contain" />
            <span className="leading-none">
              <strong className="block text-lg font-extrabold text-[#064B20] tracking-tight">RJ Agri Mart</strong>
              <small className="block text-[10px] font-semibold text-[#647067] mt-0.5">Agri Inputs | Tools | Equipment</small>
            </span>
          </Link>

          {/* Main nav */}
          <nav className="flex items-center gap-3 lg:gap-5 text-xs lg:text-sm font-semibold text-[#17251C]" aria-label="Main navigation">
            {navLinks.map((link) => (
              <Link key={link.to} to={link.to} className="whitespace-nowrap hover:text-[#087F08] transition-colors">
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right actions */}
          <div className="ml-auto flex items-center gap-2 lg:gap-3 shrink-0">
            <Link to="/checkout" className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EAF5E3] text-[#064B20] text-xs font-bold hover:bg-[#d9ecc8] transition-colors whitespace-nowrap max-w-[210px]">
              <MapPin width={15} height={15} className="text-[#087F08] shrink-0" />
              <span className="truncate">Deliver to: Bengaluru - 560067</span>
              <ChevronDown width={13} height={13} className="shrink-0" />
            </Link>
            <button onClick={() => navigate('/search')} className="p-2 rounded-full hover:bg-[#EAF5E3] text-[#17251C]" aria-label="Search">
              <Search width={20} height={20} />
            </button>
            <Link to="/cart" className="relative p-2 rounded-full hover:bg-[#EAF5E3] text-[#17251C]" aria-label={`Cart with ${totalItems} items`}>
              <ShoppingCart width={20} height={20} />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#FF6B00] text-white text-[9px] min-w-[18px] h-[18px] flex items-center justify-center rounded-full font-extrabold border-2 border-white">
                  {totalItems > 9 ? '9+' : totalItems}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* Desktop search strip */}
      <div className="hidden md:block bg-white">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-2.5 flex items-center gap-3">
          <form onSubmit={handleSearch} className="flex-1 flex items-center bg-[#F8FAF7] border border-[#E5E7EB] rounded-full pl-4 pr-1.5 h-11 focus-within:border-[#087F08]">
            <Search width={18} height={18} className="text-[#647067] mr-3 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for shade nets, drip pipes, sprayers, mulch films..."
              className="flex-1 bg-transparent outline-none text-sm text-[#17251C] placeholder:text-[#647067]"
            />
            <button type="submit" className="h-8 w-10 shrink-0 rounded-full bg-[#FF6B00] text-white flex items-center justify-center hover:bg-[#E85D04] transition-colors" aria-label="Search">
              <Search width={16} height={16} />
            </button>
          </form>
          <Link to="/orders" className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#E5E7EB] text-xs font-bold text-[#17251C] hover:border-[#087F08]">
            <Truck width={15} height={15} className="text-[#087F08]" /> Track Order
          </Link>
          <Link to="/support" className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#E5E7EB] text-xs font-bold text-[#17251C] hover:border-[#087F08]">
            <HelpCircle width={15} height={15} className="text-[#087F08]" /> Help
          </Link>
          <a href={COMPANY_WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#E5E7EB] text-xs font-bold text-[#17251C] hover:border-[#16A34A]">
            <MessageCircle width={15} height={15} className="text-[#16A34A]" /> Chat on WhatsApp
          </a>
        </div>
      </div>

      {/* Mobile header */}
      <div className="md:hidden">
        <div className="px-3 py-2 flex items-center gap-2">
          <button
            onClick={() => setMenuOpen(true)}
            className="p-2 rounded-lg text-[#17251C] hover:bg-[#EAF5E3]"
            aria-label="Open menu"
          >
            <Menu width={24} height={24} />
          </button>
          <Link to="/" className="flex-1 flex items-center justify-center gap-2">
            <img src="/icons/logo-192x192.png?v=3" alt="RJ Agri Mart" className="w-8 h-8 object-contain" />
            <span className="leading-none">
              <strong className="block text-base font-extrabold text-[#064B20]">RJ Agri Mart</strong>
              <small className="block text-[9px] font-semibold text-[#647067]">Agri Inputs | Tools | Equipment</small>
            </span>
          </Link>
          <Link to="/cart" className="relative p-2 rounded-lg text-[#17251C]" aria-label={`Cart with ${totalItems} items`}>
            <ShoppingCart width={22} height={22} />
            {totalItems > 0 && (
              <span className="absolute top-0 right-0 bg-[#FF6B00] text-white text-[9px] min-w-[17px] h-[17px] flex items-center justify-center rounded-full font-extrabold border-2 border-white">
                {totalItems > 9 ? '9+' : totalItems}
              </span>
            )}
          </Link>
        </div>

        {/* Location bar */}
        <Link to="/checkout" className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-[#064B20]">
          <MapPin width={14} height={14} className="text-[#087F08]" />
          <span>Deliver to: Bengaluru - 560067</span>
          <ChevronDown width={12} height={12} />
        </Link>

        {/* Search bar */}
        <div className="px-3 pb-2">
          <form onSubmit={handleSearch} className="flex items-center bg-white border border-[#E5E7EB] rounded-full pl-3.5 pr-1 h-10 focus-within:border-[#087F08] shadow-sm">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for shade nets, drip pipes, sprayers..."
              className="flex-1 bg-transparent outline-none text-xs text-[#17251C] placeholder:text-[#647067] min-w-0"
            />
            <button type="submit" className="h-8 w-9 shrink-0 rounded-full bg-[#FF6B00] text-white flex items-center justify-center" aria-label="Search">
              <Search width={15} height={15} />
            </button>
          </form>
        </div>
      </div>

      {/* Mobile side menu */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 z-50 bg-black/40 md:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed top-0 left-0 bottom-0 z-50 w-72 max-w-[85vw] bg-white shadow-xl md:hidden flex flex-col"
            >
              <div className="flex items-center justify-between px-4 py-4 bg-[#064B20] text-white">
                <div className="flex items-center gap-2">
                  <img src="/icons/logo-192x192.png?v=3" alt="" className="w-8 h-8" />
                  <strong>RJ Agri Mart</strong>
                </div>
                <button onClick={() => setMenuOpen(false)} aria-label="Close menu"><X width={22} height={22} /></button>
              </div>
              <nav className="p-3 space-y-1">
                {[...navLinks, { label: 'My Orders', to: '/orders' }, { label: 'Bulk Enquiry', to: '/bulk-enquiry' }, { label: 'Help & Support', to: '/support' }].map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-[#17251C] hover:bg-[#EAF5E3] hover:text-[#087F08]"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  )
}
