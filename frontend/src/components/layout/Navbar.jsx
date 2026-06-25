import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { NAV_LINKS } from '../../utils/constants'
import NotificationBell from '../notifications/NotificationBell'
import { get, extractList } from '../../api/client'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { totalItems } = useCart()
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [suggestLoading, setSuggestLoading] = useState(false)
  const [prevCartCount, setPrevCartCount] = useState(0)
  const [cartAnimating, setCartAnimating] = useState(false)
  const accountRef = useRef(null)
  const searchRef = useRef(null)
  const suggestTimer = useRef(null)

  const apiBase = import.meta.env.VITE_API_BASE_URL || ''
  const backendLogoPath = '/media/logoimage/actual logo image.png'
  const backendLogo = `${apiBase}${encodeURI(backendLogoPath)}`

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    function handleClick(e) {
      if (accountRef.current && !accountRef.current.contains(e.target)) setAccountOpen(false)
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false)
        setSuggestions([])
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  useEffect(() => {
    if (totalItems > prevCartCount) {
      setCartAnimating(true)
      setTimeout(() => setCartAnimating(false), 600)
    }
    setPrevCartCount(totalItems)
  }, [totalItems])

  useEffect(() => { setMobileOpen(false) }, [location.pathname])

  function clearSearch() {
    setSearchQuery('')
    setSuggestions([])
    clearTimeout(suggestTimer.current)
  }

  function handleSearchSubmit(e) {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`)
      setSearchOpen(false)
      clearSearch()
    }
  }

  function handleSuggestionClick(slug) {
    navigate(`/products/${slug}`)
    setSearchOpen(false)
    clearSearch()
  }

  function handleSearchChange(e) {
    const val = e.target.value
    setSearchQuery(val)
    clearTimeout(suggestTimer.current)
    if (val.trim().length < 2) {
      setSuggestions([])
      return
    }
    setSuggestLoading(true)
    suggestTimer.current = setTimeout(async () => {
      try {
        const res = await get('/catalog/products/', { search: val.trim() })
        if (res.ok) setSuggestions(extractList(res.data).slice(0, 6))
      } catch {}
      setSuggestLoading(false)
    }, 280)
  }

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/92 backdrop-blur-xl shadow-[0_4px_30px_rgba(58,125,68,0.10)] border-b border-eco-100/60'
          : 'bg-white/80 backdrop-blur-sm'
      }`}
    >
      {/* Top accent line */}
      <div className="h-0.5 w-full bg-gradient-to-r from-eco-500 via-gold-400 to-eco-600" />

      <div className="w-full mx-auto px-4 sm:px-6 lg:px-10 h-20 flex items-center justify-between gap-4">

        {/* ── Logo ── */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="relative">
            <img
              src={backendLogo}
              alt="Grow Nest"
              className="h-11 w-auto rounded-lg transition-transform duration-300 group-hover:scale-105"
              onError={(e) => {
                const cur = e.currentTarget
                if (!cur.src.endsWith('logo-192x192.png')) cur.src = '/icons/logo-192x192.png'
              }}
            />
          </div>
          <span className="text-2xl font-display font-bold tracking-tight">
            <span className="gradient-text-eco">Grow Nest</span>
          </span>
        </Link>

        {/* ── Desktop Nav ── */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map(link => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                `nav-link-animated relative px-4 py-2.5 text-sm font-medium rounded-lg transition-colors duration-200 ${
                  isActive
                    ? 'text-primary-600 bg-primary-50/70 active'
                    : 'text-gray-600 hover:text-primary-600 hover:bg-primary-50/50'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* ── Right Actions ── */}
        <div className="flex items-center gap-2 sm:gap-3">

          {/* Search */}
          <div ref={searchRef} className="relative hidden sm:block">
            <AnimatePresence mode="wait">
              {searchOpen ? (
                <motion.div
                  key="search-open"
                  initial={{ width: 36, opacity: 0 }}
                  animate={{ width: 260, opacity: 1 }}
                  exit={{ width: 36, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <form onSubmit={handleSearchSubmit} className="flex items-center relative">
                    <input
                      autoFocus
                      value={searchQuery}
                      onChange={handleSearchChange}
                      placeholder="Search products…"
                      className="w-full pl-4 pr-9 py-2.5 text-sm rounded-full border border-eco-200 bg-white/90 focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 transition-all"
                    />
                    <button type="submit" className="absolute right-2 text-primary-500 hover:text-primary-700">
                      {suggestLoading
                        ? <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                        : <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                      }
                    </button>
                  </form>

                  {/* Suggestions dropdown */}
                  <AnimatePresence>
                    {suggestions.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.15 }}
                        className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.12)] border border-eco-100 overflow-hidden z-50"
                      >
                        {suggestions.filter(Boolean).map(product => (
                          <button
                            key={product.id}
                            type="button"
                            onClick={() => handleSuggestionClick(product.slug)}
                            className="flex items-center gap-3 w-full px-4 py-2.5 hover:bg-eco-50 transition-colors text-left group"
                          >
                            <div className="w-10 h-10 rounded-lg overflow-hidden bg-eco-50 flex-shrink-0">
                              {product.image_url
                                ? <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                                : <div className="w-full h-full flex items-center justify-center text-eco-300 font-display text-lg">{product.name?.charAt(0)}</div>
                              }
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-eco-900 truncate group-hover:text-eco-700">{product.name}</p>
                              <p className="text-[11px] text-gray-400">{product.category_name || 'Product'}</p>
                            </div>
                            {product?.base_price && (
                              <span className="text-xs font-bold text-eco-600 flex-shrink-0">
                                ₹{Number(product?.base_price).toLocaleString('en-IN')}
                              </span>
                            )}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={handleSearchSubmit.bind(null, { preventDefault: () => {} })}
                          className="flex items-center justify-center gap-2 w-full px-4 py-2.5 border-t border-eco-100 text-xs font-semibold text-eco-600 hover:bg-eco-50 transition-colors"
                        >
                          <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                          See all results for &ldquo;{searchQuery}&rdquo;
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ) : (
                <motion.button
                  key="search-icon"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setSearchOpen(true)}
                  className="w-9 h-9 flex items-center justify-center rounded-full text-gray-500 hover:text-primary-600 hover:bg-primary-50 transition-all"
                >
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                  </svg>
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          {/* Cart */}
          <NavLink to="/cart" className="relative flex items-center gap-1.5 px-3 py-2 rounded-full text-gray-600 hover:text-primary-600 hover:bg-primary-50 transition-all group">
            <span className="relative">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform duration-200 group-hover:scale-110">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              <AnimatePresence>
                {totalItems > 0 && (
                  <motion.span
                    key={totalItems}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className={`absolute -top-2 -right-2 bg-gradient-to-br from-primary-500 to-eco-600 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold shadow-sm ${cartAnimating ? 'animate-bounce-subtle' : ''}`}
                  >
                    {totalItems > 99 ? '99+' : totalItems}
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
            <span className="text-sm font-medium hidden sm:inline">Cart</span>
          </NavLink>

          {/* Account / Login */}
          {user ? (
            <div className="flex items-center gap-2">
              <NotificationBell />
              <div className="relative" ref={accountRef}>
                <motion.button
                  onClick={() => setAccountOpen(!accountOpen)}
                  whileTap={{ scale: 0.94 }}
                  className="flex items-center gap-2 px-4 py-2 rounded-full border border-beige-300 bg-white/80 hover:border-primary-300 hover:bg-primary-50 transition-all shadow-sm"
                >
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-eco-400 to-eco-600 flex items-center justify-center text-white text-xs font-bold">
                    {user.full_name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <span className="text-sm font-medium text-gray-700 hidden sm:block max-w-[80px] truncate">
                    {user.full_name?.split(' ')[0] || 'Account'}
                  </span>
                  <motion.svg
                    animate={{ rotate: accountOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="text-gray-400"
                  >
                    <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round"/>
                  </motion.svg>
                </motion.button>

                <AnimatePresence>
                  {accountOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.95 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      className="absolute right-0 mt-2 w-52 rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.12)] border border-beige-100 bg-white/95 backdrop-blur-xl py-2 z-50 overflow-hidden"
                    >
                      <div className="px-4 py-2.5 border-b border-beige-100">
                        <p className="text-xs font-semibold text-gray-800 truncate">{user.full_name || 'User'}</p>
                        <p className="text-[11px] text-gray-400 truncate">{user.email}</p>
                      </div>
                      {[
                        { to: '/profile', label: 'My Profile', icon: '👤' },
                        { to: '/orders', label: 'My Orders', icon: '📦' },
                        { to: '/cart', label: 'My Cart', icon: '🛒' },
                      ].map(item => (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setAccountOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-eco-50 hover:text-primary-700 transition-colors"
                        >
                          <span>{item.icon}</span>
                          {item.label}
                        </Link>
                      ))}
                      <hr className="my-1 border-beige-100" />
                      <button
                        onClick={() => { logout(); setAccountOpen(false) }}
                        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <span>🚪</span>
                        Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden md:inline-flex items-center gap-1.5 text-sm font-semibold text-white bg-gradient-to-r from-eco-500 to-eco-700 px-6 py-2.5 rounded-full hover:from-eco-600 hover:to-eco-800 transition-all shadow-sm hover:shadow-[0_4px_15px_rgba(58,125,68,0.35)] active:scale-95"
            >
              Login
            </Link>
          )}

          {/* Mobile menu toggle */}
          <motion.button
            onClick={() => setMobileOpen(!mobileOpen)}
            whileTap={{ scale: 0.9 }}
            className="md:hidden w-9 h-9 flex items-center justify-center rounded-full text-gray-600 hover:text-primary-600 hover:bg-primary-50 transition-all"
          >
            <AnimatePresence mode="wait">
              {mobileOpen ? (
                <motion.svg key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }} className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </motion.svg>
              ) : (
                <motion.svg key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }} className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </motion.svg>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>

      {/* ── Mobile Menu ── */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="md:hidden overflow-hidden border-t border-eco-100/60"
          >
            <div className="menu-backdrop px-4 py-4 space-y-1">
              {/* Mobile search */}
              <div className="relative mb-3">
                <form onSubmit={handleSearchSubmit} className="relative">
                  <input
                    value={searchQuery}
                    onChange={handleSearchChange}
                    placeholder="Search products…"
                    className="w-full pl-4 pr-10 py-2.5 text-sm rounded-full border border-eco-200 bg-white/90 focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
                  />
                  <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-primary-500">
                    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                    </svg>
                  </button>
                </form>
                {/* Mobile suggestions */}
                {suggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.10)] border border-eco-100 overflow-hidden z-50">
                    {suggestions.filter(Boolean).map(product => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => { handleSuggestionClick(product.slug); setMobileOpen(false) }}
                        className="flex items-center gap-3 w-full px-4 py-2.5 hover:bg-eco-50 transition-colors text-left"
                      >
                        <div className="w-9 h-9 rounded-lg overflow-hidden bg-eco-50 flex-shrink-0">
                          {product.image_url
                            ? <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                            : <div className="w-full h-full flex items-center justify-center text-eco-300 font-display">{product.name?.charAt(0)}</div>
                          }
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-eco-900 truncate">{product.name}</p>
                          <p className="text-[11px] text-gray-400">{product.category_name || 'Product'}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {NAV_LINKS.map((link, i) => (
                <motion.div
                  key={link.path}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <NavLink
                    to={link.path}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-5 py-3.5 rounded-2xl text-sm font-medium transition-all ${
                        isActive
                          ? 'bg-primary-100/80 text-primary-700'
                          : 'text-gray-700 hover:bg-eco-50 hover:text-primary-600'
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                </motion.div>
              ))}

              <hr className="my-2 border-eco-100" />

              {user ? (
                <div className="space-y-1">
                  <div className="flex items-center gap-3 px-4 py-2">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-eco-400 to-eco-600 flex items-center justify-center text-white font-bold">
                      {user.full_name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800">{user.full_name || 'User'}</p>
                      <p className="text-xs text-gray-400">{user.email}</p>
                    </div>
                  </div>
                  <Link to="/profile" className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-eco-50 rounded-2xl transition-colors">
                    👤 My Profile
                  </Link>
                  <Link to="/orders" className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-eco-50 rounded-2xl transition-colors">
                    📦 My Orders
                  </Link>
                  <button
                    onClick={logout}
                    className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 rounded-2xl transition-colors"
                  >
                    🚪 Sign Out
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="block px-4 py-3 text-sm font-semibold text-white bg-gradient-to-r from-eco-500 to-eco-700 rounded-full text-center hover:from-eco-600 hover:to-eco-800 transition-all"
                >
                  Login to Your Account
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
