import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, MessageCircle, Package } from 'lucide-react'
import { COMPANY_WHATSAPP_LINK, COMPANY_PHONE } from '../../utils/constants'

export default function BulkEnquiry() {
  const [form, setForm] = useState({ name: '', phone: '', product: '', quantity: '', location: '', pincode: '', requirements: '' })

  const submit = (e) => {
    e.preventDefault()
    const text = [
      'Bulk Order Enquiry - RJ Agri Mart',
      `Name: ${form.name}`,
      `Phone: ${form.phone}`,
      `Product: ${form.product}`,
      `Quantity: ${form.quantity}`,
      `Location: ${form.location}`,
      `Pincode: ${form.pincode}`,
      form.requirements ? `Requirements: ${form.requirements}` : '',
    ].filter(Boolean).join('\n')
    window.open(`${COMPANY_WHATSAPP_LINK}&text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
  }

  const update = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }))

  return (
    <div className="max-w-xl mx-auto px-4 py-4 pb-24 md:pb-10">
      <div className="flex items-center gap-3 mb-4">
        <Link to="/" className="p-2 rounded-full hover:bg-[#EAF5E3]" aria-label="Back"><ArrowLeft size={22} /></Link>
        <h1 className="text-xl font-extrabold text-[#17251C]">Bulk Enquiry</h1>
      </div>

      <div className="rounded-[var(--radius-lg)] bg-gradient-to-r from-[#FFF1E2] to-[#FFE4C9] p-5 mb-5 flex items-center gap-4">
        <div className="w-14 h-14 rounded-xl bg-[#FF6B00]/15 flex items-center justify-center shrink-0">
          <Package size={28} className="text-[#E85D04]" />
        </div>
        <div>
          <h2 className="text-lg font-black text-[#17251C]">Buy in Bulk</h2>
          <p className="text-xs font-semibold text-[#647067]">For Farmers, Dealers &amp; Projects — special pricing on larger quantities.</p>
        </div>
      </div>

      <form onSubmit={submit} className="rounded-[var(--radius-md)] bg-white border border-[#E5E7EB] p-5 shadow-card space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required placeholder="Your Name" value={form.name} onChange={update('name')} className="rounded-xl border border-[#E5E7EB] px-3.5 py-3 text-sm outline-none focus:border-[#087F08]" />
          <input required type="tel" placeholder="Phone Number" value={form.phone} onChange={update('phone')} className="rounded-xl border border-[#E5E7EB] px-3.5 py-3 text-sm outline-none focus:border-[#087F08]" />
        </div>
        <input required placeholder="Product / Category" value={form.product} onChange={update('product')} className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-3 text-sm outline-none focus:border-[#087F08]" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required placeholder="Quantity" value={form.quantity} onChange={update('quantity')} className="rounded-xl border border-[#E5E7EB] px-3.5 py-3 text-sm outline-none focus:border-[#087F08]" />
          <input placeholder="Location / Village" value={form.location} onChange={update('location')} className="rounded-xl border border-[#E5E7EB] px-3.5 py-3 text-sm outline-none focus:border-[#087F08]" />
        </div>
        <input placeholder="Pincode" value={form.pincode} onChange={update('pincode')} className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-3 text-sm outline-none focus:border-[#087F08]" />
        <textarea rows={3} placeholder="Additional requirements (optional)" value={form.requirements} onChange={update('requirements')} className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-3 text-sm outline-none focus:border-[#087F08]" />
        <button type="submit" className="btn-orange w-full">
          <MessageCircle size={18} className="mr-2" /> Send Enquiry on WhatsApp
        </button>
        <p className="text-center text-xs text-[#647067]">Or call us directly at <a href={`tel:${COMPANY_PHONE}`} className="font-bold text-[#087F08]">{COMPANY_PHONE}</a></p>
      </form>
    </div>
  )
}
