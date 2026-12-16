export const SITE_NAME = 'RJ Agri Mart'
export const SITE_TAGLINE = 'Farm Fresh Products at Your Doorstep'
export const COMPANY_EMAIL = 'rjagrimart@gmail.com'
export const COMPANY_PHONE = '+91 82178 68861'
export const COMPANY_PHONE_LINK = 'tel:+918217868861'
export const COMPANY_WHATSAPP_LINK = 'https://wa.me/918217868861'
export const COMPANY_ADDRESS = 'RJ Agri Mart, Agricultural Hub, Bangalore, Karnataka 560001'

export const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Products', path: '/products' },
  { label: 'Offers', path: '/offers' },
  { label: 'Orders', path: '/orders' },
  { label: 'About', path: '/about' },
  { label: 'Contact', path: '/contact' },
]

export const CATEGORIES = [
  { slug: 'seeds', name: 'Seeds' },
  { slug: 'fertilizers', name: 'Fertilizers' },
  { slug: 'pesticides', name: 'Pesticides' },
  { slug: 'irrigation', name: 'Drip Irrigation' },
  { slug: 'shade-nets', name: 'Shade Nets' },
  { slug: 'equipment', name: 'Farm Equipment' },
  { slug: 'tools', name: 'Garden Tools' },
  { slug: 'pipes-fittings', name: 'Pipes & Fittings' },
]

export const FEATURES = [
  { title: 'Genuine Products', description: 'Sourced directly from verified farmers and suppliers' },
  { title: 'Fast Delivery', description: 'Get farm-fresh products delivered within 24-48 hours' },
  { title: 'Secure Payments', description: 'Multiple payment options with complete data security' },
  { title: 'Expert Support', description: 'Agricultural experts available for guidance and support' },
]



export const CANCELLABLE_ORDER_STATUSES = ['PENDING', 'PAYMENT_UPLOADED', 'PAYMENT_APPROVED', 'PAYMENT_REJECTED', 'PROCESSING']

export const canCancelOrder = status => CANCELLABLE_ORDER_STATUSES.includes(status)
