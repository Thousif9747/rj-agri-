import { motion } from 'framer-motion'

export default function PromoBannerStrip() {
  return (
    <section className="py-8 px-4 md:px-10 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Banner 1 */}
        <div className="bg-red-600 text-white rounded-2xl p-6 flex flex-col md:flex-row justify-between items-center gap-4 shadow-xl shadow-red-500/20">
          <div className="text-center md:text-left">
            <h3 className="text-xl font-black uppercase italic tracking-tighter">Flat ₹100 Off</h3>
            <p className="text-xs font-bold opacity-90 uppercase">On your first app order</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="border-2 border-dashed border-white/50 px-4 py-2 rounded-lg font-black text-lg tracking-widest bg-white/10">
              RJAPP100
            </div>
            <button className="bg-white text-red-600 px-4 py-2 rounded-lg font-black text-xs uppercase hover:bg-yellow-400 transition-colors">Copy</button>
          </div>
        </div>

        {/* Banner 2 */}
        <div className="bg-green-800 text-white rounded-2xl p-6 flex justify-between items-center gap-4 shadow-xl shadow-green-900/20">
          <div>
            <h3 className="text-xl font-black uppercase italic tracking-tighter leading-none">Free Delivery</h3>
            <p className="text-xs font-bold opacity-90 uppercase mt-2">On all orders above ₹499</p>
          </div>
          <div className="text-4xl">🚚</div>
        </div>
      </div>
    </section>
  )
}
