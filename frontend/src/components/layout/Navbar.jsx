import { useState, useEffect, useRef } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { NAV_LINKS } from '../../utils/constants'
import NotificationBell from '../notifications/NotificationBell'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { totalItems } = useCart()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const accountRef = useRef(null)

  const apiBase = import.meta.env.VITE_API_BASE_URL || ''
  const backendLogoPath = '/media/logoimage/actual logo image.png'
  const backendLogo = `${apiBase}${encodeURI(backendLogoPath)}`
  const [logoLoaded, setLogoLoaded] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    function handleClick(e) {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <header className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${scrolled ? 'glass shadow-glass' : 'bg-white/85'}`}>
      <div className="w-full mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 shrink-0">
          {/* single brand image; if it fails, show text */}
          <img
            src={backendLogo}
            alt="GNS"
            className="h-10 w-auto rounded-md"
            onLoad={() => setLogoLoaded(true)}
            onError={(e) => {
              const cur = e.currentTarget
              if (cur.src && cur.src.includes('/media/')) {
                cur.src = '/icons/logo-192x192.png'
                return
              }
              if (cur.src && !cur.src.endsWith('logo-192x192.png')) {
                cur.src = '/icons/logo-192x192.png'
              }
            }}
          />
          <span className="text-2xl font-display font-bold tracking-tight">
            <span className="text-primary-500">GNS</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map(link => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${isActive ? 'text-primary-600' : 'text-gray-600 hover:text-primary-500'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-5">
          <NavLink to="/cart" className="flex items-center gap-1.5 text-gray-600 hover:text-primary-500 transition-colors">
            <span className="relative">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full font-semibold">
                  {totalItems > 99 ? '99+' : totalItems}
                </span>
              )}
            </span>
            <span className="text-sm font-medium hidden sm:inline">Cart</span>
          </NavLink>

          {user ? (
            <>
              <NotificationBell />
              <div className="relative" ref={accountRef}>
              <button
                onClick={() => setAccountOpen(!accountOpen)}
                className="flex items-center justify-center w-9 h-9 rounded-full border border-beige-300 text-gray-600 hover:text-primary-600 hover:border-primary-300 transition-colors"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </button>
              {accountOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-lg border border-beige-200 py-2 z-50">
                  <Link
                    to="/profile"
                    onClick={() => setAccountOpen(false)}
                    className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-beige-50 transition-colors"
                  >
                    View Profile
                  </Link>
                  <hr className="my-1 border-beige-200" />
                  <button
                    onClick={() => { logout(); setAccountOpen(false) }}
                    className="block w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
            </>
          ) : (
            <Link
              to="/login"
              className="hidden md:inline-flex text-sm font-medium text-white bg-primary-500 px-4 py-2 rounded-full hover:bg-primary-600 transition-colors"
            >
              Login
            </Link>
          )}

          <button
            className="md:hidden p-2 text-gray-600 hover:text-primary-500"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden border-t border-beige-200 bg-white/95"
          >
            <div className="px-4 py-3 space-y-2">
              {NAV_LINKS.map(link => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `block px-3 py-2 rounded-xl text-sm font-medium transition-colors ${isActive ? 'bg-primary-50 text-primary-600' : 'text-gray-600 hover:bg-beige-50'}`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <hr className="my-2 border-beige-200" />
              {user ? (
                <>
                  <Link to="/profile" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-gray-700 hover:bg-beige-50 rounded-xl">
                    View Profile
                  </Link>
                  <button onClick={() => { logout(); setMobileOpen(false) }} className="block w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-xl">
                    Sign Out
                  </button>
                </>
              ) : (
                <Link to="/login" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm font-medium text-white bg-primary-500 rounded-full text-center">
                  Login
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
