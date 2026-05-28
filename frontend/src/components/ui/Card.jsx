import { motion } from 'framer-motion'

export default function Card({ children, className = '', hover = false, ...props }) {
  const cls = `glass-strong rounded-2xl border border-beige-200 shadow-card ${hover ? 'hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300' : ''} ${className}`
  if (hover) {
    return (
      <motion.div whileHover={{ y: -2 }} className={cls} {...props}>
        {children}
      </motion.div>
    )
  }
  return <div className={cls} {...props}>{children}</div>
}
