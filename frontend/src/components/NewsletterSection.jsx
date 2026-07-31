import { useState } from 'react'
import { motion } from 'framer-motion'

export default function NewsletterSection() {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const handleSubscribe = (e) => {
    e.preventDefault()
    if (email.trim()) {
      setSubscribed(true)
      setEmail('')
      setTimeout(() => setSubscribed(false), 3000)
    }
  }

  return (
    <section className="py-12 md:py-16 px-4 md:px-8 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        viewport={{ once: true }}
        className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-3xl p-8 md:p-12 text-white overflow-hidden relative"
      >
        {/* Decorative background */}
        <div className="absolute -right-32 -top-32 w-64 h-64 bg-white opacity-5 rounded-full" />
        <div className="absolute -left-16 -bottom-16 w-48 h-48 bg-white opacity-5 rounded-full" />

        {/* Content */}
        <div className="relative z-10 max-w-2xl">
          <div className="mb-8">
            <h2 className="text-3xl md:text-4xl font-bold mb-3">Stay Updated on Farming Tips & Offers</h2>
            <p className="text-green-50 text-lg">
              Get expert farming advice, seasonal crop tips, and exclusive offers delivered to your inbox.
            </p>
          </div>

          {/* Subscribe Form */}
          <form onSubmit={handleSubscribe} className="flex flex-col md:flex-row gap-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              required
              className="flex-1 px-6 py-4 rounded-lg text-slate-900 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-white"
            />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="submit"
              className="bg-white text-green-600 hover:bg-green-50 font-bold py-4 px-8 rounded-lg transition-all duration-300 whitespace-nowrap"
            >
              Subscribe
            </motion.button>
          </form>

          {/* Success Message */}
          {subscribed && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="mt-4 bg-white bg-opacity-20 border border-white border-opacity-40 rounded-lg p-4 text-white"
            >
              ✓ Thanks for subscribing! Check your inbox for updates.
            </motion.div>
          )}

          {/* Additional Info */}
          <p className="text-green-50 text-sm mt-6">
            💡 Weekly updates on crop management, pest control, and best agricultural practices. No spam, we promise!
          </p>
        </div>
      </motion.div>
    </section>
  )
}
