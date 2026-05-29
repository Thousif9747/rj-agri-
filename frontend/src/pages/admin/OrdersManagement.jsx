import { useState, useEffect } from 'react'
import { get, patch, extractList, post, downloadFile } from '../../api/client'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import { formatDate, formatPrice, getStatusColor } from '../../utils/formatters'

const statuses = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']

export default function OrdersManagement() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [viewOrder, setViewOrder] = useState(null)
  const [manageOrder, setManageOrder] = useState(null)
  const [updating, setUpdating] = useState(null)
  const [payment, setPayment] = useState(null)
  const [paymentProof, setPaymentProof] = useState(null)
  const [reviewRemarks, setReviewRemarks] = useState('')
  const [rejecting, setRejecting] = useState(false)
  const [reviewing, setReviewing] = useState(false)
  const [statusFilter, setStatusFilter] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  // Fetch orders
  useEffect(() => {
    const params = new URLSearchParams()
    if (statusFilter) params.append('status', statusFilter)
    if (dateFrom) params.append('date_from', dateFrom)
    if (dateTo) params.append('date_to', dateTo)
    const query = params.toString() ? `?${params.toString()}` : ''
    get(`/orders/${query}`)
      .then(res => {
        if (res.ok) {
          const data = (extractList(res.data)).map(o => ({ ...o, status: o.current_status }))
          setOrders(data)
        }
      })
      .catch(() => setOrders([]))
      .finally(() => setLoading(false))
  }, [statusFilter, dateFrom, dateTo])

  // Fetch payment data for the selected manage order
  useEffect(() => {
    if (manageOrder?.id) {
      get('/payments/')
        .then(res => {
          if (res.ok) {
            const allPayments = res.data.results || res.data
            const p = allPayments.find(pay => pay.order === manageOrder.id)
            if (p) {
              setPayment(p)
              const proofs = p.proofs || []
              const currentProof = proofs.find(pr => pr.is_current)
              setPaymentProof(currentProof || null)
            } else {
              setPayment(null)
              setPaymentProof(null)
            }
          }
        })
        .catch(() => {
          setPayment(null)
          setPaymentProof(null)
        })
    } else {
      setPayment(null)
      setPaymentProof(null)
      setReviewRemarks('')
      setRejecting(false)
    }
  }, [manageOrder?.id])

  async function approvePayment(paymentId) {
    setReviewing(true)
    try {
      const res = await post(`/payments/${paymentId}/review/`, { decision: 'APPROVED', remarks: '' })
      if (res.ok) {
        setPayment(prev => ({ ...prev, current_status: 'APPROVED' }))
        get('/orders/').then(r => { if (r.ok) setOrders((r.data.results || r.data).map(o => ({ ...o, status: o.current_status }))) })
      }
    } catch (err) { /* silent */ }
    setReviewing(false)
  }

  async function rejectPayment(paymentId) {
    if (!reviewRemarks.trim()) return
    setReviewing(true)
    try {
      const res = await post(`/payments/${paymentId}/review/`, { decision: 'REJECTED', remarks: reviewRemarks })
      if (res.ok) {
        setPayment(prev => ({ ...prev, current_status: 'REJECTED' }))
        get('/orders/').then(r => { if (r.ok) setOrders((r.data.results || r.data).map(o => ({ ...o, status: o.current_status }))) })
      }
    } catch (err) { /* silent */ }
    setReviewing(false)
  }

  async function updateStatus(id, status) {
    setUpdating(id)
    try {
      const res = await patch(`/orders/${id}/update_status/`, { status })
      if (res.ok) {
        setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o))
        if (manageOrder?.id === id) setManageOrder({ ...manageOrder, status })
      }
    } catch (err) { /* silent */ }
    setUpdating(null)
  }

  function parseBankDetails(details) {
    if (!details) return null
    const map = {}
    details.split('\n').forEach(line => {
      const [key, ...rest] = line.split(':')
      map[key.trim().toLowerCase()] = rest.join(':').trim()
    })
    return map.bank || map['account holder'] || map.account || map.ifsc ? map : null
  }

  if (loading) return <Spinner />

  // ========== FULL PAGE MANAGE VIEW ==========
  if (manageOrder) {
    return (
      <div>
        {/* Back button */}
        <button
          onClick={() => { setManageOrder(null); setRejecting(false); setReviewRemarks('') }}
          className="text-sm text-primary-600 hover:text-primary-700 mb-4 inline-flex items-center gap-1"
        >
          &larr; Back to Orders
        </button>

        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          Manage Order #{manageOrder.order_number || manageOrder.id?.slice(0, 8)}
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LEFT COLUMN — Order Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick info bar */}
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900 text-lg">{manageOrder.user_email || manageOrder.user || '-'}</p>
                  <p className="text-sm text-gray-400">{formatPrice(manageOrder.total_amount || manageOrder.total || 0)} &bull; {manageOrder.items?.length || 0} items</p>
                </div>
                <Badge className={`text-sm px-3 py-1 ${getStatusColor(manageOrder.status)}`}>{manageOrder.status}</Badge>
              </div>
            </Card>

            {/* Customer Info */}
            <Card className="p-4">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Customer</h3>
              <div className="text-sm text-gray-700 space-y-1">
                {manageOrder.user_name && <p className="font-medium">{manageOrder.user_name}</p>}
                <p className="text-gray-500">{manageOrder.user_email || manageOrder.user || '-'}</p>
                {manageOrder.user_phone && <p className="text-gray-500">{manageOrder.user_phone}</p>}
              </div>
            </Card>

            {/* Shipping Address */}
            {(manageOrder.shipping_address_line1 || manageOrder.shipping_full_name) && (
              <Card className="p-4">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Shipping Address</h3>
                <div className="text-sm text-gray-700 space-y-1">
                  {manageOrder.shipping_full_name && <p className="font-medium">{manageOrder.shipping_full_name}</p>}
                  {manageOrder.shipping_phone && <p className="text-gray-500">{manageOrder.shipping_phone}</p>}
                  {manageOrder.shipping_address_line1 && <p>{manageOrder.shipping_address_line1}</p>}
                  {manageOrder.shipping_address_line2 && <p>{manageOrder.shipping_address_line2}</p>}
                  {(manageOrder.shipping_city || manageOrder.shipping_state || manageOrder.shipping_postal_code) && (
                    <p>{[manageOrder.shipping_city, manageOrder.shipping_state, manageOrder.shipping_postal_code].filter(Boolean).join(', ')}</p>
                  )}
                  {manageOrder.shipping_country && <p>{manageOrder.shipping_country}</p>}
                </div>
              </Card>
            )}

            {/* Items */}
            {manageOrder.items?.length > 0 && (
              <Card className="p-4">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Items</h3>
                <div className="space-y-2">
                  {manageOrder.items.map((item, idx) => (
                    <div key={item.id || idx} className="flex items-center justify-between text-sm py-2 border-b border-gray-50 last:border-0">
                      <div className="flex-1 min-w-0">
                        <p className="text-gray-800 font-medium truncate">{item.product_name || `Product #${item.product}`}</p>
                        <p className="text-xs text-gray-400">Qty: {item.quantity} &times; {formatPrice(item.unit_price || item.price || item.line_total / item.quantity)}</p>
                      </div>
                      <p className="font-semibold text-gray-900 ml-4">{formatPrice(item.line_total || 0)}</p>
                    </div>
                  ))}
                </div>
                <hr className="border-gray-100 my-3" />
                <div className="flex justify-between text-base font-bold text-gray-900">
                  <span>Total</span>
                  <span className="text-primary-600">{formatPrice(manageOrder.total_amount || manageOrder.total || 0)}</span>
                </div>
              </Card>
            )}
          </div>

          {/* RIGHT COLUMN — Actions */}
          <div className="space-y-6">
            {/* Status Update */}
            <Card className="p-4">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Update Status</h3>
              {(!payment || payment.current_status === 'APPROVED') ? (
                <div className="flex flex-wrap gap-2">
                  {statuses.map(s => (
                    <Button
                      key={s}
                      size="sm"
                      variant={manageOrder.status === s ? 'primary' : 'outline'}
                      onClick={() => updateStatus(manageOrder.id, s)}
                      disabled={updating === manageOrder.id}
                    >
                      {s}
                    </Button>
                  ))}
                </div>
              ) : (
                <div className="p-3 bg-yellow-50 rounded-lg text-sm text-yellow-700">
                  ⏳ Status updates available after payment is approved.
                </div>
              )}
            </Card>

            {/* Payment Section */}
            {payment && (
              <Card className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Payment</h3>
                  <Badge className={getStatusColor(payment.current_status)}>{payment.current_status}</Badge>
                </div>

                {/* Payment method details */}
                <div className="space-y-2 mb-4">
                  {payment.qr_code_image && (
                    <div className="border-l-4 border-blue-500 bg-blue-50/30 rounded-lg p-3">
                      <p className="text-xs font-semibold text-gray-800 mb-1">QR Code</p>
                      <img src={payment.qr_code_image} alt="QR" className="max-w-[80px] rounded border border-gray-200" />
                    </div>
                  )}
                  {payment.upi_id && (
                    <div className="border-l-4 border-green-500 bg-green-50/30 rounded-lg p-3">
                      <p className="text-xs font-semibold text-gray-800 mb-1">UPI ID</p>
                      <p className="text-sm font-mono font-semibold text-gray-700">{payment.upi_id}</p>
                    </div>
                  )}
                  {payment.payment_details && parseBankDetails(payment.payment_details) && (() => {
                    const bd = parseBankDetails(payment.payment_details)
                    return (
                      <div className="border-l-4 border-purple-500 bg-purple-50/30 rounded-lg p-3">
                        <p className="text-xs font-semibold text-gray-800 mb-1">Bank Transfer</p>
                        <div className="text-xs text-gray-600 space-y-0.5">
                          {bd.bank && <p><span className="text-gray-400">Bank:</span> {bd.bank}</p>}
                          {bd['account holder'] && <p><span className="text-gray-400">A/c Holder:</span> {bd['account holder']}</p>}
                          {bd.account && <p><span className="text-gray-400">A/c No:</span> {bd.account}</p>}
                          {bd.ifsc && <p><span className="text-gray-400">IFSC:</span> {bd.ifsc}</p>}
                        </div>
                      </div>
                    )
                  })()}
                </div>

                {/* Payment proof */}
                {paymentProof && (
                  <div className="mb-4">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Proof Uploaded</p>
                    {paymentProof.file_type === 'image' ? (
                      <img src={paymentProof.file} alt="Payment proof" className="max-w-full rounded-lg border border-gray-200" />
                    ) : (
                      <a href={paymentProof.file} target="_blank" rel="noopener noreferrer" className="text-sm text-primary-600 hover:text-primary-700 underline">
                        View {paymentProof.original_filename || 'Proof'} ({paymentProof.file_type})
                      </a>
                    )}
                    {paymentProof.customer_notes && (
                      <p className="text-xs text-gray-500 mt-1 italic">"{paymentProof.customer_notes}"</p>
                    )}
                  </div>
                )}

                {/* Approve / Reject */}
                {payment.current_status === 'PROOF_UPLOADED' && (
                  <div className="space-y-3">
                    <Button className="w-full" onClick={() => approvePayment(payment.id)} disabled={reviewing}>
                      {reviewing ? 'Processing...' : '✅ Approve Payment'}
                    </Button>
                    <Button className="w-full" variant="outline" onClick={() => setRejecting(!rejecting)} disabled={reviewing}>
                      ❌ Reject
                    </Button>
                    {rejecting && (
                      <div className="space-y-2">
                        <textarea
                          rows={3}
                          value={reviewRemarks}
                          onChange={e => setReviewRemarks(e.target.value)}
                          placeholder="Reason for rejection..."
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        />
                        <Button className="w-full" variant="danger" onClick={() => rejectPayment(payment.id)} disabled={reviewing || !reviewRemarks.trim()}>
                          Confirm Rejection
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {/* Approved — Download receipt */}
                {payment.current_status === 'APPROVED' && (
                  <div className="bg-green-50 rounded-lg p-4 text-center">
                    <p className="text-sm text-green-700 font-medium mb-3">✓ Payment Approved</p>
                    <Button
                      variant="outline"
                      onClick={() => downloadFile(`/payments/${payment.id}/download_receipt/`, `receipt_${manageOrder.order_number || manageOrder.id}.pdf`)}
                    >
                      <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      Download Receipt (PDF)
                    </Button>
                  </div>
                )}

                {/* Rejected */}
                {payment.current_status === 'REJECTED' && payment.admin_remarks && (
                  <div className="p-3 bg-red-50 rounded-lg text-sm text-red-700">
                    Rejected: {payment.admin_remarks}
                  </div>
                )}
              </Card>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Orders Management</h1>

      {/* Filters */}
      <Card className="p-4 mb-6 bg-white shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="PROCESSING">Processing</option>
              <option value="SHIPPED">Shipped</option>
              <option value="DELIVERED">Delivered</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Date From</label>
            <input
              type="date"
              value={dateFrom}
              onChange={e => setDateFrom(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Date To</label>
            <input
              type="date"
              value={dateTo}
              onChange={e => setDateTo(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </Card>

      {/* Orders Table */}
      {orders.length > 0 ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left text-gray-500">
                  <th className="px-4 py-3 font-medium">ID</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Items</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">#{order.id.slice(0, 8)}</td>
                    <td className="px-4 py-3">{order.user_email || order.user || '-'}</td>
                    <td className="px-4 py-3">{order.items?.length || 0}</td>
                    <td className="px-4 py-3 font-medium">{formatPrice(order.total_amount || order.total)}</td>
                    <td className="px-4 py-3">
                      <Badge className={getStatusColor(order.current_status)}>{order.current_status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{formatDate(order.created_at)}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => setViewOrder(order)}>
                          View
                        </Button>
                        <Button size="sm" onClick={() => setManageOrder(order)}>
                          Manage
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <EmptyState emoji="📋" title="No orders yet" />
      )}

      {/* View Modal (read-only) */}
      <Modal isOpen={!!viewOrder} onClose={() => setViewOrder(null)} title={`Order #${viewOrder?.order_number || viewOrder?.id?.slice(0, 8) || ''}`}>
        {viewOrder && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <Badge className={getStatusColor(viewOrder.status)}>{viewOrder.status}</Badge>
              <span className="text-xs text-gray-400">{formatDate(viewOrder.created_at)}</span>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Customer</p>
              <div className="text-gray-700 space-y-0.5">
                {viewOrder.user_name && <p className="font-medium">{viewOrder.user_name}</p>}
                <p className="text-gray-500">{viewOrder.user_email || viewOrder.user || '-'}</p>
                {viewOrder.user_phone && <p className="text-gray-500">{viewOrder.user_phone}</p>}
              </div>
            </div>
            {(viewOrder.shipping_address_line1 || viewOrder.shipping_full_name) && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Shipping Address</p>
                <div className="text-gray-700 space-y-0.5">
                  {viewOrder.shipping_full_name && <p className="font-medium">{viewOrder.shipping_full_name}</p>}
                  {viewOrder.shipping_phone && <p className="text-gray-500">{viewOrder.shipping_phone}</p>}
                  {viewOrder.shipping_address_line1 && <p>{viewOrder.shipping_address_line1}</p>}
                  {viewOrder.shipping_address_line2 && <p>{viewOrder.shipping_address_line2}</p>}
                  {(viewOrder.shipping_city || viewOrder.shipping_state || viewOrder.shipping_postal_code) && (
                    <p>{[viewOrder.shipping_city, viewOrder.shipping_state, viewOrder.shipping_postal_code].filter(Boolean).join(', ')}</p>
                  )}
                  {viewOrder.shipping_country && <p>{viewOrder.shipping_country}</p>}
                </div>
              </div>
            )}
            {viewOrder.items?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Items</p>
                <div className="space-y-1.5">
                  {viewOrder.items.map((item, idx) => (
                    <div key={item.id || idx} className="flex items-center justify-between text-sm py-1.5 border-b border-gray-50 last:border-0">
                      <div className="flex-1 min-w-0">
                        <p className="text-gray-800 truncate">{item.product_name || `Product #${item.product}`}</p>
                        <p className="text-xs text-gray-400">Qty: {item.quantity} &times; {formatPrice(item.unit_price || item.price || item.line_total / item.quantity)}</p>
                      </div>
                      <p className="font-medium text-gray-900 ml-3">{formatPrice(item.line_total || 0)}</p>
                    </div>
                  ))}
                </div>
                <hr className="border-gray-100 my-2" />
                <div className="flex justify-between text-sm font-bold text-gray-900">
                  <span>Total</span>
                  <span className="text-primary-600">{formatPrice(viewOrder.total_amount || viewOrder.total || 0)}</span>
                </div>
              </div>
            )}
            <div className="pt-2">
              <Button variant="outline" onClick={() => setViewOrder(null)} className="w-full">Close</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
