import { useState } from 'react'

export default function VariantSelector({ variants = [], onSelect }) {
  const [selectedIndex, setSelectedIndex] = useState(0)

  if (variants.length <= 1) return null

  const selected = variants[selectedIndex]

  return (
    <section className="mb-4">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xs font-bold text-[#647067] uppercase tracking-wider">Select variant</span>
        <span className="text-xs text-[#17251C] font-medium">{selected.name}</span>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
        {variants.map((variant, i) => {
          const isSelected = i === selectedIndex
          const activeVariant = variants.find((v) => v.id === variant.id)
          return (
            <button
              key={variant.id}
              onClick={() => {
                setSelectedIndex(i)
                onSelect?.(variant)
              }}
              className={`flex-shrink-0 px-4 py-2 rounded-[var(--radius-button)] text-xs font-bold whitespace-nowrap transition-all border ${
                isSelected
                  ? 'bg-[#087F08] border-[#087F08] text-white'
                  : 'bg-white border-[#E5E7EB] text-[#17251C] hover:border-[#087F08]/50'
              }`}
            >
              {variant.name}
              {variant.price !== undefined && activeVariant && variant.price !== activeVariant.price && (
                <span className="ml-1 text-[10px] opacity-80">+₹{variant.price}</span>
              )}
            </button>
          )
        })}
      </div>
    </section>
  )
}
