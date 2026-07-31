import { motion } from 'framer-motion'

export default function AppPromotion() {
  return (
    <div className="bg-gradient-to-r from-green-900 to-green-700 py-12 px-4 md:px-8 -mx-4 md:-mx-8 text-white">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-12">
        <div className="flex-1 space-y-6">
          <h2 className="text-3xl md:text-5xl font-bold leading-tight">
            Download the RJ Agri Mart <br />
            <span className="text-yellow-400">Farmer's Favorite App</span>
          </h2>
          <p className="text-green-50 text-lg max-w-lg">
            Get exclusive deals, real-time crop advice, and order tracking at your fingertips. Join over 1 Lakh+ farmers using our app daily.
          </p>
          <div className="flex flex-wrap gap-4">
            <a href="#" className="bg-black border border-slate-700 px-6 py-3 rounded-xl flex items-center gap-3 hover:bg-slate-900 transition-colors">
              <span className="text-3xl">🤖</span>
              <div className="text-left">
                <div className="text-[10px] uppercase opacity-70">Get it on</div>
                <div className="font-bold text-lg leading-tight">Google Play</div>
              </div>
            </a>
            <a href="#" className="bg-black border border-slate-700 px-6 py-3 rounded-xl flex items-center gap-3 hover:bg-slate-900 transition-colors">
              <span className="text-3xl">🍎</span>
              <div className="text-left">
                <div className="text-[10px] uppercase opacity-70">Download on</div>
                <div className="font-bold text-lg leading-tight">App Store</div>
              </div>
            </a>
          </div>
        </div>

        <div className="flex-1 relative">
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            className="relative z-10 bg-white p-4 rounded-[2rem] shadow-2xl rotate-3 max-w-[280px] mx-auto border-8 border-slate-900"
          >
            <div className="aspect-[9/19] bg-green-50 rounded-[1.5rem] overflow-hidden flex items-center justify-center text-green-600 font-bold">
               [App Interface Preview]
            </div>
          </motion.div>
          {/* Decorative element */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-green-500 rounded-full blur-[100px] opacity-20" />
        </div>
      </div>
    </div>
  )
}
