import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Check, ChevronDown, ChevronLeft, ChevronRight, Headphones,
  LockKeyhole, Minus, Plus, ShoppingBag, Sun, Clock, Thermometer, ShieldCheck,
} from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { useToast } from '../../context/ToastContext'
import ProductImage, { resolveProductImages } from './ProductImage'
import ProductShare from './ProductShare'

const money = value => `₹${Number(value || 0).toLocaleString('en-IN')}`

export default function AgriProductDetail({ product }) {
  const navigate = useNavigate()
  const { addItem, setDirectCheckoutItem, clearDirectCheckout } = useCart()
  const { showToast } = useToast()
  const images = useMemo(() => resolveProductImages(product), [product])
  const variants = Array.isArray(product.variants) ? product.variants : []
  const [activeImage, setActiveImage] = useState(0)
  const [variant, setVariant] = useState(variants[0] || null)
  const [galleryPaused, setGalleryPaused] = useState(false)
  const [pageVisible, setPageVisible] = useState(() => document.visibilityState !== 'hidden')
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const [autoplayReset, setAutoplayReset] = useState(0)
  useEffect(() => { setActiveImage(0); setVariant(variants[0] || null) }, [product.id])
  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateMotionPreference = () => setPrefersReducedMotion(motionQuery.matches)
    const updateVisibility = () => setPageVisible(document.visibilityState !== 'hidden')
    updateMotionPreference()
    document.addEventListener('visibilitychange', updateVisibility)
    motionQuery.addEventListener?.('change', updateMotionPreference)
    return () => {
      document.removeEventListener('visibilitychange', updateVisibility)
      motionQuery.removeEventListener?.('change', updateMotionPreference)
    }
  }, [])
  useEffect(() => {
    if (images.length <= 1 || galleryPaused || !pageVisible || prefersReducedMotion) return undefined
    const autoplayTimer = window.setInterval(() => {
      setActiveImage(current => (current + 1) % images.length)
    }, 4500)
    return () => window.clearInterval(autoplayTimer)
  }, [activeImage, autoplayReset, galleryPaused, images.length, pageVisible, prefersReducedMotion, product.id])

  const name = product.name || product.title || 'Product'
  const brand = product.brand || product.manufacturer
  const category = product.category_name || product.category
  const offerPrice = product.offer_info?.discounted_price ?? variant?.price
  const price = Number(offerPrice ?? product.base_price ?? product.price ?? 0)
  const mrp = Number(variant?.mrp ?? product.mrp ?? product.original_price ?? product.base_price ?? price)
  const stock = variant?.stock ?? product.stock
  const available = product.is_available !== false && (stock == null || Number(stock) > 0)
  const rating = Number(product.average_rating ?? product.rating ?? 0)
  const reviews = Number(product.review_count ?? product.reviews ?? 0)
  const saving = mrp > price ? mrp - price : 0
  const savingPercent = saving > 0 && mrp > 0 ? Math.round((saving / mrp) * 100) : 0

  const add = () => {
    clearDirectCheckout()
    addItem(product, 1, variant)
    showToast({ title: 'Added to cart', message: `${name} was added to your cart.`, type: 'success' })
  }
  const buy = () => {
    clearDirectCheckout()
    setDirectCheckoutItem({
      id: `${product.id}-${variant?.id || 'default'}-buy-now`, product: product.id,
      variant: variant?.id || null, variant_name: variant?.name || '', product_name: name,
      product_slug: product.slug, product_price: price, product_image: images[activeImage] || '',
      quantity: 1, line_total: price,
    })
    navigate('/checkout')
  }

  const details = [
    ['Brand', brand], ['Category', category], ['Pack size', product.unit_label],
    ['Form', product.form], ['Manufacturer', product.manufacturer], ['Country of origin', product.country_of_origin],
  ].filter(([, value]) => value)

  const changeImage = direction => {
    if (images.length <= 1) return
    setActiveImage(current => (current + direction + images.length) % images.length)
    setAutoplayReset(current => current + 1)
  }
  const selectImage = index => {
    setActiveImage(index)
    setAutoplayReset(current => current + 1)
  }

  return (
    <main className="min-h-screen bg-[#FAF8F2] pb-32 font-sans text-[#17251C] sm:pb-12">
      <div className="mx-auto max-w-7xl px-3 py-3 sm:px-6 sm:py-5 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-3 flex min-h-11 items-center gap-2 overflow-hidden text-[11px] font-bold uppercase tracking-wider text-slate-500 sm:mb-5">
          <Link to="/products" className="flex shrink-0 items-center gap-2 py-3 transition-colors hover:text-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400">
            <ArrowLeft size={15} aria-hidden="true" /> All products
          </Link>
          <span className="text-slate-300" aria-hidden="true">/</span>
          {category && <><span className="shrink-0">{category}</span><span className="text-slate-300" aria-hidden="true">/</span></>}
          <span className="truncate text-green-800" aria-current="page">{name}</span>
        </nav>

        <div className="grid overflow-hidden border border-slate-200 bg-white shadow-sm lg:grid-cols-[minmax(0,1.02fr)_minmax(390px,.98fr)]">
          <section
            aria-label="Product gallery"
            className="min-w-0 border-b border-slate-200 bg-slate-50 p-3 sm:p-6 lg:border-b-0 lg:border-r"
            onMouseEnter={() => setGalleryPaused(true)}
            onMouseLeave={() => setGalleryPaused(false)}
            onFocusCapture={() => setGalleryPaused(true)}
            onBlurCapture={event => {
              if (!event.currentTarget.contains(event.relatedTarget)) setGalleryPaused(false)
            }}
          >
            <div className="relative aspect-square min-h-[286px] w-full overflow-hidden border border-slate-200 bg-white">
              <ProductImage
                src={images[activeImage]}
                alt={`${name}, view ${activeImage + 1} of ${Math.max(images.length, 1)}`}
                eager
                className="absolute inset-0 bg-white"
                imageClassName="p-4 sm:p-8"
                position={product.object_position}
              />
              {images.length > 1 && <>
                <button aria-label="Previous image" onClick={() => changeImage(-1)} className="absolute left-2 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center border border-slate-200 bg-white text-green-800 shadow-sm transition-colors hover:bg-green-700 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400 sm:left-4">
                  <ChevronLeft size={20} aria-hidden="true" />
                </button>
                <button aria-label="Next image" onClick={() => changeImage(1)} className="absolute right-2 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center border border-slate-200 bg-white text-green-800 shadow-sm transition-colors hover:bg-green-700 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400 sm:right-4">
                  <ChevronRight size={20} aria-hidden="true" />
                </button>
              </>}
            </div>
            {images.length > 1 && <div className="mt-3 flex gap-2 overflow-x-auto pb-2 sm:mt-4 sm:gap-3">
              {images.map((src, index) => (
                <button
                  key={`${src}-${index}`}
                  aria-label={`Show image ${index + 1}`}
                  aria-current={activeImage === index ? 'true' : undefined}
                  onClick={() => selectImage(index)}
                  className={`relative h-[68px] w-[68px] shrink-0 border bg-white transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400 sm:h-20 sm:w-20 ${activeImage === index ? 'border-green-700 ring-2 ring-green-700' : 'border-slate-200 hover:border-green-600'}`}
                >
                  <ProductImage src={src} alt="" className="h-full w-full bg-transparent" imageClassName="p-1.5" />
                </button>
              ))}
            </div>}
          </section>

          <article className="self-start p-4 sm:p-7 lg:p-8">
            <header className="border-b border-slate-200 pb-5">
              {(brand || category) && <p className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[.2em] text-green-700">
                <span className="h-px w-7 bg-yellow-400" aria-hidden="true" /> {brand || category}
              </p>}
              <h1 className="mt-2 max-w-2xl text-2xl font-black leading-tight tracking-tight text-slate-900 sm:text-3xl xl:text-4xl">{name}</h1>
              <ProductShare
                name={name}
                price={price}
                variantName={variant?.name || variant?.label || variant?.sku}
                slug={product.slug}
                showToast={showToast}
              />
              {(rating > 0 || reviews > 0) && <p className="mt-4 flex items-center gap-2 text-sm text-slate-500">
                {rating > 0 && <span className="font-bold text-green-800"><span className="text-yellow-500">★</span> {rating}</span>}
                {reviews > 0 && <span>{reviews} verified reviews</span>}
              </p>}
            </header>

            <section aria-label="Price and availability" className="py-5 sm:py-6">
              <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
                <strong className="text-3xl font-black leading-none tracking-tight text-slate-900 tabular-nums sm:text-4xl">{money(price)}</strong>
                {mrp > price && <span className="mb-1 text-base text-slate-500 line-through tabular-nums">{money(mrp)}</span>}
                {savingPercent > 0 && <span className="mb-0.5 bg-red-600 px-2 py-1 text-[11px] font-black uppercase text-white">{savingPercent}% off</span>}
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-slate-500">Inclusive of all applicable taxes</p>
                <p className={`flex items-center gap-2 text-sm font-bold ${available ? 'text-green-700' : 'text-red-700'}`}>
                  <span className={`h-2 w-2 ${available ? 'bg-green-600' : 'bg-red-600'}`} aria-hidden="true" />
                  {available ? (stock != null ? `${stock} in stock` : 'In stock') : 'Currently unavailable'}
                </p>
              </div>
              {saving > 0 && <p className="mt-3 text-sm font-semibold text-green-700">You save {money(saving)} on this pack</p>}
            </section>

            {variants.length > 0 && <fieldset className="min-w-0 border-t border-slate-200 py-5">
              <legend className="sr-only">Choose pack</legend>
              <div className="mb-3 flex min-w-0 items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-[.14em] text-slate-800">Choose pack</p>
                  <p className="mt-1 text-xs text-slate-500">Compare sizes and select one</p>
                </div>
                {variant?.name && <span className="max-w-[45%] truncate text-right text-xs font-bold text-green-700">{variant.name}</span>}
              </div>
              <div className="grid min-w-0 grid-cols-2 gap-2.5 sm:grid-cols-3">
                {variants.map(v => {
                  const isSelected = variant?.id === v.id
                  const isUnavailable = v.is_available === false || (v.stock != null && Number(v.stock) <= 0)
                  const variantPrice = v.price != null && v.price !== '' ? Number(v.price) : null
                  const variantMrp = v.mrp != null && v.mrp !== '' ? Number(v.mrp) : null
                  const variantSaving = variantPrice != null && variantMrp > variantPrice ? variantMrp - variantPrice : 0
                  const variantName = v.name || v.label || v.sku

                  return <button
                    key={v.id}
                    type="button"
                    onClick={() => setVariant(v)}
                    disabled={isUnavailable}
                    aria-pressed={isSelected}
                    className={`group relative min-h-[88px] min-w-0 overflow-hidden border p-3 text-left transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400 disabled:cursor-not-allowed ${
                      isSelected
                        ? 'border-green-700 bg-green-50 shadow-[0_3px_0_#15803d]'
                        : isUnavailable
                          ? 'border-slate-200 bg-slate-100 text-slate-400 opacity-70'
                          : 'border-slate-300 bg-white hover:-translate-y-0.5 hover:border-green-600 hover:shadow-md'
                    }`}
                  >
                    <span className={`absolute inset-y-0 left-0 w-1 transition-colors ${isSelected ? 'bg-yellow-400' : 'bg-transparent group-hover:bg-green-100'}`} aria-hidden="true" />
                    <span className="flex min-w-0 items-start justify-between gap-2">
                      <span className={`min-w-0 break-words text-sm font-black leading-tight ${isSelected ? 'text-green-900' : isUnavailable ? 'text-slate-500' : 'text-slate-900'}`}>
                        {variantName}
                      </span>
                      {isSelected && <span className="flex h-5 w-5 shrink-0 items-center justify-center bg-green-700 text-yellow-300" aria-hidden="true"><Check size={14} strokeWidth={3} /></span>}
                    </span>
                    {variantPrice != null && <span className={`mt-2 block text-base font-black leading-none ${isSelected ? 'text-green-800' : isUnavailable ? 'text-slate-500' : 'text-slate-900'}`}>{money(variantPrice)}</span>}
                    <span className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] font-bold uppercase tracking-wide">
                      {variantMrp > variantPrice && <span className="text-slate-400 line-through">{money(variantMrp)}</span>}
                      {variantSaving > 0 && <span className="text-green-700">Save {money(variantSaving)}</span>}
                      {isUnavailable
                        ? <span className="text-red-700">Out of stock</span>
                        : v.stock != null && <span className="text-slate-500">{v.stock} left</span>}
                    </span>
                  </button>
                })}
              </div>
            </fieldset>}

            {/* Key Benefits */}
            <div className="grid grid-cols-4 gap-2 border-t border-[#E5E7EB] py-4">
              {[
                { icon: Sun, label: 'UV Protected' },
                { icon: Clock, label: 'Long Life' },
                { icon: Thermometer, label: 'Heat Control' },
                { icon: ShieldCheck, label: 'Crop Safe' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex flex-col items-center gap-1 text-center p-2 rounded-[var(--radius-sm)] bg-[#F0FDF4]">
                  <Icon size={18} className="text-[#087F08]" />
                  <span className="text-[10px] font-bold text-[#17251C] leading-tight">{label}</span>
                </div>
              ))}
            </div>

            <div className="grid gap-3 border-t border-[#E5E7EB] pt-5 sm:grid-cols-2">
              <button disabled={!available} onClick={add} className="btn-green">
                <ShoppingBag size={18} aria-hidden="true" className="mr-2" /> Add to Cart
              </button>
              <button disabled={!available} onClick={buy} className="btn-orange">
                Buy Now <ChevronRight size={19} aria-hidden="true" className="ml-1" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 border border-slate-200 bg-slate-50 py-4 text-xs font-bold text-slate-600">
              <span className="flex items-center gap-2 border-r border-slate-200 pr-3"><LockKeyhole size={17} className="text-green-700" aria-hidden="true" /> Secure checkout</span>
              <span className="flex items-center gap-2 pl-4"><Headphones size={17} className="text-green-700" aria-hidden="true" /> Support available</span>
            </div>
          </article>
        </div>

        {(product.description || product.composition || details.length > 0 || product.usage) && <section className="mt-5 border border-slate-200 bg-white p-5 shadow-sm sm:mt-8 sm:p-7">
          {product.description && <div className="grid gap-5 border-b border-slate-200 pb-8 md:grid-cols-[.42fr_1fr] md:gap-12 sm:pb-12">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[.2em] text-green-700">The product</p>
              <h2 className="mt-2 text-xl font-black uppercase tracking-tight text-slate-900 sm:text-2xl">Product description</h2>
            </div>
            <div className="max-w-3xl whitespace-pre-line text-[15px] leading-7 text-slate-600 sm:text-base sm:leading-8">{product.description}</div>
          </div>}

          {details.length > 0 && <div className="grid gap-6 border-b border-slate-200 py-8 md:grid-cols-[.42fr_1fr] md:gap-12 sm:py-12">
            <h2 className="text-xl font-black uppercase tracking-tight text-slate-900">Product facts</h2>
            <dl className="grid border-t border-slate-200 sm:grid-cols-2">
              {details.map(([label, value]) => <div key={label} className="grid grid-cols-[7.5rem_1fr] border-b border-slate-200 py-4 text-sm sm:block sm:pr-5">
                <dt className="text-[10px] font-extrabold uppercase tracking-[.14em] text-slate-500">{label}</dt>
                <dd className="font-semibold text-slate-800 sm:mt-1.5">{value}</dd>
              </div>)}
            </dl>
          </div>}

          {(product.composition || product.usage) && <div className="grid gap-6 py-8 md:grid-cols-[.42fr_1fr] md:gap-12 sm:py-12">
            <h2 className="text-xl font-black uppercase tracking-tight text-slate-900">Details &amp; use</h2>
            <div className="border-t border-slate-200">
              {product.composition && <details className="group border-b border-slate-200">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between py-3 font-bold text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400">Composition <Plus size={18} className="group-open:hidden" aria-hidden="true" /><Minus size={18} className="hidden group-open:block" aria-hidden="true" /></summary>
                <p className="pb-5 leading-7 text-slate-600">{product.composition}</p>
              </details>}
              {product.usage && <details className="group border-b border-slate-200">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between py-3 font-bold text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400">How to use <ChevronDown size={18} className="transition-transform group-open:rotate-180" aria-hidden="true" /></summary>
                <p className="pb-5 leading-7 text-slate-600">{product.usage}</p>
              </details>}
            </div>
          </div>}
        </section>}
      </div>

      <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom,0px))] z-30 grid grid-cols-[48px_1fr_1fr] gap-2 border-t border-[#E5E7EB] bg-white p-2 shadow-[0_-8px_24px_rgba(0,0,0,.08)] md:hidden">
        <Link to="/cart" className="min-h-12 flex items-center justify-center rounded-[var(--radius-button)] bg-[#EAF5E3] text-[#087F08]" aria-label="Cart">
          <ShoppingBag size={20} />
        </Link>
        <button disabled={!available} onClick={add} className="btn-green !min-h-12 !text-xs disabled:opacity-50">Add to Cart</button>
        <button disabled={!available} onClick={buy} className="btn-orange !min-h-12 !text-xs disabled:opacity-50">Buy Now</button>
      </div>
    </main>
  )
}
