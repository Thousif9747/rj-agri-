export default function Badge({ children, className = '', variant = 'eco' }) {
  const variants = {
    eco: 'bg-primary-100 text-primary-700',
    gold: 'bg-accent-100 text-accent-800',
    neutral: 'bg-beige-100 text-gray-700',
  }

  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${variants[variant]} ${className}`}>
      {children}
    </span>
  )
}
