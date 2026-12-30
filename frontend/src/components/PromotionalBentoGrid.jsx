import { Link } from 'react-router-dom'

const BENTO_ITEMS = [
  {
    title: 'Seasonal Shade Nets',
    subtitle: 'UV protection for your crops',
    image: 'https://images.unsplash.com/photo-1617167287160-403634504448?auto=format&fit=crop&q=80&w=800',
    link: '/products?category=shade-net',
    color: 'from-[#064B20]/80 to-[#064B20]/30',
    badge: 'Seasonal',
  },
  {
    title: 'Battery Sprayers',
    subtitle: 'Efficient crop spraying',
    image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=600',
    link: '/products?category=sprayers',
    color: 'from-[#FF6B00]/80 to-[#FF6B00]/30',
    badge: 'Popular',
  },
  {
    title: 'Drip Irrigation',
    subtitle: 'Water-wise farming solutions',
    image: 'https://images.unsplash.com/photo-1597560372175-393bb1623bbb?auto=format&fit=crop&q=80&w=600',
    link: '/products?category=drip-irrigation',
    color: 'from-[#087F08]/80 to-[#087F08]/30',
    badge: 'Best Seller',
  },
]

export default function PromotionalBentoGrid() {
  return (
    <section className="px-4 mb-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Large card */}
        <Link
          to={BENTO_ITEMS[0].link}
          className="md:col-span-2 relative h-64 md:h-72 rounded-[var(--radius-banner)] overflow-hidden border border-[#E5E7EB] bg-white shadow-card group cursor-pointer"
        >
          <div className="absolute inset-0">
            <img
              src={BENTO_ITEMS[0].image}
              alt={BENTO_ITEMS[0].title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#064B20]/80 to-transparent" />
          </div>
          <div className="absolute bottom-4 left-4 right-4">
            <span className="inline-block mb-2 px-2 py-1 rounded-full bg-[#FF6B00]/20 text-[#FF6B00] text-[10px] font-bold uppercase tracking-wider">
              {BENTO_ITEMS[0].badge}
            </span>
            <h3 className="text-white font-black text-lg md:text-xl drop-shadow-md">{BENTO_ITEMS[0].title}</h3>
            <p className="text-white/90 text-sm drop-shadow-sm">{BENTO_ITEMS[0].subtitle}</p>
          </div>
        </Link>

        {/* Two smaller cards */}
        {BENTO_ITEMS.slice(1).map((item, i) => (
          <Link
            key={i}
            to={item.link}
            className="relative h-64 md:h-72 rounded-[var(--radius-banner)] overflow-hidden border border-[#E5E7EB] bg-white shadow-card group cursor-pointer"
          >
            <div className="absolute inset-0">
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#087F08]/80 to-transparent" />
            </div>
            <div className="absolute bottom-4 left-4 right-4">
              <span className="inline-block mb-2 px-2 py-1 rounded-full bg-[#FF6B00]/20 text-[#FF6B00] text-[10px] font-bold uppercase tracking-wider">
                {item.badge}
              </span>
              <h3 className="text-white font-black text-lg drop-shadow-md">{item.title}</h3>
              <p className="text-white/90 text-sm drop-shadow-sm">{item.subtitle}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
