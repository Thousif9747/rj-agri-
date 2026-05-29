import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { get } from '../../api/client'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import Button from '../../components/ui/Button'
import { formatDateTime, formatPrice, getStatusColor } from '../../utils/formatters'

const statusSteps = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED']
const statusIndex = s => statusSteps.indexOf(s)

export default function OrderTracking() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    get(`/orders/${id}/`)
      .then(res => {
        if (res.ok) setOrder(res.data)
        else if (res.status === 404) setNotFound(true)
      })
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner /></div>
  if (notFound) return <div className="max-w-4xl mx-auto px-4 py-20"><EmptyState emoji="404" title="Order not found"><Link to="/orders"><Button variant="outline">Back to Orders</Button></Link></EmptyState></div>

  const currentStep = statusIndex(order.current_status)

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/orders" className="text-sm text-primary-600 hover:text-primary-700 mb-4 inline-block">&larr; Back to Orders</Link>

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Order #{order.id}</h1>
          <p className="text-sm text-gray-500 mt-1">Placed on {formatDateTime(order.created_at)}</p>
        </div>
        <Badge className={`text-sm px-3 py-1 ${getStatusColor(order.current_status)}`}>{order.current_status}</Badge>
      </div>

      <Card className="p-6 mb-8">
        <h2 className="text-lg font-semibold mb-6">Order Status</h2>
        <div className="relative">
          <div className="hidden sm:block absolute top-1/2 left-0 right-0 h-0.5 bg-gray-200 -translate-y-1/2" />
          <div
            className="hidden sm:block absolute top-1/2 left-0 h-0.5 bg-primary-500 -translate-y-1/2 transition-all duration-500"
            style={{ width: `${Math.max(0, currentStep) * (100 / (statusSteps.length - 1))}%` }}
          />
          <div className="flex justify-between relative">
            {statusSteps.map((s, i) => {
              const done = i <= currentStep
              const isCurrent = i === currentStep
              return (
                <div key={s} className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold z-10 transition-colors ${
                    done ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-500'
                  } ${isCurrent ? 'ring-4 ring-primary-200' : ''}`}>
                    {done ? '✓' : i + 1}
                  </div>
                  <span className={`text-xs mt-2 font-medium ${done ? 'text-primary-600' : 'text-gray-400'}`}>
                    {s.charAt(0) + s.slice(1).toLowerCase()}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">Items</h2>
          <div className="space-y-3">
            {(order.items || []).map(item => (
              <div key={item.id || item.product} className="flex justify-between text-sm">
                <span className="text-gray-600">{item.product_name || `Product #${item.product}`} x{item.quantity}</span>
                <span className="font-medium">{formatPrice(item.line_total || 0)}</span>
              </div>
            ))}
          </div>
          <hr className="my-3 border-gray-200" />
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Total</span>
            <span className="font-bold text-primary-600">{formatPrice(order.total_amount || order.total || 0)}</span>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">Shipping Address</h2>
          <div className="text-sm text-gray-600 space-y-1">
            {order.shipping_full_name && <p className="font-medium text-gray-900">{order.shipping_full_name}</p>}
            {order.shipping_phone && <p>{order.shipping_phone}</p>}
            <p>{order.shipping_address_line1}</p>
            <p>{[order.shipping_city, order.shipping_state, order.shipping_postal_code].filter(Boolean).join(', ')}</p>
            {order.shipping_country && <p>{order.shipping_country}</p>}
          </div>
          {order.payment_status && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Payment</span>
                <Badge className={order.payment_status === 'PAID' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                  {order.payment_status}
                </Badge>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
