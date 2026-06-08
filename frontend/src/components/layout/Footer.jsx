import { Link } from 'react-router-dom'
import { SITE_NAME } from '../../utils/constants'

export default function Footer() {
  return (
    <footer className="bg-white/80 text-gray-300 mt-auto border-t border-beige-200">
      <div className="w-full mx-auto px-4 sm:px-6 lg:px-10 py-14">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
          <div className="col-span-2 md:col-span-1">
            <h3 className="text-2xl font-display font-bold tracking-tight text-eco-800 mb-3">{SITE_NAME}</h3>
            <p className="text-sm text-gray-500 leading-relaxed max-w-xs">
              Shop smarter with a clean, modern storefront inspired by the EcoTrack visual style.
            </p>
          </div>
          <div>
            <h3 className="text-eco-800 font-semibold mb-3">Support</h3>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><Link to="/#contact" className="hover:text-eco-600 transition-colors">Contact Us</Link></li>
              <li><span className="text-gray-400">FAQ</span></li>
              <li><span className="text-gray-400">Shipping Info</span></li>
              <li><Link to="/orders" className="hover:text-eco-600 transition-colors">Returns</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-eco-800 font-semibold mb-3">Company</h3>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><Link to="/about" className="hover:text-eco-600 transition-colors">About Us</Link></li>
              <li><span className="text-gray-400">Careers</span></li>
              <li><span className="text-gray-400">Press</span></li>
              <li><span className="text-gray-400">Privacy Policy</span></li>
            </ul>
          </div>
          <div>
            <h3 className="text-eco-800 font-semibold mb-3">Connect</h3>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="hover:text-eco-600 transition-colors">Instagram</a></li>
              <li><a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="hover:text-eco-600 transition-colors">Facebook</a></li>
              <li><a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="hover:text-eco-600 transition-colors">Twitter</a></li>
              <li><a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="hover:text-eco-600 transition-colors">YouTube</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 pt-8 border-t border-beige-200 text-center text-sm text-gray-500">
          &copy; {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
