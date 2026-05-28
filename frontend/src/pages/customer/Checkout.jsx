import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { get, post } from '../../api/client'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import EmptyState from '../../components/ui/EmptyState'
import { formatPrice } from '../../utils/formatters'
import { SHIPPING_COST, FREE_SHIPPING_MIN } from '../../utils/constants'

export default function Checkout() {
  const { items, totalAmount, clearCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [savedAddresses, setSavedAddresses] = useState([])
  const [selectedAddressId, setSelectedAddressId] = useState('')
  const [useNewAddress, setUseNewAddress] = useState(false)
  const [address, setAddress] = useState({
    street: '',
    city: '',
    state: '',
    zip: '',
    country: 'India',
  })

  useEffect(() => {
    if (user) {
      get('/auth/addresses/').then(res => {
        if (res.ok && res.data.length > 0) {
          setSavedAddresses(res.data)
          const primary = res.data.find(a => a.is_primary)
          if (primary) setSelectedAddressId(primary.id)
        }
      })
    }
  }, [user])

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

  function getSelectedAddress() {
    if (useNewAddress) return null
    return savedAddresses.find(a => a.id === selectedAddressId)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const selected = getSelectedAddress()
    if (!selected && (!address.street || !address.city || !address.state || !address.zip)) {
      setError('Please select or enter a shipping address')
      return
    }
    setSubmitting(true)

    let payload
    if (selected) {
      payload = {
        items: items.map(i => ({ product: i.product, quantity: i.quantity })),
        address_id: selected.id,
      }
    } else {
      payload = {
        items: items.map(i => ({ product: i.product, quantity: i.quantity })),
        shipping_address: address.street,
        shipping_city: address.city,
        shipping_state: address.state,
        shipping_postal_code: address.zip,
        shipping_country: address.country,
      }
    }

    const res = await post('/orders/', payload)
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

            {savedAddresses.length > 0 && (
              <div className="mb-6 space-y-2">
                {savedAddresses.map(addr => (
                  <label key={addr.id} className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${!useNewAddress && selectedAddressId === addr.id ? 'border-primary-500 bg-primary-50' : 'border-beige-200 hover:bg-beige-50'}`}>
                    <input
                      type="radio"
                      name="saved_address"
                      checked={!useNewAddress && selectedAddressId === addr.id}
                      onChange={() => { setSelectedAddressId(addr.id); setUseNewAddress(false) }}
                      className="mt-1 h-4 w-4 text-primary-600 border-gray-300"
                    />
                    <div className="text-sm">
                      <p className="text-gray-600">{addr.address}</p>
                      <p className="text-gray-600">{addr.city}, {addr.state} {addr.postal_code}</p>
                      {addr.is_primary && <span className="text-xs bg-primary-100 text-primary-700 px-1.5 py-0.5 rounded font-semibold">Primary</span>}
                    </div>
                  </label>
                ))}
                <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${useNewAddress ? 'border-primary-500 bg-primary-50' : 'border-beige-200 hover:bg-beige-50'}`}>
                  <input
                    type="radio"
                    name="saved_address"
                    checked={useNewAddress}
                    onChange={() => setUseNewAddress(true)}
                    className="mt-1 h-4 w-4 text-primary-600 border-gray-300"
                  />
                  <span className="text-sm font-medium text-gray-700">Use a new address</span>
                </label>
              </div>
            )}

            {(!savedAddresses.length || useNewAddress) && (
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
              </form>
            )}

            <Button onClick={handleSubmit} className="w-full mt-4" disabled={submitting}>
              {submitting ? 'Placing Order...' : `Place Order - ${formatPrice(grandTotal)}`}
            </Button>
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
