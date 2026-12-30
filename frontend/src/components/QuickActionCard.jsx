import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

const SHORTCUTS = [
  {
    label: 'All Categories',
    to: '/categories',
    color: 'bg-[#EAF5E3]',
    iconColor: 'text-[#087F08]',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  {
    label: 'Offers & Deals',
    to: '/offers',
    color: 'bg-[#FFF1E2]',
    iconColor: 'text-[#FF6B00]',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 8l4 4 4-4" />
        <path d="M7 16a5 5 0 0 1 10 0v2a5 5 0 0 1-10 0z" />
      </svg>
    ),
  },
  {
    label: 'New Arrivals',
    to: '/products?sort=newest',
    color: 'bg-[#F0FDF4]',
    iconColor: 'text-[#16A34A]',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 7 12 12 8 7" />
        <line x1="12" y1="17" x2="12" y2="7" />
        <path d="M20 13h-2c-4 0-7 1.32-8 4" />
      </svg>
    ),
  },
  {
    label: 'Best Sellers',
    to: '/products?sort=popular',
    color: 'bg-[#FFF1E2]',
    iconColor: 'text-[#FF6B00]',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 4a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" />
        <path d="M9 14l5 5 10-10" />
      </svg>
    ),
  },
  {
    label: 'Bulk Enquiry',
    to: '/bulk-enquiry',
    color: 'bg-[#F0FDF4]',
    iconColor: 'text-[#087F08]',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
        <line x1="8" y1="21" x2="16" y2="21" />
        <line x1="12" y1="17" x2="12" y2="21" />
      </svg>
    ),
  },
  {
    label: 'Support',
    to: '/support',
    color: 'bg-[#EAF5E3]',
    iconColor: 'text-[#087F08]',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 12.5h-1l-2-3v3l-2-3h-3l-2 3v-3l-2-3H2" />
        <circle cx="12" cy="13" r="3" />
      </svg>
    ),
  },
]

export default function QuickActionCard() {
  return (
    <section className="px-4 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-black text-[#17251C]">Quick Actions</h3>
        <Link
          to="/categories"
          className="text-xs font-bold text-[#087F08] hover:underline transition-colors"
        >
          View all
        </Link>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {SHORTCUTS.map((shortcut, i) => (
          <Link
            key={i}
            to={shortcut.to}
            className="flex flex-col items-center justify-center gap-2 p-3 rounded-[var(--radius-md)] border border-[#E5E7EB] bg-white hover:bg-[#F0FDF4] hover:border-[#087F08] transition-all cursor-pointer"
          >
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center ${shortcut.color} ${shortcut.iconColor}`}
            >
              {shortcut.icon}
            </div>
            <span className="text-xs font-bold text-[#17251C] text-center leading-tight">
              {shortcut.label}
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
