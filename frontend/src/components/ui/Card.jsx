import { motion } from 'framer-motion'

export default function Card({ children, className = '', hover = false, ...props }) {
  const cls = `bg-white rounded-xl border border-gray-200 shadow-sm ${hover ? 'hover:shadow-md hover:border-gray-300 transition-all duration-200' : ''} ${className}`
  if (hover) {
    return (
      <motion.div whileHover={{ y: -2 }} className={cls} {...props}>
        {children}
      </motion.div>
    )
  }
  return <div className={cls} {...props}>{children}</div>
}
