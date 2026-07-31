import { motion } from 'framer-motion'

const highlights = [
  {
    icon: '🚚',
    title: 'Free Delivery',
    desc: 'On orders above ₹999'
  },
  {
    icon: '🛡️',
    title: '100% Original',
    desc: 'Direct from brands'
  },
  {
    icon: '💰',
    title: 'Cash on Delivery',
    desc: 'Pay at your doorstep'
  },
  {
    icon: '👨‍🌾',
    title: 'Expert Advice',
    desc: 'Farming assistance'
  }
]

export default function TrustBar() {
  return (
    <div className="bg-white border-b border-slate-100 py-6">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-4">
          {highlights.map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              viewport={{ once: true }}
              className="flex items-center gap-4 group"
            >
              <div className="w-12 h-12 flex-shrink-0 bg-green-50 rounded-full flex items-center justify-center text-2xl group-hover:bg-green-100 transition-colors">
                {item.icon}
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 leading-tight">{item.title}</h4>
                <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
