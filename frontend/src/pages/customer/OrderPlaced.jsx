import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { get } from '../../api/client'
import { Check, Copy, ArrowRight, PackageCheck } from 'lucide-react'
import { formatOrderNumber } from '../../utils/formatters'

export default function OrderPlaced() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (id) get(`/orders/${id}/`).then(res => { if (res.ok) setOrder(res.data) }).catch(() => {})
  }, [id])

  const orderNumber = formatOrderNumber(order?.order_number || order?.id || id)

  const copyId = () => {
    navigator.clipboard?.writeText(orderNumber).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    }).catch(() => {})
  }

  return (
    <div className="max-w-md mx-auto px-4 py-10 pb-24 text-center">
      {/* Animated green check with confetti dots */}
      <div className="relative w-28 h-28 mx-auto mb-6 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full bg-[#EAF5E3] animate-ping opacity-30" />
        <div className="relative w-24 h-24 rounded-full bg-[#087F08] flex items-center justify-center shadow-lg">
          <Check size={52} strokeWidth={3} className="text-white" />
        </div>
        {[
          { top: '-10px', left: '10px', color: '#FF6B00' },
          { top: '0px', right: '-12px', color: '#65B32E' },
          { bottom: '4px', left: '-14px', color: '#E85D04' },
          { bottom: '-8px', right: '12px', color: '#087F08' },
          { top: '16px', left: '-20px', color: '#FF6B00' },
        ].map((pos, i) => (
          <span key={i} className="absolute w-2.5 h-2.5 rounded-full" style={pos} />
        ))}
      </div>

      <h1 className="text-2xl font-black text-[#17251C]">Order Placed!</h1>
      <p className="mt-2 text-sm text-[#647067]">Thank you for shopping with <strong className="text-[#064B20]">RJ Agri Mart</strong></p>

      <div className="mt-6 flex items-center justify-center gap-2 px-4 py-3 rounded-[var(--radius-md)] bg-[#EAF5E3] border border-[#65B32E]/30">
        <span className="text-xs font-bold text-[#647067]">Order ID:</span>
        <strong className="text-sm font-extrabold text-[#064B20]">{orderNumber}</strong>
        <button onClick={copyId} className="p-1 text-[#087F08] hover:text-[#064B20]" aria-label="Copy order ID">
          {copied ? <Check size={16} /> : <Copy size={16} />}
        </button>
      </div>

      <div className="mt-4 flex items-center justify-center gap-3 p-4 rounded-[var(--radius-md)] bg-white border border-[#E5E7EB]">
        <PackageCheck size={24} className="text-[#087F08]" />
        <div className="text-left">
          <p className="text-xs font-bold text-[#647067]">Expected Delivery</p>
          <p className="text-sm font-extrabold text-[#17251C]">3 – 5 Days</p>
        </div>
      </div>

      <Link to={`/orders/${id}`} className="block mt-6">
        <button className="btn-orange w-full">{order?.payment?.chosen_method === 'cod' ? 'Track Order' : 'Pay by UPI / GPay and upload proof'} <ArrowRight size={17} className="ml-2" /></button>
      </Link>
      <Link to="/" className="block mt-3">
        <button className="btn-ghost w-full">Continue Shopping</button>
      </Link>
    </div>
  )
}
