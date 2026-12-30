import { NavLink, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useCart } from '../../context/CartContext'
import { Home, LayoutGrid, Tag, ShoppingCart, User } from 'lucide-react'

const ICONS = {
  Home,
  Categories: LayoutGrid,
  Deals: Tag,
  Cart: ShoppingCart,
  Account: User,
}

const BOTTOM_TABS = [
  { to: '/', label: 'Home', key: 'Home' },
  { to: '/categories', label: 'Categories', key: 'Categories' },
  { to: '/offers', label: 'Deals', key: 'Deals' },
  { to: '/cart', label: 'Cart', key: 'Cart' },
  { to: '/account', label: 'Account', key: 'Account' },
]

export default function BottomNavigation() {
  const { totalItems } = useCart()
  const location = useLocation()

  // Hide on checkout / login screens to avoid obscuring content
  if (location.pathname.startsWith('/checkout') || location.pathname.startsWith('/staff/login')) {
    return null
  }

  function isActive(path) {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#E5E7EB] shadow-[0_-4px_20px_rgba(0,0,0,0.04)]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      aria-label="Bottom navigation"
    >
      <div className="flex items-center justify-around min-h-16 px-1">
        {BOTTOM_TABS.map((tab) => {
          const active = isActive(tab.to)
          const Icon = ICONS[tab.key]
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              className="flex min-h-16 flex-col items-center justify-center gap-0.5 w-16 relative"
            >
              <span
                className={`p-1 rounded-lg transition-colors ${active ? 'bg-[#EAF5E3] text-[#087F08]' : 'text-[#647067]'}`}
              >
                <Icon
                  width={22}
                  height={22}
                  fill={active ? 'currentColor' : 'none'}
                  strokeWidth={active ? 1.5 : 2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </span>
              <span
                className={`text-[10px] font-bold tracking-wide transition-colors ${active ? 'text-[#087F08]' : 'text-[#647067]'}`}
              >
                {tab.label}
              </span>
              {tab.key === 'Cart' && totalItems > 0 && (
                <span
                  className="absolute top-1 -right-1 bg-[#FF6B00] text-white text-[9px] min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full font-extrabold border-2 border-white"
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
      </div>
    </nav>
  )
}
