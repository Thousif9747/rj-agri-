export default function StatsBanner({ tagline, stats }) {
  return (
    <section className="bg-green-900 py-16 px-4 md:px-10 text-white overflow-hidden relative">
      {/* Decorative pattern */}
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent" />
      
      <div className="max-w-7xl mx-auto relative z-10 text-center">
        <h2 className="text-xl md:text-2xl font-black uppercase italic tracking-tighter mb-12 opacity-80 underline decoration-yellow-400 decoration-4 underline-offset-8">
          {tagline}
        </h2>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12 md:gap-8">
          {stats.map((stat, idx) => (
            <div key={idx} className="flex flex-col items-center">
              <span className="text-4xl md:text-5xl font-black text-yellow-400 tracking-tighter mb-2">
                {stat.number}
              </span>
              <span className="text-xs md:text-sm font-black uppercase tracking-widest opacity-70">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
