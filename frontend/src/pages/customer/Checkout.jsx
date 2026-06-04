import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { get, post, patch } from '../../api/client'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'
import Input from '../../components/ui/Input'
import EmptyState from '../../components/ui/EmptyState'
import { formatPrice } from '../../utils/formatters'

export default function Checkout() {
  const { items, totalAmount, clearCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [placedOrder, setPlacedOrder] = useState(null)
  const [savedAddresses, setSavedAddresses] = useState([])
  const [selectedAddressId, setSelectedAddressId] = useState('')
  const [useNewAddress, setUseNewAddress] = useState(false)
  const [showAddressOptions, setShowAddressOptions] = useState(null)
  const [showNewAddress, setShowNewAddress] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('online')
  const [address, setAddress] = useState({
    full_name: '',
    phone: '',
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

  async function handleAddressClick(addr) {
    if (addr.id === selectedAddressId) return
    setSelectedAddressId(addr.id)
    setUseNewAddress(false)
    setShowAddressOptions(addr.id)
  }

  async function selectForOrder(addressId) {
    setSelectedAddressId(addressId)
    setShowAddressOptions(null)
  }

  async function makeAddressPrimary(addr) {
    try {
      const res = await patch(`/auth/addresses/${addr.id}/`, { is_primary: true })
      if (res.ok) {
        const addrRes = await get('/auth/addresses/')
        if (addrRes.ok) {
          setSavedAddresses(addrRes.data)
        }
      }
    } catch (err) {}
    setShowAddressOptions(null)
  }

  if (items.length === 0 && !submitting) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20">
        <EmptyState emoji="🛒" title="Your cart is empty" description="Add some items before checking out.">
          <Button onClick={() => navigate('/products')}>Browse Products</Button>
        </EmptyState>
      </div>
    )
  }

  const discount = items.reduce((s, i) => s + (((i.product_price || i.base_price) * i.quantity) - (i.line_total || ((i.product_price || i.base_price) * i.quantity))), 0)
  const netTotal = totalAmount
  const cgst = Math.round(netTotal * 0.09 * 100) / 100
  const sgst = Math.round(netTotal * 0.09 * 100) / 100
  const grandTotal = netTotal + cgst + sgst

  function getSelectedAddress() {
    if (showNewAddress || (savedAddresses.length === 0 && address.street)) return null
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
        payment_method: paymentMethod,
      }
    } else {
      payload = {
        items: items.map(i => ({ product: i.product, quantity: i.quantity })),
        shipping_address: address.street,
        shipping_city: address.city,
        shipping_state: address.state,
        shipping_postal_code: address.zip,
        shipping_country: address.country,
        payment_method: paymentMethod,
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
      {!placedOrder ? (
        <>
          <h1 className="text-2xl font-bold text-gray-900 mb-8">Checkout</h1>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Card className="p-6">
                <h2 className="text-lg font-semibold mb-4">Shipping Address</h2>
                {error && (
                  <div className="text-sm p-3 rounded-lg mb-4 bg-red-50 text-red-600">{error}</div>
                )}

                <form onSubmit={handleSubmit}>
                  {/* Saved Addresses */}
                  {savedAddresses.length > 0 && (
                    <div className="space-y-3 mb-4">
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Saved Addresses</h3>
                      {savedAddresses.map(addr => {
                        const isSelected = selectedAddressId === addr.id
                        const showingOptions = showAddressOptions === addr.id
                        return (
                          <div key={addr.id}>
                            <div
                              className={`relative border-2 rounded-xl p-4 cursor-pointer transition-all ${
                                isSelected
                                  ? 'border-primary-500 bg-primary-50/30'
                                  : 'border-gray-200 hover:border-gray-300 bg-white'
                              }`}
                              onClick={() => handleAddressClick(addr)}
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex items-start gap-3">
                                  {/* Radio indicator */}
                                  <div className={`w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center shrink-0 ${
                                    isSelected ? 'border-primary-500' : 'border-gray-300'
                                  }`}>
                                    {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-primary-500" />}
                                  </div>
                                  <div>
                                    <p className="text-sm text-gray-700">{addr.address}</p>
                                    <p className="text-sm text-gray-500">{addr.city}, {addr.state}, {addr.postal_code}</p>
                                    <p className="text-sm text-gray-500">{addr.country}</p>
                                  </div>
                                </div>
                                {addr.is_primary && (
                                  <span className="text-[10px] font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0 ml-2">
                                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                    </svg>
                                    Primary
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Options for non-primary selected address */}
                            {showingOptions && !addr.is_primary && (
                              <div className="mt-2 ml-7 flex gap-2 animate-fadeIn">
                                <Button
                                  size="sm"
                                  onClick={(e) => { e.stopPropagation(); selectForOrder(addr.id) }}
                                >
                                  Use for this order
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={(e) => { e.stopPropagation(); makeAddressPrimary(addr) }}
                                >
                                  Make Primary
                                </Button>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}

                  {/* Toggle new address form */}
                  {savedAddresses.length > 0 && (
                    <button
                      type="button"
                      onClick={() => { setShowNewAddress(!showNewAddress); setUseNewAddress(!showNewAddress) }}
                      className="text-sm text-primary-600 hover:text-primary-700 font-medium mb-4 flex items-center gap-1"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Add new address
                    </button>
                  )}

                  {/* New address form */}
                  {(showNewAddress || savedAddresses.length === 0) && (
                    <div className="space-y-4 mb-4">
                      {savedAddresses.length === 0 && (
                        <p className="text-sm text-gray-500 mb-2">No saved addresses. Please enter your shipping details below.</p>
                      )}
                      <div className="grid grid-cols-2 gap-4">
                        <Input label="Full Name" name="full_name" value={address.full_name} onChange={e => setAddress({ ...address, full_name: e.target.value })} />
                        <Input label="Phone" name="phone" value={address.phone} onChange={e => setAddress({ ...address, phone: e.target.value })} />
                      </div>
                      <Input label="Street Address" name="street" value={address.street} onChange={e => setAddress({ ...address, street: e.target.value })} />
                      <div className="grid grid-cols-2 gap-4">
                        <Input label="City" name="city" value={address.city} onChange={e => setAddress({ ...address, city: e.target.value })} />
                        <Input label="State" name="state" value={address.state} onChange={e => setAddress({ ...address, state: e.target.value })} />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <Input label="ZIP Code" name="zip" value={address.zip} onChange={e => setAddress({ ...address, zip: e.target.value })} />
                        <Input label="Country" name="country" value={address.country} disabled />
                      </div>
                    </div>
                  )}

                  {/* Payment Method */}
                  <div className="mb-4">
                    <h3 className="text-sm font-medium text-gray-700 mb-3">Payment Method</h3>
                    <div className="space-y-2">
                      <label className={`flex items-center gap-3 p-3 border-2 rounded-xl cursor-pointer transition-all ${
                        paymentMethod === 'online' ? 'border-primary-500 bg-primary-50/30' : 'border-gray-200 hover:border-gray-300'
                      }`}>
                        <input type="radio" name="payment_method" value="online" checked={paymentMethod === 'online'} onChange={e => setPaymentMethod(e.target.value)} className="sr-only" />
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          paymentMethod === 'online' ? 'border-primary-500' : 'border-gray-300'
                        }`}>
                          {paymentMethod === 'online' && <div className="w-2.5 h-2.5 rounded-full bg-primary-500" />}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">Pay Online</p>
                          <p className="text-xs text-gray-500">QR / UPI / Bank Transfer</p>
                        </div>
                      </label>
                      <label className={`flex items-center gap-3 p-3 border-2 rounded-xl cursor-pointer transition-all ${
                        paymentMethod === 'cod' ? 'border-primary-500 bg-primary-50/30' : 'border-gray-200 hover:border-gray-300'
                      }`}>
                        <input type="radio" name="payment_method" value="cod" checked={paymentMethod === 'cod'} onChange={e => setPaymentMethod(e.target.value)} className="sr-only" />
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          paymentMethod === 'cod' ? 'border-primary-500' : 'border-gray-300'
                        }`}>
                          {paymentMethod === 'cod' && <div className="w-2.5 h-2.5 rounded-full bg-primary-500" />}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">Cash on Delivery</p>
                          <p className="text-xs text-gray-500">Pay with cash upon delivery</p>
                        </div>
                      </label>
                    </div>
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
                  {items.map(item => {
                    const origLineTotal = (item.product_price || item.base_price) * item.quantity
                    const discLineTotal = item.line_total || origLineTotal
                    return (
                      <div key={item.id || item.product} className="border-b border-beige-100 pb-2">
                        <div className="flex justify-between">
                          <span className="text-gray-600 truncate">{item.product_name} &times; {item.quantity} = </span>
                          <span className="font-medium">{formatPrice(discLineTotal)}</span>
                        </div>
                        {item.offer_info ? (
                          <div className="text-xs text-right mt-0.5 space-y-0.5">
                            <span className="text-gray-400 line-through mr-2">{formatPrice(origLineTotal)}</span>
                            <span className="text-green-600 font-medium">Offer: {item.offer_info.name}</span>
                            <p className="text-green-600">Save {formatPrice(origLineTotal - discLineTotal)}</p>
                          </div>
                        ) : (
                          <p className="text-xs text-gray-400 text-right mt-0.5">{formatPrice(item.product_price || item.base_price)} each</p>
                        )}
                      </div>
                    )
                  })}
                  <hr className="border-gray-200" />
                  <div className="flex justify-between">
                    <span className="text-gray-600">Original Total</span>
                    <span className="font-medium">{formatPrice(items.reduce((s, i) => s + ((i.product_price || i.base_price) * i.quantity), 0))}</span>
                  </div>
                  {items.some(i => i.offer_info) && (
                    <div className="flex justify-between text-green-600">
                      <span className="font-medium">Discount</span>
                      <span>-{formatPrice(items.reduce((s, i) => s + (((i.product_price || i.base_price) * i.quantity) - (i.line_total || ((i.product_price || i.base_price) * i.quantity))), 0))}</span>
                    </div>
                  )}
                  <hr className="border-gray-200" />
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>CGST (9%)</span>
                    <span>{formatPrice(cgst)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>SGST (9%)</span>
                    <span>{formatPrice(sgst)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Shipping</span>
                    <span>FREE</span>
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
        </>
      ) : (
        <div className="max-w-3xl mx-auto">
          <PaymentSection orderId={placedOrder.id} paymentId={placedOrder.payment?.id} />
        </div>
      )}
    </div>
  )
}

function PaymentSection({ orderId, paymentId }) {
  const [config, setConfig] = useState(null)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [file, setFile] = useState(null)
  const [notes, setNotes] = useState('')
  const [selectedMethod, setSelectedMethod] = useState('')
  const [uploaded, setUploaded] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    get('/payments/config/')
      .then(res => {
        if (res.ok) setConfig(res.data)
      })
      .finally(() => setLoading(false))
      .catch(() => setLoading(false))
  }, [])

  async function handleUpload(e) {
    e.preventDefault()
    if (!file) return setError('Please select a file')
    setUploading(true)
    setError('')
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('customer_notes', notes)
      formData.append('chosen_method', selectedMethod)
      const res = await post(`/payments/${paymentId}/upload_proof/`, formData)
      if (res.ok) {
        setUploaded(true)
      } else {
        const m = Object.values(res.data || {}).flat().join(', ')
        setError(m || 'Upload failed')
      }
    } catch (err) {
      setError('Upload failed. Please try again.')
    }
    setUploading(false)
  }

  if (loading) return <Card className="p-6 mt-8"><Spinner /></Card>
  if (uploaded) {
    return (
      <Card className="p-6 mt-8 text-center">
        <h2 className="text-lg font-semibold text-green-700 mb-2">Payment Proof Submitted!</h2>
        <p className="text-sm text-gray-600 mb-4">Your payment proof has been uploaded. The admin will verify it shortly.</p>
        <Link to={`/orders/${orderId}`}><Button>View Order</Button></Link>
      </Card>
    )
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

  return (
    <Card className="p-6 mt-8">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Make Payment</h2>
      <p className="text-sm text-gray-500 mb-5">Choose any one of the following methods to pay, then upload the proof below.</p>

      {/* Payment Methods - 3 Independent Options */}
      <div className="space-y-4 mb-6">
        {/* Option 1: QR Code */}
        {config?.qr_code_image && (
          <div className="border-l-4 border-blue-500 bg-white rounded-xl shadow-sm p-5 flex items-start gap-5">
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 text-sm font-bold flex items-center justify-center shrink-0 mt-1">1</div>
            <div className="flex-1">
              <h3 className="text-base font-semibold text-gray-900 mb-2">Pay via QR Code</h3>
              <div className="text-center sm:text-left">
                <img src={config.qr_code_image} alt="QR" className="max-w-[130px] rounded-lg shadow-sm border border-gray-100 inline-block" />
              </div>
              <p className="text-xs text-gray-400 mt-2">Open any UPI app and scan this QR code to pay.</p>
            </div>
          </div>
        )}

        {/* Option 2: UPI ID */}
        {config?.upi_id && (
          <div className="border-l-4 border-green-500 bg-white rounded-xl shadow-sm p-5 flex items-start gap-5">
            <div className="w-10 h-10 rounded-full bg-green-100 text-green-700 text-sm font-bold flex items-center justify-center shrink-0 mt-1">2</div>
            <div className="flex-1">
              <h3 className="text-base font-semibold text-gray-900 mb-2">Pay via UPI ID</h3>
              <div className="bg-gray-50 rounded-lg px-4 py-3 text-sm font-mono font-semibold text-gray-800 border border-gray-200 inline-block">
                {config.upi_id}
              </div>
              <p className="text-xs text-gray-400 mt-2">Send payment directly to this UPI ID from any UPI app.</p>
            </div>
          </div>
        )}

        {/* Option 3: Bank Transfer */}
        {parseBankDetails(config?.payment_details) && (
          <div className="border-l-4 border-purple-500 bg-white rounded-xl shadow-sm p-5 flex items-start gap-5">
            <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-700 text-sm font-bold flex items-center justify-center shrink-0 mt-1">3</div>
            <div className="flex-1">
              <h3 className="text-base font-semibold text-gray-900 mb-2">Pay via Bank Transfer</h3>
              <div className="text-xs space-y-1 text-gray-600 bg-gray-50 rounded-lg p-3 border border-gray-100">
                {parseBankDetails(config.payment_details).bank && (
                  <p><span className="text-gray-400">Bank:</span> {parseBankDetails(config.payment_details).bank}</p>
                )}
                {parseBankDetails(config.payment_details)['account holder'] && (
                  <p><span className="text-gray-400">A/c Holder:</span> {parseBankDetails(config.payment_details)['account holder']}</p>
                )}
                {parseBankDetails(config.payment_details).account && (
                  <p><span className="text-gray-400">A/c No:</span> {parseBankDetails(config.payment_details).account}</p>
                )}
                {parseBankDetails(config.payment_details).ifsc && (
                  <p><span className="text-gray-400">IFSC:</span> {parseBankDetails(config.payment_details).ifsc}</p>
                )}
              </div>
              <p className="text-xs text-gray-400 mt-2">NEFT / IMPS / RTGS transfer.</p>
            </div>
          </div>
        )}
      </div>

      <hr className="my-4 border-gray-200" />
      <h3 className="text-sm font-medium text-gray-900 mb-3">Upload Payment Proof</h3>
      <p className="text-xs text-gray-400 mb-3">After making the payment via any method above, upload the screenshot or transaction receipt here.</p>

      <form onSubmit={handleUpload} className="space-y-4">
        {error && <div className="text-sm p-3 rounded-lg bg-red-50 text-red-600">{error}</div>}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Select Payment Method <span className="text-red-500">*</span></label>
          <select
            value={selectedMethod}
            onChange={e => setSelectedMethod(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
            required
          >
            <option value="">-- Choose a payment method --</option>
            {config?.qr_code_image && <option value="qr_code">QR Code</option>}
            {config?.upi_id && <option value="upi_id">UPI ID</option>}
            {config?.payment_details && <option value="bank_transfer">Bank Transfer</option>}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Screenshot / PDF *</label>
          <input
            type="file"
            accept="image/*,.pdf"
            onChange={e => setFile(e.target.files[0])}
            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optional)</label>
          <textarea
            rows={2}
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Any additional info..."
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
        <Button type="submit" disabled={uploading}>{uploading ? 'Uploading...' : 'Submit Proof'}</Button>
      </form>
    </Card>
  )
}
