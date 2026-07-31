import { motion } from 'framer-motion'

const features = [
  {
    icon: '✓',
    title: 'Genuine Products',
    description: 'Authentic agricultural inputs from trusted manufacturers',
    color: 'from-green-500 to-emerald-600'
  },
  {
    icon: '🚚',
    title: 'Fast Delivery',
    description: 'Quick delivery to your doorstep, nationwide',
    color: 'from-blue-500 to-cyan-600'
  },
  {
    icon: '🔒',
    title: 'Secure Payments',
    description: 'Safe and encrypted payment methods',
    color: 'from-purple-500 to-pink-600'
  },
  {
    icon: '👨‍💼',
    title: 'Expert Support',
    description: 'Dedicated support from agricultural experts',
    color: 'from-orange-500 to-red-600'
  },
  {
    icon: '₹',
    title: 'Best Prices',
    description: 'Competitive pricing and seasonal discounts',
    color: 'from-yellow-500 to-amber-600'
  },
  {
    icon: '⭐',
    title: 'Quality Assured',
    description: 'All products meet strict quality standards',
    color: 'from-indigo-500 to-purple-600'
  }
]

export default function FeaturesShowcase() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 }
    }
  }

  return (
    <section className="py-12 md:py-16 px-4 md:px-8 max-w-7xl mx-auto">
      <motion.div
        className="text-center mb-12"
        initial={{ opacity: 0, y: -20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        viewport={{ once: true }}
      >
        <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">Why Choose RJ Agri Mart?</h2>
        <p className="text-slate-600 text-lg max-w-2xl mx-auto">
          Your trusted partner in agricultural excellence
        </p>
      </motion.div>

      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
      >
        {features.map((feature, index) => (
          <motion.div
            key={index}
            variants={itemVariants}
            whileHover={{ y: -8, scale: 1.02 }}
            className="relative group"
          >
            {/* Background Gradient Card */}
            <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} rounded-2xl opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />

            {/* Card Content */}
            <div className="relative bg-white border-2 border-slate-100 group-hover:border-slate-200 rounded-2xl p-6 md:p-8 transition-all duration-300 h-full">
              {/* Icon */}
              <div className={`inline-flex items-center justify-center w-12 h-12 md:w-16 md:h-16 rounded-2xl bg-gradient-to-br ${feature.color} text-white text-2xl md:text-3xl mb-4 group-hover:scale-110 transition-transform duration-300`}>
                {feature.icon}
              </div>

              {/* Title */}
              <h3 className="text-lg md:text-xl font-bold text-slate-900 mb-2 group-hover:text-green-600 transition-colors">
                {feature.title}
              </h3>

              {/* Description */}
              <p className="text-slate-600 text-sm md:text-base leading-relaxed">
                {feature.description}
              </p>

              {/* Decorative line on hover */}
              <div className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-green-500 to-emerald-500 rounded-b-2xl w-0 group-hover:w-full transition-all duration-300" />
            </div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  )
}
