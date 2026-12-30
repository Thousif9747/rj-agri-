import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useCart } from '../../context/CartContext'
import EmptyState from '../../components/ui/EmptyState'
import Spinner from '../../components/ui/Spinner'
import ProductImage from '../../components/product/ProductImage'
import { formatPrice } from '../../utils/formatters'
import { Trash2, Tag, ArrowRight, ShoppingCart } from 'lucide-react'

function QuantityControl({ item, onUpdate }) {
  const [value, setValue] = useState(item.quantity || 1)

  useEffect(() => setValue(item.quantity || 1), [item.quantity])

  const commit = (v) => {
    const n = parseInt(v, 10)
    if (isNaN(n) || n < 1) {
      onUpdate(0)
      return
    }
    if (n !== (item.quantity || 0)) onUpdate(n)
  }

  return (
    <div className="flex items-center rounded-[var(--radius-button)] border border-[#E5E7EB] bg-white overflow-hidden">
      <button
        onClick={() => { const next = Math.max(1, (Number(value) || 1) - 1); setValue(next); commit(next) }}
        className="w-9 h-9 flex items-center justify-center text-[#17251C] font-bold hover:bg-[#EAF5E3]"
        aria-label="Decrease quantity"
      >
        −
      </button>
      <input
        type="number"
        min="1"
        value={value}
        onChange={e => setValue(e.target.value)}
        onBlur={e => commit(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }}
        className="w-10 text-center text-sm font-bold border-x border-[#E5E7EB] py-1.5 outline-none"
        aria-label="Quantity"
      />
      <button
        onClick={() => { const next = (Number(value) || 1) + 1; setValue(next); commit(next) }}
        className="w-9 h-9 flex items-center justify-center text-[#087F08] font-bold hover:bg-[#EAF5E3]"
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  )
}

export default function Cart() {
  const { items, loading, updateQuantity, removeItem, totalAmount } = useCart()

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner /></div>

  const validItems = items.filter(Boolean)
  const discount = validItems.reduce((sum, item) => {
    const base = parseFloat(item.product_price || item.base_price || 0) * (item.quantity || 1)
    const line = parseFloat(item.line_total || base)
    return sum + Math.max(0, base - line)
  }, 0)

  if (validItems.length === 0) {
    return (
      <div className="w-full mx-auto px-4 py-20">
        <EmptyState emoji="🛒" title="Your cart is empty" description="Looks like you haven't added anything yet. Start shopping!">
          <Link to="/products"><button className="btn-green">Browse Products</button></Link>
        </EmptyState>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-4 pb-28 md:pb-10">
      <h1 className="text-xl font-extrabold text-[#17251C] mb-4 flex items-center gap-2">
        <ShoppingCart size={22} className="text-[#087F08]" /> Your Cart ({validItems.length})
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Items */}
        <div className="lg:col-span-2 space-y-3">
          {validItems.map(item => (
            <div key={item.id || item.product} className="flex gap-3 p-3 rounded-[var(--radius-md)] bg-white border border-[#E5E7EB] shadow-card">
              <div className="w-20 h-20 rounded-[var(--radius-sm)] bg-[#F8FAF7] overflow-hidden shrink-0">
                <ProductImage product={item} src={item.product_image} alt={item.product_name} className="h-full w-full" imageClassName="p-1.5" />
              </div>
              <div className="flex-1 min-w-0 flex flex-col">
                <Link to={`/products/${item.product_slug || ''}`} className="text-sm font-bold text-[#17251C] line-clamp-2 hover:text-[#087F08]">
                  {item.product_name}
                </Link>
                {item.variant_name && <p className="text-xs text-[#647067] mt-0.5">{item.variant_name}</p>}
                <div className="mt-auto pt-2 flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-sm font-extrabold text-[#17251C]">
                    {formatPrice(item.line_total || ((item.product_price || item.base_price) * item.quantity))}
                  </span>
                  <div className="flex items-center gap-2">
                    <QuantityControl item={item} onUpdate={(qty) => qty === 0 ? removeItem(item.id) : updateQuantity(item.id, qty)} />
                    <button onClick={() => removeItem(item.id)} className="p-2 text-[#647067] hover:text-[#DC2626] transition-colors" aria-label={`Remove ${item.product_name}`}>
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}

          <button className="flex items-center gap-2 px-4 py-3 w-full rounded-[var(--radius-md)] bg-white border border-[#E5E7EB] text-sm font-bold text-[#087F08] hover:border-[#087F08] transition-colors">
            <Tag size={17} /> Apply Coupon <ArrowRight size={15} className="ml-auto text-[#647067]" />
          </button>
        </div>

        {/* Price summary */}
        <div>
          <div className="rounded-[var(--radius-md)] bg-white border border-[#E5E7EB] p-5 shadow-card lg:sticky lg:top-4">
            <h2 className="text-base font-extrabold text-[#17251C] mb-4">Price Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-[#647067]">Subtotal</span><span className="font-bold">{formatPrice(totalAmount + discount)}</span></div>
              {discount > 0 && <div className="flex justify-between text-[#16A34A]"><span>Discount</span><span className="font-bold">−{formatPrice(discount)}</span></div>}
              <div className="flex justify-between text-[#16A34A]"><span>Delivery</span><span className="font-bold">FREE</span></div>
              <div className="border-t border-[#E5E7EB] pt-3 flex justify-between text-base font-extrabold text-[#17251C]">
                <span>Total</span><span>{formatPrice(totalAmount)}</span>
              </div>
            </div>
            <Link to="/checkout" className="block mt-5">
              <button className="btn-orange w-full">
                Proceed to Checkout <ArrowRight size={17} className="ml-2" />
              </button>
            </Link>
            <Link to="/products" className="block mt-3 text-center text-xs font-bold text-[#087F08] hover:underline">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile sticky CTA */}
      <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom,0px))] z-30 p-3 bg-white border-t border-[#E5E7EB] shadow-lg md:hidden">
        <Link to="/checkout">
          <button className="btn-orange w-full !min-h-12">Proceed to Checkout <ArrowRight size={17} className="ml-2" /></button>
        </Link>
      </div>
    </div>
  )
}
