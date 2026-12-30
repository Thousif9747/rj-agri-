import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { get, extractList } from '../../api/client'
import { Search, ChevronRight, ArrowLeft } from 'lucide-react'
import { isHiddenStorefrontCategory } from '../../utils/catalogPresentation'
import { getCategoryArt } from '../../utils/categoryArt'

const SUBTITLES = {
  'shade-net': 'All types & sizes',
  'drip-irrigation': 'Pipes, Laterals & Fittings',
  'mulching': 'For better crop yield',
  'equipment': 'Battery, Manual & Power',
  'pvc-pipes-fittings': 'Elbows, Tees, Valves & more',
  'weed-mat': 'Weed control solutions',
  'bamboo-sticks': 'Crop support & trellising',
  threads: 'Crop support threads',
  twines: 'Strong & durable twines',
}

export default function Categories() {
  const [categories, setCategories] = useState([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    get('/catalog/categories/', { all: 1 })
      .then(res => { if (res.ok) setCategories(extractList(res.data)) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return categories
      .filter(c => c.is_active !== false && !isHiddenStorefrontCategory(c))
      .filter(c => !q || c.name.toLowerCase().includes(q))
  }, [categories, query])

  return (
    <div className="max-w-3xl mx-auto px-4 py-4 pb-24 md:pb-10">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <Link to="/" className="p-2 rounded-full hover:bg-[#EAF5E3] text-[#17251C]" aria-label="Back">
          <ArrowLeft width={22} height={22} />
        </Link>
        <h1 className="text-xl font-extrabold text-[#17251C] flex-1 text-center">Categories</h1>
        <div className="w-9" />
      </div>

      {/* Search */}
      <div className="flex items-center bg-white border border-[#E5E7EB] rounded-full pl-4 pr-1.5 h-11 mb-4 shadow-sm focus-within:border-[#087F08]">
        <Search width={17} height={17} className="text-[#647067] mr-2.5" />
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search categories..."
          className="flex-1 bg-transparent outline-none text-sm text-[#17251C] min-w-0"
        />
      </div>

      {loading ? (
        <div className="space-y-3">{[0, 1, 2, 3].map(i => <div key={i} className="skeleton !h-20 rounded-[var(--radius-md)]" />)}</div>
      ) : visible.length === 0 ? (
        <div className="text-center py-12 text-sm text-[#647067]">No categories found.</div>
      ) : (
        <div className="space-y-2.5">
          {visible.map(cat => (
            <Link
              key={cat.id}
              to={`/products?category=${encodeURIComponent(cat.slug)}`}
              className="flex items-center gap-3 p-2.5 rounded-[var(--radius-md)] bg-white border border-[#E5E7EB] hover:border-[#087F08] shadow-card transition-all"
            >
              <div className="w-16 h-16 rounded-[var(--radius-sm)] bg-[#EAF5E3] overflow-hidden shrink-0 flex items-center justify-center">
                {getCategoryArt(cat) ? (
                  <img src={getCategoryArt(cat)} alt={cat.name} className="w-full h-full object-contain" loading="lazy" />
                ) : cat.image_url || cat.image ? (
                  <img src={cat.image_url || cat.image} alt={cat.name} className="w-full h-full object-cover" loading="lazy" />
                ) : (
                  <span className="text-[#087F08] font-black text-lg">{cat.name.charAt(0)}</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-extrabold text-[#17251C] truncate">{cat.name}</h2>
                <p className="text-xs text-[#647067] mt-0.5">{SUBTITLES[cat.slug] || 'Explore products'}</p>
              </div>
              <ChevronRight width={18} height={18} className="text-[#647067] shrink-0" />
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
