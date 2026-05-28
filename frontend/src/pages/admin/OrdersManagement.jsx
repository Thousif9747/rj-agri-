import { useState, useEffect } from 'react'
import { get, patch, extractList } from '../../api/client'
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
  const [selected, setSelected] = useState(null)
  const [updating, setUpdating] = useState(null)

  useEffect(() => {
    get('/orders/')
      .then(res => {
        if (res.ok) setOrders(extractList(res.data))
      })
      .finally(() => setLoading(false))
  }, [])

  async function updateStatus(id, status) {
    setUpdating(id)
    const res = await patch(`/orders/${id}/update_status/`, { status })
    if (res.ok) {
      setOrders(prev => prev.map(o => o.id === id ? { ...o, current_status: status } : o))
      if (selected?.id === id) setSelected({ ...selected, current_status: status })
    }
    setUpdating(null)
  }

  if (loading) return <Spinner />

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Orders Management</h1>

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
                    <td className="px-4 py-3 font-medium">#{order.id}</td>
                    <td className="px-4 py-3">{order.user_email || order.user || '-'}</td>
                    <td className="px-4 py-3">{order.items?.length || 0}</td>
                    <td className="px-4 py-3 font-medium">{formatPrice(order.total_amount || order.total)}</td>
                    <td className="px-4 py-3">
                      <Badge className={getStatusColor(order.current_status)}>{order.current_status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{formatDate(order.created_at)}</td>
                    <td className="px-4 py-3">
                      <Button size="sm" variant="outline" onClick={() => setSelected(order)}>Manage</Button>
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

      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title={`Order #${selected?.id}`}>
        {selected && (
          <div className="space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Status</span>
              <span><Badge className={getStatusColor(selected.status)}>{selected.status}</Badge></span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Total</span>
              <span className="font-medium">{formatPrice(selected.total_amount || selected.total)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Customer</span>
              <span className="font-medium">{selected.user_email || selected.user || '-'}</span>
            </div>
            <hr className="border-gray-200" />
            <div>
              <p className="text-sm font-medium text-gray-900 mb-2">Update Status</p>
              <div className="flex flex-wrap gap-2">
                {statuses.map(s => (
                  <Button
                    key={s}
                    size="sm"
                    variant={selected.status === s ? 'primary' : 'outline'}
                    onClick={() => updateStatus(selected.id, s)}
                    disabled={updating === selected.id}
                  >
                    {s}
                  </Button>
                ))}
              </div>
            </div>
            {selected.shipping_address && (
              <>
                <hr className="border-gray-200" />
                <div>
                  <p className="text-sm font-medium text-gray-900 mb-1">Shipping Address</p>
                  <p className="text-sm text-gray-600">{selected.shipping_address}</p>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
