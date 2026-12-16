import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { get, post, extractList } from '../../api/client'
import { useCart } from '../../context/CartContext'
import { useToast } from '../../context/ToastContext'
import Spinner from '../../components/ui/Spinner'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import { formatDate, formatOrderNumber, formatPrice, getStatusColor } from '../../utils/formatters'
import { canCancelOrder } from '../../utils/constants'

const filters = [['', 'All'], ['PENDING', 'Pending'], ['PROCESSING', 'Processing'], ['SHIPPED', 'Shipped'], ['DELIVERED', 'Delivered'], ['CANCELLED', 'Cancelled']]

export default function MyOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [reorderingId, setReorderingId] = useState(null)
  const [confirmOrderId, setConfirmOrderId] = useState(null)
  const [cancelOrderId, setCancelOrderId] = useState(null)
  const [cancelling, setCancelling] = useState(null)
  const { fetchCart, totalItems } = useCart()
  const { showToast } = useToast()
  const navigate = useNavigate()

  async function executeReorder(orderId) {
    setConfirmOrderId(null); setReorderingId(orderId)
    const res = await post(`/orders/${orderId}/reorder/`)
    if (res.ok) {
      await fetchCart()
      const added = res.data.added?.length || 0
      const skipped = res.data.skipped || []
      showToast({ title: 'Reorder successful', message: `${added} item(s) added to cart.${skipped.length ? ` ${skipped.length} item(s) skipped.` : ''}`, type: 'success' })
      navigate('/cart')
    } else showToast({ title: 'Reorder failed', message: res.data?.detail || 'Something went wrong', type: 'error' })
    setReorderingId(null)
  }

  function handleReorder(orderId) {
    if (totalItems > 0) setConfirmOrderId(orderId)
    else executeReorder(orderId)
  }

  async function executeCancel(orderId) {
    setCancelOrderId(null)
    setCancelling(orderId)
    try {
      const res = await post(`/orders/${orderId}/cancel/`)
      if (!res.ok) throw new Error(res.data?.detail || 'Please try again.')
      setOrders(prev => prev.flatMap(o => o.id !== orderId ? [o] : statusFilter && statusFilter !== 'CANCELLED' ? [] : [res.data]))
      showToast({ title: 'Order cancelled', message: 'Your order has been cancelled successfully.', type: 'success' })
    } catch (error) {
      showToast({ title: 'Could not cancel order', message: error.message || 'Please check your connection and try again.', type: 'error' })
    } finally {
      setCancelling(null)
    }
  }

  useEffect(() => {
    setLoading(true)
    const query = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : ''
    get(`/orders/${query}`).then(res => { if (res.ok) setOrders(extractList(res.data)) }).finally(() => setLoading(false))
  }, [statusFilter])

  return (
    <main className="min-h-screen bg-[#f7f5ef]">
      <div className="mx-auto w-full max-w-[1220px] px-4 py-8 sm:px-6 lg:py-12">
        <header className="mb-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-black uppercase tracking-[.18em] text-[#168344]">Purchase history</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-[#14251b] sm:text-4xl">Your orders</h1>
            <p className="mt-2 text-sm text-[#657168]">Track deliveries, review purchases, or order your essentials again.</p>
          </div>
          <Link to="/products" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#147b40] px-5 text-sm font-black text-white shadow-[0_8px_20px_rgba(20,123,64,.18)] hover:bg-[#0f6233]">Continue shopping</Link>
        </header>

        <nav aria-label="Order status filters" className="mb-6 flex gap-2 overflow-x-auto border-b border-[#dfe4dc] pb-3">
          {filters.map(([value, label]) => (
            <button key={value || 'all'} type="button" onClick={() => setStatusFilter(value)} aria-pressed={statusFilter === value}
              className={`min-h-10 whitespace-nowrap rounded-lg px-4 text-sm font-bold transition ${statusFilter === value ? 'bg-[#173b27] text-white' : 'bg-white text-[#536158] hover:bg-[#edf3ed]'}`}>
              {label}
            </button>
          ))}
        </nav>

        {loading ? <div className="flex min-h-72 items-center justify-center"><Spinner /></div> : orders.length ? (
          <section className="space-y-4" aria-live="polite">
            {orders.map((order, i) => (
              <motion.article key={order.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * .04, .2) }}
                className="overflow-hidden rounded-2xl border border-[#e0e4dd] bg-white shadow-[0_5px_20px_rgba(20,50,30,.05)] transition hover:border-[#b9cbbb] hover:shadow-[0_10px_30px_rgba(20,50,30,.08)]">
                <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                  <Link to={`/orders/${order.id}`} className="min-w-0 flex-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#168344]">
                    <div className="mb-2 flex flex-wrap items-center gap-3">
                      <span className="font-black text-[#17251d]">Order #{formatOrderNumber(order.order_number) || String(order.id).slice(0, 8)}</span>
                      <span className={`rounded-md px-2.5 py-1 text-[11px] font-black uppercase tracking-wide ${getStatusColor(order.current_status)}`}>{order.current_status?.replace(/_/g, ' ')}</span>
                    </div>
                    <p className="text-sm text-[#68736c]">Placed {formatDate(order.created_at)} <span className="mx-2 text-[#c3cac3]">•</span> {order.items?.length || 0} item(s)</p>
                  </Link>
                  <div className="flex items-center justify-between gap-4 border-t border-[#edf0eb] pt-4 sm:border-0 sm:pt-0">
                    <div className="sm:text-right"><p className="text-[11px] font-bold uppercase tracking-wide text-[#7a847d]">Order total</p><p className="mt-1 text-xl font-black tabular-nums text-[#173b27]">{formatPrice(order.total_amount || order.total)}</p></div>
                    <div className="flex gap-2">
                      {canCancelOrder(order.current_status) && (
                        <Button variant="danger" size="sm" onClick={() => setCancelOrderId(order.id)} disabled={cancelling === order.id}>
                          {cancelling === order.id ? 'Cancelling…' : 'Cancel'}
                        </Button>
                      )}
                      {order.current_status === 'DELIVERED' && <Button size="sm" onClick={() => handleReorder(order.id)} disabled={reorderingId === order.id}>{reorderingId === order.id ? 'Adding…' : 'Reorder'}</Button>}
                      <Link to={`/orders/${order.id}`} className="inline-flex min-h-10 items-center rounded-lg border border-[#cfd8cf] px-4 text-sm font-black text-[#176f3c] hover:bg-[#f0f6f0]">Track</Link>
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </section>
        ) : (
          <section className="rounded-2xl border border-dashed border-[#bbc8bb] bg-white px-6 py-16 text-center">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf5ed] text-2xl" aria-hidden="true">📦</div>
            <h2 className="text-xl font-black text-[#17251d]">{statusFilter ? `No ${statusFilter.toLowerCase()} orders` : 'Your first order starts here'}</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#68736c]">{statusFilter ? 'Choose another status to find your order.' : 'Explore reliable farm inputs selected for productive growing seasons.'}</p>
            <Link to="/products" className="mt-6 inline-flex rounded-xl bg-[#147b40] px-5 py-3 text-sm font-black text-white">Browse products</Link>
          </section>
        )}
      </div>
      <Modal isOpen={!!confirmOrderId} onClose={() => setConfirmOrderId(null)} title="Replace cart?">
        <p className="mb-4 text-sm text-gray-600">Your cart has <strong>{totalItems} item(s)</strong>. Reordering will replace them with this order’s available items.</p>
        <div className="flex justify-end gap-3"><Button variant="outline" size="sm" onClick={() => setConfirmOrderId(null)}>Keep cart</Button><Button size="sm" onClick={() => executeReorder(confirmOrderId)}>Replace and reorder</Button></div>
      </Modal>
      <Modal isOpen={!!cancelOrderId} onClose={() => setCancelOrderId(null)} title="Cancel this order?">
        <p className="mb-4 text-sm text-gray-600">Are you sure you want to cancel this order? This action cannot be undone and any reserved stock will be released.</p>
        <div className="flex justify-end gap-3">
          <Button variant="outline" size="sm" onClick={() => setCancelOrderId(null)}>Keep order</Button>
          <Button size="sm" variant="danger" onClick={() => executeCancel(cancelOrderId)}>Yes, cancel order</Button>
        </div>
      </Modal>
    </main>
  )
}
