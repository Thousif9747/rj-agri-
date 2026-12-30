import { useState, useRef, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useCart } from '../../context/CartContext'
import {
  Home,
  Grid,
  Search,
  ShoppingCart,
  User,
  Plus,
} from 'lucide-react'

const ICONS = {
  Home,
  Categories: Grid,
  Search,
  Cart: ShoppingCart,
  Account: User,
}

const BOTTOM_TABS = [
  { to: '/', label: 'Home', key: 'Home' },
  { to: '/categories', label: 'Categories', key: 'Categories' },
  { to: '/search', label: 'Search', key: 'Search' },
  { to: '/cart', label: 'Cart', key: 'Cart' },
  { to: '/account', label: 'Account', key: 'Account' },
]

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Categories', path: '/categories' },
  { label: 'Offers', path: '/offers' },
  { label: 'About', path: '/about' },
  { label: 'Contact', path: '/contact' },
]

export default function BottomNavigation() {
  const [moreOpen, setMoreOpen] = useState(false)
  const { totalItems } = useCart()
  const location = useLocation()
  const sheetRef = useRef(null)
  const isCheckoutOrAuth =
    location.pathname.startsWith('/checkout') ||
    location.pathname.startsWith('/staff/login') ||
    location.pathname.startsWith('/account') ||
    location.pathname === '/'

  useEffect(() => {
    setMoreOpen(false)
  }, [location.pathname])

  useEffect(() => {
    function handleClick(e) {
      if (sheetRef.current && !sheetRef.current.contains(e.target)) {
        setMoreOpen(false)
      }
    }
    if (moreOpen) {
      document.addEventListener('mousedown', handleClick)
    }
    return () => document.removeEventListener('mousedown', handleClick)
  }, [moreOpen])

  function isActive(path) {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  // Hide bottom nav on checkout/login screens to avoid obscuring content
  if (isCheckoutOrAuth && location.pathname !== '/') {
    return null
  }

  return (
    <>
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xl border-t border-[#E5E7EB] shadow-[0_-4px_30px_rgba(0,0,0,0.06)]"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="flex items-center justify-around min-h-16 px-4">
          {BOTTOM_TABS.map((tab) => {
            const active = isActive(tab.to)
            const Icon = ICONS[tab.key]
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                className="flex min-h-16 flex-col items-center justify-center gap-0.5 w-16 relative"
              >
                <Icon
                  width={22}
                  height={22}
                  fill={active ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth={active ? 0 : 2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`transition-colors duration-200 ${active ? 'text-[#087F08]' : 'text-[#647067]'}`}
                />
                <span
                  className={`text-[10px] font-semibold tracking-wide transition-colors duration-200 ${active ? 'text-[#087F08]' : 'text-[#647067]'}`}
                >
                  {tab.label}
                </span>
                {tab.key === 'Cart' && totalItems > 0 && (
                  <span
                    className="absolute -top-1 -right-1 bg-[#FF6B00] text-white text-[9px] w-4 h-4 flex items-center justify-center rounded-full font-bold border-2 border-white"
                  >
                    {totalItems > 9 ? '9+' : totalItems}
                  </span>
                )}
                {active && (
                  <motion.div
                    layoutId="bottom-nav-active"
                    className="absolute top-0 w-8 h-0.5 rounded-full bg-[#087F08]"
                    transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                  />
                )}
              </NavLink>
            )
          })}

          {/* More button */}
          <button
            onClick={() => setMoreOpen(true)}
            aria-expanded={moreOpen}
            aria-label="Open more navigation"
            className="flex min-h-16 flex-col items-center justify-center gap-0.5 w-16 relative"
          >
            <Plus width={20} height={20} className="transition-colors duration-200" />
            <span className="text-[10px] font-semibold tracking-wide transition-colors duration-200 text-[#647067]">
              More
            </span>
          </button>
        </div>
      </nav>

      {/* More bottom sheet */}
      <AnimatePresence>
        {moreOpen && (
          <>
            <motion.div
              key="more-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/30 z-50 md:hidden"
            />
            <motion.div
              key="more-sheet"
              ref={sheetRef}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              role="dialog"
              aria-modal="true"
              aria-label="More navigation"
              className="fixed bottom-0 left-0 right-0 z-50 max-h-[85dvh] overflow-y-auto overscroll-contain bg-white rounded-t-[var(--radius-xl)] shadow-modal md:hidden"
              style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
            >
              {/* Handle */}
              <div className="flex justify-center pt-3 pb-1">
                <div className="w-10 h-1 rounded-full bg-[#E5E7EB]" />
              </div>

              {/* Title */}
              <div className="px-6 pb-2">
                <h3 className="text-sm font-semibold text-[#647067] uppercase tracking-wider">More</h3>
              </div>

              {/* Links */}
              <div className="px-3 pb-4 space-y-0.5">
                {NAV_LINKS.map((link, i) => {
                  const active = isActive(link.path)
                  return (
                    <motion.div
                      key={link.path}
                      custom={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04, duration: 0.2 }}
                    >
                      <Link
                        to={link.path}
                        onClick={() => setMoreOpen(false)}
                        className={`flex items-center gap-3 px-4 py-3.5 rounded-[var(--radius-lg)] text-sm font-medium transition-all ${
                          active
                            ? 'bg-[#EAF5E3] text-[#087F08]'
                            : 'text-[#647067] hover:bg-[#F0FDF4] hover:text-[#087F08]'
                        }`}
                      >
                        {link.label}
                      </Link>
                    </motion.div>
                  )
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
