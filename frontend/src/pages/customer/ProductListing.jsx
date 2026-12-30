import { useEffect, useMemo, useState, useRef } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { get, extractList } from '../../api/client'
import ProductCard from '../../components/ProductCard'
import ProductFilterSheet from '../../components/ProductFilterSheet'
import Spinner from '../../components/ui/Spinner'
import { useLanguage } from '../../context/LanguageContext'
import { SlidersHorizontal, ChevronDown, ShoppingCart, ArrowLeft } from 'lucide-react'

// Independent Filter Accordion Component
function FilterSection({ title, children, defaultOpen = true }) {
  const [isOpen, setIsOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-slate-100 last:border-0">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full py-4 flex justify-between items-center group"
      >
        <span className="text-sm font-black text-slate-800 uppercase tracking-wider">{title}</span>
        <span className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
          <svg className="w-5 h-5 text-slate-400 group-hover:text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
          </svg>
        </span>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden pb-4"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function ProductListing() {
  const { t } = useLanguage()
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [filterSheetOpen, setFilterSheetOpen] = useState(false)
  const observer = useRef()

  const activeCategory = searchParams.get('category') || ''
  const search = searchParams.get('search') || searchParams.get('q') || ''
  const sort = searchParams.get('sort') || 'best_selling'
  const minPrice = searchParams.get('min_price') || '0'
  const maxPrice = searchParams.get('max_price') || '20000'
  const minRating = searchParams.get('min_rating') || ''

  // Intersection Observer for Infinite Scroll
  const lastProductElementRef = (node) => {
    if (loading) return
    if (observer.current) observer.current.disconnect()
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        setPage(prev => prev + 1)
      }
    })
    if (node) observer.current.observe(node)
  }

  useEffect(() => {
    get('/catalog/categories/', { all: 1 })
      .then(res => { if (res.ok) setCategories(extractList(res.data)) })
      .catch(err => console.error('Failed to fetch categories:', err))
  }, [])

  useEffect(() => {
    setProducts([])
    setPage(1)
    setHasMore(true)
  }, [activeCategory, search, sort, minPrice, maxPrice, minRating])

  useEffect(() => {
    setLoading(true)
    const params = {
      page,
      category: activeCategory,
      search,
      min_price: minPrice,
      max_price: maxPrice,
      min_rating: minRating,
      ordering: sort === 'price_low' ? 'base_price' : sort === 'price_high' ? '-base_price' : sort === 'rating' ? '-average_rating' : '-created_at',
    }
    get('/catalog/products/', params).then(res => {
      if (res.ok) {
        const list = extractList(res.data)
        if (page === 1) {
          setProducts(list)
        } else {
          setProducts(prev => [...prev, ...list])
        }
        setHasMore(list.length > 0)
      } else {
        if (page === 1) setProducts([])
        setHasMore(false)
      }
      setLoading(false)
    }).catch(err => {
      console.error('Fetch error:', err)
      if (page === 1) setProducts([])
      setHasMore(false)
      setLoading(false)
    })
  }, [page, activeCategory, search, sort, minPrice, maxPrice, minRating])

  const updateSort = (val) => {
    const next = new URLSearchParams(searchParams)
    next.set('sort', val)
    setSearchParams(next)
  }

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (value === '' || value == null) next.delete(key)
    else next.set(key, value)
    setSearchParams(next)
  }

  return (
    <div className="min-h-screen bg-[#f8faf8]">
      <div className="max-w-7xl mx-auto px-4 md:px-10 py-8 flex gap-8">
        
        {/* Sidebar Filters */}
        <aside className="hidden lg:block w-72 shrink-0 space-y-2 sticky top-[210px] h-fit">
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
            <h3 className="text-lg font-black text-slate-900 mb-2">{t('products.filters')}</h3>
            
            <FilterSection title={t('products.categories')}>
              <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
                {categories.map(cat => (
                  <button 
                    key={cat.slug}
                    onClick={() => {
                      const next = new URLSearchParams(searchParams)
                      next.set('category', cat.slug)
                      setSearchParams(next)
                    }}
                    className={`block text-xs font-bold transition-colors ${activeCategory === cat.slug ? 'text-green-600' : 'text-slate-500 hover:text-green-600'}`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </FilterSection>

            <FilterSection title={t('products.price')}>
              <div className="space-y-4">
                <input
                  type="range"
                  min="0"
                  max="20000"
                  step="100"
                  value={maxPrice}
                  onChange={event => updateFilter('max_price', event.target.value)}
                  className="w-full accent-green-600"
                  aria-label="Maximum price"
                />
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-slate-50 border border-slate-100 rounded-lg p-2">
                    <label htmlFor="min-price" className="text-[9px] font-black text-slate-400 block uppercase">{t('common.min')}</label>
                    <div className="flex items-center text-xs font-bold text-slate-800">
                      <span>₹</span>
                      <input id="min-price" type="number" min="0" max={maxPrice} step="100" value={minPrice} onChange={event => updateFilter('min_price', event.target.value)} className="w-full bg-transparent outline-none" />
                    </div>
                  </div>
                  <div className="flex-1 bg-slate-50 border border-slate-100 rounded-lg p-2">
                    <label htmlFor="max-price" className="text-[9px] font-black text-slate-400 block uppercase">{t('common.max')}</label>
                    <div className="flex items-center text-xs font-bold text-slate-800">
                      <span>₹</span>
                      <input id="max-price" type="number" min={minPrice} max="20000" step="100" value={maxPrice} onChange={event => updateFilter('max_price', event.target.value)} className="w-full bg-transparent outline-none" />
                    </div>
                  </div>
                </div>
              </div>
            </FilterSection>

            <FilterSection title={t('products.rating')} defaultOpen={false}>
              {[5,4,3,2,1].map(star => (
                <label key={star} className="flex items-center gap-2 mb-2 cursor-pointer">
                  <input
                    type="radio"
                    name="minimum-rating"
                    checked={minRating === String(star)}
                    onChange={() => updateFilter('min_rating', String(star))}
                    className="w-4 h-4 border-slate-200 text-green-600"
                  />
                  <div className="flex text-yellow-400 text-xs">
                    {[...Array(star)].map((_, i) => <span key={i}>★</span>)}
                    <span className="ml-1 text-slate-500">{t('common.andUp')}</span>
                  </div>
                </label>
              ))}
              {minRating && (
                <button type="button" onClick={() => updateFilter('min_rating', '')} className="mt-1 text-xs font-bold text-green-700 hover:underline">
                  {t('products.clearRating')}
                </button>
              )}
            </FilterSection>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {/* Mobile header */}
          <div className="flex md:hidden items-center gap-2 mb-3">
            <Link to="/" className="p-2 rounded-full hover:bg-[#EAF5E3]" aria-label="Back">
              <ArrowLeft width={22} height={22} />
            </Link>
            <h1 className="text-lg font-extrabold text-[#17251C] flex-1 text-center capitalize">
              {activeCategory.replace(/-/g, ' ') || (search ? 'Search Results' : 'Product Listing')}
            </h1>
            <Link to="/cart" className="p-2 relative" aria-label="Cart">
              <ShoppingCart width={20} height={20} />
            </Link>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
            <div className="hidden md:block">
              <h1 className="text-xl md:text-2xl font-black text-[#17251C] capitalize">
                {activeCategory.replace(/-/g, ' ') || t('products.all')}
                <span className="text-sm font-bold text-[#647067] ml-2">({products.length})</span>
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFilterSheetOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E5E7EB] bg-white text-xs font-bold text-[#17251C] shadow-sm"
              >
                <SlidersHorizontal width={15} className="text-[#087F08]" /> Filters
              </button>
              <div className="relative">
                <select
                  value={sort}
                  onChange={(e) => updateSort(e.target.value)}
                  className="appearance-none bg-white border border-[#E5E7EB] rounded-full pl-3.5 pr-8 py-2 text-xs font-bold text-[#17251C] outline-none focus:border-[#087F08] shadow-sm cursor-pointer"
                >
                  <option value="best_selling">Sort: Popular</option>
                  <option value="price_low">Price: Low to High</option>
                  <option value="price_high">Price: High to Low</option>
                  <option value="newest">Newest</option>
                  <option value="rating">Top Rated</option>
                </select>
                <ChevronDown width={14} height={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#647067] pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Category chips */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-3 no-scrollbar">
            <button
              onClick={() => updateFilter('category', '')}
              className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold ${!activeCategory ? 'bg-[#087F08] text-white' : 'bg-white text-[#17251C] border border-[#E5E7EB]'}`}
            >
              All
            </button>
            {categories.filter(c => c.is_active !== false).slice(0, 12).map(cat => (
              <button
                key={cat.id}
                onClick={() => updateFilter('category', cat.slug)}
                className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold ${activeCategory === cat.slug ? 'bg-[#087F08] text-white' : 'bg-white text-[#17251C] border border-[#E5E7EB]'}`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
            {products.map((product, index) => (
                <div key={product.id || index} ref={index === products.length - 1 ? lastProductElementRef : null}>
                  <ProductCard product={product} />
                </div>
            ))}
          </div>

          {loading && (
            <div className="py-12 flex justify-center">
              <Spinner />
            </div>
          )}

          {!hasMore && products.length > 0 && (
            <div className="py-12 text-center">
              <p className="text-sm font-bold text-slate-400">{t('products.end')} 🌱</p>
            </div>
          )}
        </div>
      </div>
      <ProductFilterSheet
        open={filterSheetOpen}
        onClose={() => setFilterSheetOpen(false)}
        categories={categories}
        selectedCategory={activeCategory}
        onApply={({ category, min_price, max_price }) => {
          const next = new URLSearchParams(searchParams)
          if (category) next.set('category', category)
          else next.delete('category')
          if (min_price > 0) next.set('min_price', String(min_price))
          else next.delete('min_price')
          if (max_price < 20000) next.set('max_price', String(max_price))
          else next.delete('max_price')
          setSearchParams(next)
        }}
      />
    </div>
  )
}
