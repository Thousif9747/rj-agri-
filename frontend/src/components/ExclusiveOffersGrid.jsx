import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

export default function ExclusiveOffersGrid({ banners }) {
  const visibleBanners = (banners || []).filter(banner => banner?.image_url)
  if (!visibleBanners.length) return null

  const card = (banner, idx) => (
    <motion.article
      whileHover={{ scale: 1.02 }}
      className="relative aspect-[16/9] md:aspect-[4/3] rounded-2xl overflow-hidden shadow-md group bg-slate-100"
    >
      <img
        src={banner.image_url}
        alt={banner.name ? `${banner.name} offer` : 'RJ Agri Mart promotion'}
        style={{ objectPosition: banner.object_position || '50% 50%' }}
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent flex flex-col justify-end p-5">
        <h3 className="text-white font-black text-lg leading-tight uppercase italic">{banner.name}</h3>
        {banner.badge_label && (
          <p className="text-yellow-400 text-xs font-black uppercase mt-1 tracking-wider">{banner.badge_label}</p>
        )}
      </div>
    </motion.article>
  )

  return (
    <section className="py-12 px-4 md:px-10 max-w-7xl mx-auto">
      <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight uppercase mb-8">
        Exclusive Offers
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {visibleBanners.map((banner, idx) => {
          const rawLink = banner.link_url?.trim()
          const isExternal = /^https?:\/\//i.test(rawLink || '')
          const isInternal = (rawLink || '').startsWith('/')
          if (isExternal) {
            return <a key={banner.id || idx} href={rawLink} target="_blank" rel="noopener noreferrer">{card(banner, idx)}</a>
          }
          if (isInternal) {
            return <Link key={banner.id || idx} to={rawLink}>{card(banner, idx)}</Link>
          }
          return <div key={banner.id || idx}>{card(banner, idx)}</div>
        })}
      </div>
    </section>
  )
}
