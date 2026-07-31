export default function TrustBadges() {
  const badges = [
    { icon: '🔒', title: 'Safe & Secure Payment', desc: '100% Payment Protection' },
    { icon: '👨‍🌾', title: 'Expert Advice', desc: 'Professional Farming Help' },
    { icon: '✅', title: 'Best Assured Quality', desc: '100% Genuine Products' }
  ]

  return (
    <section className="py-12 border-y border-slate-100 bg-white">
      <div className="max-w-7xl mx-auto px-4 md:px-10 grid grid-cols-1 md:grid-cols-3 gap-10">
        {badges.map((badge, idx) => (
          <div key={idx} className="flex items-center gap-5 justify-center md:justify-start">
            <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center text-3xl shadow-inner">
              {badge.icon}
            </div>
            <div>
              <h4 className="font-black text-slate-900 uppercase tracking-tight text-sm">{badge.title}</h4>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">{badge.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
