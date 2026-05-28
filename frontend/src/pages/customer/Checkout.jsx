import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { post } from '../../api/client'
import { useCart } from '../../context/CartContext'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import EmptyState from '../../components/ui/EmptyState'
import { formatPrice } from '../../utils/formatters'
import { SHIPPING_COST, FREE_SHIPPING_MIN } from '../../utils/constants'

export default function Checkout() {
  const { items, totalAmount, clearCart } = useCart()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [address, setAddress] = useState({
    street: '',
    city: '',
    state: '',
    zip: '',
    country: 'India',
  })

  if (items.length === 0 && !submitting) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20">
        <EmptyState emoji="🛒" title="Your cart is empty" description="Add some items before checking out.">
          <Button onClick={() => navigate('/products')}>Browse Products</Button>
        </EmptyState>
      </div>
    )
  }

  const shipping = totalAmount >= FREE_SHIPPING_MIN ? 0 : SHIPPING_COST
  const grandTotal = totalAmount + shipping

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!address.street || !address.city || !address.state || !address.zip) {
      setError('Please fill in all address fields')
      return
    }
    setSubmitting(true)
    const res = await post('/orders/', {
      items: items.map(i => ({ product: i.product, quantity: i.quantity })),
      shipping_address: `${address.street}, ${address.city}, ${address.state}, ${address.zip}, ${address.country}`,
    })
    if (res.ok) {
      clearCart()
      navigate(`/orders/${res.data.id}`)
    } else {
      setError(res.data?.detail || 'Failed to place order. Please try again.')
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Shipping Address</h2>
            {error && (
              <div className="text-sm p-3 rounded-lg mb-4 bg-red-50 text-red-600">{error}</div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input label="Street Address" name="street" value={address.street} onChange={e => setAddress({ ...address, street: e.target.value })} />
              <div className="grid grid-cols-2 gap-4">
                <Input label="City" name="city" value={address.city} onChange={e => setAddress({ ...address, city: e.target.value })} />
                <Input label="State" name="state" value={address.state} onChange={e => setAddress({ ...address, state: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input label="ZIP Code" name="zip" value={address.zip} onChange={e => setAddress({ ...address, zip: e.target.value })} />
                <Input label="Country" name="country" value={address.country} disabled />
              </div>
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? 'Placing Order...' : `Place Order - ${formatPrice(grandTotal)}`}
              </Button>
            </form>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card className="p-6 sticky top-24">
            <h2 className="text-lg font-semibold mb-4">Order Summary</h2>
            <div className="space-y-3 text-sm">
              {items.map(item => (
                <div key={item.id || item.product} className="flex justify-between">
                  <span className="text-gray-600 truncate">{item.product_name} x{item.quantity}</span>
                  <span className="font-medium">{formatPrice(item.line_total || ((item.product_price || item.base_price) * item.quantity))}</span>
                </div>
              ))}
              <hr className="border-gray-200" />
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium">{formatPrice(totalAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Shipping</span>
                <span className={shipping === 0 ? 'text-green-600 font-medium' : 'font-medium'}>
                  {shipping === 0 ? 'FREE' : formatPrice(shipping)}
                </span>
              </div>
              <hr className="border-gray-200" />
              <div className="flex justify-between text-base">
                <span className="font-semibold">Total</span>
                <span className="font-bold text-primary-600">{formatPrice(grandTotal)}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
