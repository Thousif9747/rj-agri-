import { Link } from 'react-router-dom'
import { ArrowLeft, MessageCircle, Phone, Mail, Truck, CreditCard, Package, HelpCircle } from 'lucide-react'
import { COMPANY_PHONE, COMPANY_PHONE_LINK, COMPANY_EMAIL, COMPANY_WHATSAPP_LINK } from '../../utils/constants'

const FAQS = [
  { q: 'How do I place an order?', a: 'Browse products, add to cart, then proceed to checkout and enter your delivery address. No account is required.' },
  { q: 'What payment methods are available?', a: 'UPI (QR / UPI ID) with payment proof upload, and Cash on Delivery where serviceable.' },
  { q: 'How can I track my order?', a: 'Open My Orders and tap Track Order to see the latest status updates.' },
  { q: 'Do you deliver to my area?', a: 'Enter your pincode at checkout to verify delivery availability for your location.' },
  { q: 'How do I enquire about bulk quantities?', a: 'Use the Bulk Enquiry page to send your requirements directly to our team on WhatsApp.' },
]

export default function Support() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-4 pb-24 md:pb-10">
      <div className="flex items-center gap-3 mb-4">
        <Link to="/" className="p-2 rounded-full hover:bg-[#EAF5E3]" aria-label="Back"><ArrowLeft size={22} /></Link>
        <h1 className="text-xl font-extrabold text-[#17251C]">Help &amp; Support</h1>
      </div>

      <div className="rounded-[var(--radius-lg)] bg-gradient-to-r from-[#087F08] to-[#064B20] p-5 text-white mb-5">
        <h2 className="text-lg font-black">We're here to help, farmer!</h2>
        <p className="text-xs text-white/85 mt-1">Questions about orders, delivery or payments? Reach our team directly.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        <a href={COMPANY_WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-2 p-4 rounded-[var(--radius-md)] bg-white border border-[#E5E7EB] shadow-card hover:border-[#16A34A]">
          <MessageCircle size={24} className="text-[#16A34A]" />
          <span className="text-xs font-extrabold text-[#17251C]">WhatsApp</span>
          <span className="text-[11px] text-[#647067]">Chat with our team</span>
        </a>
        <a href={COMPANY_PHONE_LINK} className="flex flex-col items-center gap-2 p-4 rounded-[var(--radius-md)] bg-white border border-[#E5E7EB] shadow-card hover:border-[#087F08]">
          <Phone size={24} className="text-[#087F08]" />
          <span className="text-xs font-extrabold text-[#17251C]">Call Us</span>
          <span className="text-[11px] text-[#647067]">{COMPANY_PHONE}</span>
        </a>
        <a href={`mailto:${COMPANY_EMAIL}`} className="flex flex-col items-center gap-2 p-4 rounded-[var(--radius-md)] bg-white border border-[#E5E7EB] shadow-card hover:border-[#FF6B00]">
          <Mail size={24} className="text-[#FF6B00]" />
          <span className="text-xs font-extrabold text-[#17251C]">Email</span>
          <span className="text-[11px] text-[#647067] truncate max-w-full">{COMPANY_EMAIL}</span>
        </a>
      </div>

      <h2 className="text-lg font-black text-[#17251C] mb-3 flex items-center gap-2"><HelpCircle size={20} className="text-[#087F08]" /> Frequently Asked Questions</h2>
      <div className="space-y-2">
        {FAQS.map(({ q, a }) => (
          <details key={q} className="rounded-[var(--radius-md)] bg-white border border-[#E5E7EB] p-4 group">
            <summary className="flex items-center justify-between cursor-pointer text-sm font-bold text-[#17251C] list-none">
              {q}<span className="text-[#087F08] text-lg">＋</span>
            </summary>
            <p className="mt-3 text-xs leading-relaxed text-[#647067]">{a}</p>
          </details>
        ))}
      </div>
    </div>
  )
}
