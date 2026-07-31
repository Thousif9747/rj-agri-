import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import { useLanguage } from '../../context/LanguageContext'
import ProductImage from '../product/ProductImage'
import { get, extractList } from '../../api/client'
import { formatPrice } from '../../utils/formatters'

export default function CartDrawer({ isOpen, onClose }) {
  const { items, totalItems, totalAmount, updateQuantity, removeItem, addItem } = useCart()
  const { t } = useLanguage()
  const cartItems = items
  const [recommendations, setRecommendations] = useState([])
  const [addingRecommendation, setAddingRecommendation] = useState('')

  // Constants
  const FREE_DELIVERY_THRESHOLD = 499
  const ONLINE_SAVINGS_PERCENT = 5
  
  const isFreeDelivery = totalAmount >= FREE_DELIVERY_THRESHOLD
  const onlineSavings = (totalAmount * ONLINE_SAVINGS_PERCENT) / 100

  useEffect(() => {
    let cancelled = false
    const source = cartItems[0]
    if (!isOpen || !source?.product_slug) {
      setRecommendations([])
      return () => { cancelled = true }
    }

    async function loadRecommendations() {
      const detail = await get(`/catalog/products/${encodeURIComponent(source.product_slug)}/`)
      const category = detail.ok && (detail.data?.category_slug || detail.data?.category)
      if (!category || cancelled) {
        setRecommendations([])
        return
      }
      const response = await get('/catalog/products/', { category, all: '1' })
      if (!response.ok || cancelled) return
      const cartProductIds = new Set(cartItems.map(item => String(item.product)))
      const cartProductSlugs = new Set(cartItems.map(item => item.product_slug).filter(Boolean))
      setRecommendations(
        extractList(response.data)
          .filter(product => (
            !cartProductIds.has(String(product.id))
            && !cartProductSlugs.has(product.slug)
            && product.is_active !== false
            && product.is_available !== false
            && (Number(product.stock || 0) > 0 || Number(product.cheapest_variant?.stock || 0) > 0)
          ))
          .slice(0, 6),
      )
    }

    loadRecommendations()
    return () => { cancelled = true }
  }, [isOpen, cartItems])

  async function addRecommendation(product) {
    setAddingRecommendation(product.id)
    await addItem(product, 1, product.cheapest_variant || null)
    setAddingRecommendation('')
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 z-[100] backdrop-blur-sm"
          />

          {/* Drawer */}
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            role="dialog"
            aria-modal="true"
            aria-label={t('cart.title')}
            className="fixed right-0 top-0 h-[100dvh] w-full max-w-md bg-white z-[110] shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="px-4 sm:px-6 py-3 sm:py-5 border-b border-slate-100 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <span className="text-xl">🛒</span>
                <h2 className="text-lg font-black text-slate-800">{t('cart.title')} ({totalItems} {t('cart.items')})</h2>
              </div>
              <button onClick={onClose} aria-label="Close cart" className="grid min-h-11 min-w-11 place-items-center hover:bg-slate-100 rounded-full transition-colors">
                <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center p-10 text-center">
                  <span className="text-6xl mb-6 opacity-20">🛒</span>
                  <h3 className="text-xl font-black text-slate-800 mb-2">{t('cart.empty')}</h3>
                  <p className="text-slate-400 text-sm font-medium mb-8">{t('cart.emptyHint')}</p>
                  <button onClick={onClose} className="bg-green-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-green-700 transition-all">{t('cart.startShopping')}</button>
                </div>
              ) : (
                <div className="p-4 sm:p-6 space-y-6">
                  {/* Line Items */}
                  <div className="space-y-4">
                    {cartItems.map((item) => {
                      const originalUnitPrice = Number(item.product_price || item.variant_price || item.base_price || 0)
                      const quantity = Math.max(1, Number(item.quantity || 1))
                      const sellingUnitPrice = Number(item.line_total ?? (originalUnitPrice * quantity)) / quantity
                      const hasDiscount = originalUnitPrice > sellingUnitPrice
                      return (
                      <div key={item.id} className="flex gap-4 group">
                        <ProductImage product={item} src={item.product_image || item.image} alt={item.product_name || item.name} className="w-20 h-20 shrink-0 border border-slate-200" imageClassName="p-2" />
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start mb-1">
                            <h4 className="text-sm font-black text-slate-800 line-clamp-1 group-hover:text-green-600 transition-colors">
                              {item.product_name || item.name}
                            </h4>
                            <button 
                              onClick={() => removeItem(item.id)}
                              className="text-slate-300 hover:text-red-500 transition-colors ml-2"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                          </div>
                          <p className="text-[10px] text-slate-400 font-bold uppercase mb-2">{item.variant_name || item.brand}</p>
                          <div className="flex justify-between items-center">
                            <div className="flex items-center gap-3">
                              <span className="text-sm font-black text-slate-800">{formatPrice(sellingUnitPrice)}</span>
                              {hasDiscount && (
                                <span className="text-xs text-slate-400 line-through">{formatPrice(originalUnitPrice)}</span>
                              )}
                            </div>
                            <div className="flex items-center bg-slate-50 border border-slate-100 rounded-lg overflow-hidden">
                              <button 
                                onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                                className="px-2 py-1 hover:bg-white text-slate-400 hover:text-green-600 font-bold"
                              >
                                −
                              </button>
                              <span className="px-3 py-1 text-xs font-black text-slate-800 border-x border-slate-100 min-w-[30px] text-center">
                                {item.quantity}
                              </span>
                              <button 
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="px-2 py-1 hover:bg-white text-slate-400 hover:text-green-600 font-bold"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )})}
                  </div>

                  {/* Recommendations from the same category as the first cart item */}
                  {recommendations.length > 0 && <div className="pt-6 border-t border-slate-100">
                    <h5 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-4">{t('cart.recommended')}</h5>
                    <div className="flex gap-4 overflow-x-auto pb-4 -mx-2 px-2 custom-scrollbar-hide">
                      {recommendations.map(rec => {
                        const sellingPrice = Number(rec.cheapest_variant?.price || rec.offer_info?.discounted_price || rec.base_price || 0)
                        const mrp = Number(rec.cheapest_variant?.mrp || rec.mrp || 0)
                        const discountPercent = mrp > sellingPrice ? Math.round(((mrp - sellingPrice) / mrp) * 100) : 0
                        return (
                        <div key={rec.id} className="w-36 shrink-0 bg-white border border-slate-100 rounded-xl p-2 group hover:shadow-lg transition-all">
                          <div className="aspect-square bg-slate-50 rounded-lg mb-2 relative overflow-hidden">
                            <ProductImage product={rec} alt={rec.name} className="h-full w-full border-0" imageClassName="p-2 group-hover:scale-105 transition-transform" />
                            {discountPercent > 0 && <div className="absolute top-1 left-1 bg-red-600 text-white text-[8px] px-1 rounded font-black">SAVE {discountPercent}%</div>}
                          </div>
                          <h6 className="text-[10px] font-bold text-slate-800 line-clamp-1 mb-1">{rec.name}</h6>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[11px] font-black text-slate-800">{formatPrice(sellingPrice)}</span>
                            <button
                              type="button"
                              aria-label={`Add ${rec.name} to cart`}
                              disabled={addingRecommendation === rec.id}
                              onClick={() => addRecommendation(rec)}
                              className="bg-green-600 text-white p-1 rounded-md hover:bg-green-700 disabled:cursor-wait disabled:opacity-60 transition-colors"
                            >
                              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
                            </button>
                          </div>
                        </div>
                      )})}
                    </div>
                  </div>}
                </div>
              )}
            </div>

            {/* Footer */}
            {cartItems.length > 0 && (
              <div className="p-4 sm:p-6 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] border-t border-slate-100 bg-slate-50/50 space-y-3 max-h-[48dvh] overflow-y-auto">
                {/* Status Strips */}
                <div className="space-y-2">
                  <div className="bg-green-100 text-green-700 px-4 py-2 rounded-lg text-xs font-black flex items-center justify-between animate-pulse">
                    <span>⚡ {t('cart.onlineSaving')}</span>
                    <span className="font-bold">-₹{onlineSavings.toFixed(0)}</span>
                  </div>
                  {isFreeDelivery ? (
                    <div className="bg-purple-100 text-purple-700 px-4 py-2 rounded-lg text-xs font-black flex items-center gap-2">
                      <span>🚚 {t('cart.freeDelivery')}</span>
                    </div>
                  ) : (
                    <div className="bg-slate-200 text-slate-600 px-4 py-2 rounded-lg text-xs font-bold flex items-center justify-between">
                      <span>₹{Math.max(0, FREE_DELIVERY_THRESHOLD - totalAmount).toFixed(0)} {t('cart.addMore')}</span>
                      <div className="w-16 h-1 bg-slate-300 rounded-full overflow-hidden">
                        <div className="h-full bg-green-500" style={{ width: `${Math.min(100, (totalAmount / FREE_DELIVERY_THRESHOLD) * 100)}%` }} />
                      </div>
                    </div>
                  )}
                </div>

                {/* Totals & Proceed */}
                <div className="flex items-center justify-between gap-3 pt-2">
                  <div className="leading-tight">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{t('cart.netPrice')}</p>
                    <p className="text-2xl font-black text-slate-800">₹{totalAmount.toFixed(2)}</p>
                  </div>
                  <Link 
                    to="/checkout" 
                    onClick={onClose}
                    className="bg-green-600 hover:bg-green-700 text-white px-5 sm:px-10 py-3 sm:py-4 rounded-xl font-black text-base sm:text-lg transition-all shadow-lg shadow-green-500/20 active:scale-[0.98]"
                  >
                    {t('cart.proceed')}
                  </Link>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
