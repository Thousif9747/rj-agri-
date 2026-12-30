import { useState } from 'react'
import { Image as ImageIcon, Maximize, Minimize } from 'lucide-react'

export default function ProductGallery({ images = [], currentImage }) {
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)

  const primaryImage = currentImage || (images.length ? images[0].image_url : '')

  const handleSelect = (i) => {
    setSelectedIndex(i)
    setIsFullscreen(false)
  }

  return (
    <section className="relative w-full rounded-[var(--radius-lg)] border border-[#E5E7EB] bg-white overflow-hidden">
      {/* Main image */}
      <div className="relative w-full h-[400px] md:h-[500px] bg-[#F0FDF4] flex items-center justify-center overflow-hidden group">
        {primaryImage ? (
          <img
            src={primaryImage}
            alt="Product"
            className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform duration-300"
            onClick={() => setIsFullscreen(true)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ImageIcon width={48} height={48} className="text-[#647067]" />
            <span className="mt-2 text-[#647067] text-sm">No image available</span>
          </div>
        )}
        {images.length > 1 && (
          <button
            onClick={() => setIsFullscreen(true)}
            className="absolute top-3 right-3 p-2 rounded-full bg-white/80 backdrop-blur text-[#17251C] hover:bg-white transition-colors"
            aria-label="View fullscreen"
          >
            <Maximize width={20} height={20} />
          </button>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2 p-2 overflow-x-auto pb-2 no-scrollbar">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => handleSelect(i)}
              className={`flex-shrink-0 w-16 h-16 rounded-[var(--radius-sm)] overflow-hidden border-2 ${
                selectedIndex === i ? 'border-[#087F08]' : 'border-transparent hover:border-[#087F08]/30'
              }`}
            >
              <img src={img.image_url} alt={`Image ${i + 1}`} className="w-full h-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen overlay */}
      {isFullscreen && primaryImage && (
        <div
          className="fixed inset-0 z-50 bg-[#064B20]/95 flex flex-col items-center justify-center p-4"
          onClick={() => setIsFullscreen(false)}
        >
          <div className="absolute top-4 right-4 p-2 rounded-full bg-white/20 text-white hover:bg-white/30" onClick={(e) => e.stopPropagation()}>
            <Minimize width={20} height={20} />
          </div>
          <img src={primaryImage} alt="Product fullscreen" className="max-w-full max-h-full object-contain" />
        </div>
      )}
    </section>
  )
}
