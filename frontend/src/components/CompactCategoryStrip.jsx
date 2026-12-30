import { Link } from 'react-router-dom'
import { MoreHorizontal } from 'lucide-react'
import { getCategoryArt } from '../utils/categoryArt'

const TILE_CONFIG = [
  { label: 'Shade Nets', artKey: 'shade-nets', slug: 'shade-net' },
  { label: 'Drip Irrigation', artKey: 'drip-irrigation', slug: 'drip-irrigation' },
  { label: 'Sprayers', artKey: 'sprayers', slug: 'equipment' },
  { label: 'Mulching Film', artKey: 'mulching-film', slug: 'mulching' },
  { label: 'PVC Fittings', artKey: 'pvc-fittings', slug: 'pvc-pipes-fittings' },
  { label: 'Weed Mats', artKey: 'weed-mats', slug: 'weed-mate' },
  { label: 'Fiber Sticks', artKey: 'fiber-sticks', slug: 'threads' },
]

export default function CompactCategoryStrip({ categories = [] }) {
  const bySlug = Object.fromEntries(categories.map((c) => [c.slug, c]))

  return (
    <section className="px-3 md:px-4 mt-3 md:mt-4">
      <div className="grid grid-cols-4 md:grid-cols-8 gap-2 md:gap-3">
        {TILE_CONFIG.map(({ label, artKey, slug }) => {
          const cat = bySlug[slug]
          const art = getCategoryArt({ artKey, slug })
          return (
            <Link
              key={artKey}
              to={`/products?category=${encodeURIComponent(cat?.slug || slug)}`}
              className="flex flex-col items-center justify-center gap-1 rounded-[var(--radius-md)] border border-[#E5E7EB] bg-white py-2 px-1 hover:border-[#087F08] hover:bg-[#F0FDF4] transition-all min-h-[76px] md:min-h-[98px]"
            >
              <div className="w-11 h-11 md:w-14 md:h-14 rounded-[var(--radius-sm)] overflow-hidden flex items-center justify-center shrink-0">
                <img src={art} alt={label} className="w-full h-full object-contain" loading="lazy" />
              </div>
              <span className="text-[10px] md:text-[11px] font-bold text-[#17251C] text-center leading-tight line-clamp-2">
                {label}
              </span>
            </Link>
          )
        })}
        <Link
          to="/categories"
          className="flex flex-col items-center justify-center gap-1 rounded-[var(--radius-md)] bg-[#FF6B00] text-white py-2 px-1 hover:bg-[#E85D04] transition-all min-h-[76px] md:min-h-[98px]"
        >
          <div className="w-11 h-11 md:w-14 md:h-14 rounded-[var(--radius-sm)] bg-white/15 flex items-center justify-center">
            <MoreHorizontal size={26} strokeWidth={2.5} />
          </div>
          <span className="text-[10px] md:text-[11px] font-extrabold text-center leading-tight">
            <span className="md:hidden">More</span>
            <span className="hidden md:inline">All<br />Categories</span>
          </span>
        </Link>
      </div>
    </section>
  )
}
