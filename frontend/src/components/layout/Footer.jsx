import { Link } from 'react-router-dom'
import { Instagram, MessageCircle } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-[#0b1f15] text-white pt-12 md:pt-20 pb-[calc(5rem+env(safe-area-inset-bottom,0px))] md:pb-8 px-4 md:px-10">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          
          {/* Column 1: About */}
          <div className="space-y-6">
            <Link
              to="/"
              aria-label="RJ Agri Mart home"
              className="group inline-flex max-w-full items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:ring-offset-4 focus-visible:ring-offset-[#0b1f15]"
            >
              <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/20 bg-white shadow-lg shadow-black/20 sm:h-[4.5rem] sm:w-[4.5rem]">
                <img
                  src="/icons/ChatGPT%20Image%20Jul%2019,%202026,%2008_29_50%20AM.png"
                  alt="RJ Agri Mart logo"
                  className="h-full w-full scale-[1.35] object-contain transition-transform duration-200 group-hover:scale-[1.42]"
                />
              </span>
              <span className="min-w-0">
                <span className="block whitespace-normal text-xl font-black leading-tight tracking-tight text-white sm:text-2xl">
                  RJ Agri Mart
                </span>
                <span className="mt-1 block text-[10px] font-extrabold uppercase tracking-[0.18em] text-yellow-400 sm:text-[11px]">
                  From our farms to your home
                </span>
              </span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed font-medium">
              RJ Agri Mart is India's premier digital marketplace for all agricultural needs. We empower farmers with high-quality seeds, protection, and expert advice.
            </p>
            <p className="text-slate-400 text-sm leading-relaxed font-medium">
              Join millions of happy farmers today and grow your harvest with the most trusted brands in the industry.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-6">
            <h4 className="font-black text-sm uppercase tracking-widest text-yellow-400">Quick Links</h4>
            <ul className="space-y-3">
              {['About Us', 'Contact Us', 'Media Presence', 'Privacy Policy', 'Returns & Refunds', 'Terms of Service', 'Grievance Redressal', 'Careers'].map(link => (
                <li key={link}>
                  <Link to="#" className="text-sm text-slate-300 hover:text-white hover:underline transition-all">
                    {link}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Categories */}
          <div className="space-y-6">
            <h4 className="font-black text-sm uppercase tracking-widest text-yellow-400">Categories</h4>
            <ul className="space-y-3 text-sm text-slate-300 font-medium">
              {['Brands', 'Seeds', 'Crop Protection', 'Crop Nutrition', 'Farm Machinery', 'Animal Husbandry', 'Organic Farming'].map(cat => (
                <li key={cat} className="hover:text-white cursor-pointer transition-colors">{cat}</li>
              ))}
            </ul>
          </div>

          {/* Column 4: Social */}
          <div className="space-y-5">
            <h4 className="font-black text-sm uppercase tracking-widest text-yellow-400">Connect With Us</h4>
            <p className="max-w-xs text-sm font-medium leading-relaxed text-slate-400">
              Follow farm updates, new arrivals, and speak directly with our team.
            </p>
            
            <div className="space-y-3">
              <a
                href="https://www.instagram.com/rjbro2026?igsh=OXBhano3YzlkNjR2&utm_source=qr"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow RJ Agri Mart on Instagram (opens in a new tab)"
                className="group flex min-h-11 w-full max-w-xs items-center gap-3 rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-3 transition duration-200 hover:-translate-y-0.5 hover:border-pink-400/40 hover:bg-pink-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b1f15]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 via-pink-500 to-purple-600 text-white shadow-lg shadow-pink-950/30">
                  <Instagram aria-hidden="true" className="h-5 w-5" strokeWidth={2.25} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 transition-colors group-hover:text-pink-200">Instagram</span>
                  <span className="block truncate text-sm font-black text-white">@rjbro2026</span>
                </span>
              </a>

              <a
                href="https://api.whatsapp.com/message/P3P4T6IU2IHXA1?autoload=1&app_absent=0"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Connect with RJ Agri Mart on WhatsApp (opens in a new tab)"
                className="group flex min-h-11 w-full max-w-xs items-center gap-3 rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-3 transition duration-200 hover:-translate-y-0.5 hover:border-emerald-400/40 hover:bg-emerald-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b1f15]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#25D366] text-[#0b1f15] shadow-lg shadow-emerald-950/30">
                  <MessageCircle aria-hidden="true" className="h-5 w-5" strokeWidth={2.4} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 transition-colors group-hover:text-emerald-200">WhatsApp</span>
                  <span className="block truncate text-sm font-black text-white">Chat with our team</span>
                </span>
              </a>
            </div>
          </div>

        </div>

        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          <p>© {new Date().getFullYear()} RJ Agri Mart. All rights reserved.</p>
          <p>CIN: U01100KA2024PTC123456 | GSTIN: 29AAAAA0000A1Z5</p>
          <Link
            to="/staff/login"
            className="text-[10px] font-medium normal-case tracking-normal text-slate-600 hover:text-slate-300 transition-colors"
          >
            Admin login
          </Link>
        </div>
      </div>
    </footer>
  )
}
