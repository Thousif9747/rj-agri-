import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  Package, MapPin, Heart, Wallet, MessageSquare, HelpCircle, Info, ChevronRight, LogOut, Settings,
} from 'lucide-react'

const ROWS = [
  { label: 'My Orders', to: '/orders', icon: Package },
  { label: 'My Addresses', to: '/checkout', icon: MapPin },
  { label: 'Wishlist', to: '/products', icon: Heart },
  { label: 'Wallet & Offers', to: '/offers', icon: Wallet },
  { label: 'Bulk Inquiry', to: '/bulk-enquiry', icon: MessageSquare },
  { label: 'Help & Support', to: '/support', icon: HelpCircle },
  { label: 'About RJ Agri Mart', to: '/about', icon: Info },
]

export default function Account() {
  const { user, logout } = useAuth()
  const name = user?.full_name || 'Guest User'
  const phone = user?.phone || 'Farm fresh essentials'
  const initials = name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase()

  return (
    <div className="max-w-2xl mx-auto px-4 py-4 pb-24 md:pb-10">
      <h1 className="text-xl font-extrabold text-[#17251C] mb-4 text-center">My Account</h1>

      {/* Green profile header */}
      <div className="rounded-[var(--radius-lg)] bg-gradient-to-r from-[#087F08] to-[#064B20] p-5 flex items-center gap-4 text-white shadow-card">
        <div className="w-16 h-16 rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center overflow-hidden shrink-0">
          {user?.avatar_url ? (
            <img src={user.avatar_url} alt="" className="w-full h-full object-cover" />
          ) : (
            <span className="text-xl font-black">{initials || 'RJ'}</span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-lg font-extrabold truncate">{name}</p>
          <p className="text-xs text-white/85 mt-0.5">{phone}</p>
        </div>
        <Link to="/support" className="p-2 rounded-full hover:bg-white/10" aria-label="Settings">
          <Settings size={20} />
        </Link>
      </div>

      {/* Menu rows */}
      <div className="mt-4 rounded-[var(--radius-md)] bg-white border border-[#E5E7EB] shadow-card divide-y divide-[#E5E7EB] overflow-hidden">
        {ROWS.map(({ label, to, icon: Icon }) => (
          <Link key={label} to={to} className="flex items-center gap-3 px-4 py-4 hover:bg-[#F0FDF4] transition-colors">
            <Icon size={20} className="text-[#087F08]" />
            <span className="flex-1 text-sm font-bold text-[#17251C]">{label}</span>
            <ChevronRight size={18} className="text-[#647067]" />
          </Link>
        ))}
      </div>

      {user && (
        <button
          onClick={logout}
          className="mt-4 w-full flex items-center justify-center gap-2 rounded-[var(--radius-md)] bg-white border border-[#E5E7EB] py-4 text-sm font-extrabold text-[#DC2626] hover:bg-red-50 transition-colors"
        >
          <LogOut size={18} /> Logout
        </button>
      )}
    </div>
  )
}
