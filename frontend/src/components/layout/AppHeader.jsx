import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { COMPANY_PHONE, COMPANY_PHONE_LINK } from '../../utils/constants'
import { Menu, Bell, ShoppingCart, WhatsApp } from 'lucide-react'

export default function AppHeader() {
  const { user, logout } = useAuth()
  const { totalItems } = useCart()
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const headerClass = `relative w-full z-50 bg-white transition-all duration-300 ${
    scrolled ? 'shadow-sm border-b border-[#E5E7EB]' : ''
  }`

  return (
    <header className={headerClass}>
      {/* Top utility bar */}
      <div className="hidden md:block bg-[#064B20] text-white py-2 px-4 md:px-10">
        <div className="max-w-7xl mx-auto flex justify-between items-center text-[12px] font-bold tracking-tight">
          <div className="flex gap-6 items-center">
            <Link to="/contact" className="hover:#FF6B00 transition-colors">
              Sell on RJ Agri-Mart
            </Link>
            <span className="w-px h-3 bg-white/20" />
            <Link to="/contact" className="hover:#FF6B00 transition-colors">
              Bulk Order Inquiries
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={COMPANY_PHONE_LINK}
              className="bg-[#FF6B00] text-[#064B20] px-3 py-1 rounded-full flex items-center gap-2 hover:bg-[#E85D04] transition-colors"
            >
              <span>📞</span> {COMPANY_PHONE}
            </a>
          </div>
        </div>
      </div>

      {/* Main header row */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-10 py-2 md:py-3 min-h-[72px] md:min-h-20 flex flex-wrap md:flex-nowrap items-center gap-x-3 gap-y-2 md:gap-6">
        {/* Hamburger */}
        <button
          type="button"
          className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg hover:bg-[#EAF5E3] text-[#647067] hover:text-[#087F08]"
          aria-label="Open menu"
        >
          <Menu width={24} height={24} />
        </button>

        {/* Logo */}
        <Link to="/" className="shrink-0 order-1 md:order-none flex items-center">
          <img
            src="/icons/logo-192x192.png?v=3"
            alt="RJ Agri Mart"
            width="40"
            height="40"
            className="storefront-logo max-w-[132px] h-10 w-auto"
          />
        </Link>

        {/* Search bar */}
        <div className="order-3 md:order-none basis-full md:basis-auto flex-1 max-w-none md:max-w-2xl relative group">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              navigate('/search')
            }}
            className="relative flex items-center"
          >
            <input
              type="text"
              placeholder="Search for shade nets, drip pipes, sprayers..."
              className="w-full h-11 pl-10 pr-44 bg-[#F0FDF4] border-2 border-transparent rounded-[var(--radius-input)] focus:bg-white focus:border-[#087F08] focus:ring-0 transition-all text-sm font-medium text-[#17251C]"
            />
            <button
              type="button"
              onClick={() => navigate('/search')}
              className="absolute right-3 flex items-center text-[#087F08] hover:text-[#064B20]"
            >
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
            </button>
          </form>
        </div>

        {/* Right actions */}
        <div className="order-2 md:order-none ml-auto flex items-center gap-2 text-[#647067]">
          <Link
            to="/contact"
            aria-label="WhatsApp support"
            className="flex min-h-10 min-w-10 flex-col items-center justify-center rounded-[var(--radius-button)] bg-[#F0FDF4] px-2 hover:bg-[#FF6B00]/10 hover:text-[#FF6B00] transition-colors"
          >
            <WhatsApp width={18} height={18} />
          </Link>
          <button
            type="button"
            onClick={() => logout()}
            aria-label="Logout"
            className="flex min-h-10 min-w-10 flex-col items-center justify-center rounded-[var(--radius-button)] bg-[#F0FDF4] px-2 hover:bg-[#FF6B00]/10 hover:text-[#FF6B00] transition-colors text-[#DC2626]"
          >
            <svg width={18} height={18} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
          <Link
            to="/cart"
            aria-label={`Cart with ${totalItems} items`}
            className="relative flex min-h-10 min-w-10 flex-col items-center justify-center rounded-[var(--radius-button)] bg-[#F0FDF4] px-2 hover:bg-[#FF6B00]/10 hover:text-[#FF6B00] transition-colors text-[#087F08]"
          >
            <ShoppingCart width={18} height={18} />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#FF6B00] text-white text-[9px] w-4 h-4 flex items-center justify-center rounded-full font-bold border-2 border-white">
                {totalItems > 9 ? '9+' : totalItems}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  )
}
