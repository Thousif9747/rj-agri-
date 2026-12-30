import { Link } from 'react-router-dom'
import { useMemo } from 'react'
import { getCategoryArt } from '../utils/categoryArt'

export default function CategoryGrid({ categories = [], title = 'Categories', viewAllPath = '/categories' }) {
  const displayCategories = useMemo(
    () => categories.filter((c) => c.is_active !== false),
    [categories]
  )

  if (displayCategories.length === 0) return null

  return (
    <section className="px-4 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-black text-[#17251C]">{title}</h3>
        <Link
          to={viewAllPath}
          className="text-xs font-bold text-[#087F08] hover:underline transition-colors"
        >
          View all
        </Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {displayCategories.map((cat) => (
          <Link
            key={cat.id}
            to={`/categories/${cat.slug}`}
            className="flex flex-col items-center gap-2 p-2 rounded-[var(--radius-md)] border border-[#E5E7EB] bg-white hover:bg-[#F0FDF4] hover:border-[#087F08] transition-all cursor-pointer min-h-[110px]"
          >
            <div
              className="w-12 h-12 rounded-[var(--radius-sm)] bg-[#EAF5E3] flex items-center justify-center overflow-hidden"
            >
              {getCategoryArt(cat) ? (
                <img src={getCategoryArt(cat)} alt={cat.name} className="w-full h-full object-contain" loading="lazy" />
              ) : cat.image_url || cat.image ? (
                <img src={cat.image_url || cat.image} alt={cat.name} className="w-full h-full object-cover" loading="lazy" />
              ) : (
                <span className="text-[#087F08] font-black text-xs">{cat.name.charAt(0)}</span>
              )}
            </div>
            <span className="text-xs font-bold text-[#17251C] text-center leading-tight line-clamp-2">
              {cat.name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
