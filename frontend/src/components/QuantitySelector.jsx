import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'

export default function QuantitySelector({ stock = 0, value = 1, onChange }) {
  const [qty, setQty] = useState(value)

  const decrement = () => {
    if (qty > 1) {
      const next = qty - 1
      setQty(next)
      onChange?.(next)
    }
  }

  const increment = () => {
    if (qty < stock) {
      const next = qty + 1
      setQty(next)
      onChange?.(next)
    }
  }

  const isOutOfStock = stock <= 0

  return (
    <div className="flex items-center gap-2 rounded-[var(--radius-button)] border border-[#E5E7EB] bg-white p-1">
      <button
        onClick={decrement}
        disabled={qty <= 1 || isOutOfStock}
        className="w-10 h-10 flex items-center justify-center rounded-[var(--radius-sm)] text-[#17251C] font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        aria-label="Decrease quantity"
      >
        <Minus width={20} height={20} />
      </button>
      <span className="w-8 text-center font-bold text-[#17251C]">{qty}</span>
      <button
        onClick={increment}
        disabled={qty >= stock || isOutOfStock}
        className="w-10 h-10 flex items-center justify-center rounded-[var(--radius-sm)] text-[#087F08] font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        aria-label="Increase quantity"
      >
        <Plus width={20} height={20} />
      </button>
      {isOutOfStock && (
        <span className="text-[10px] font-bold text-[#DC2626]">Out of stock</span>
      )}
    </div>
  )
}
