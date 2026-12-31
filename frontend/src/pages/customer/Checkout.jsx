import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { get, post } from '../../api/client'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import Input from '../../components/ui/Input'
import Modal from '../../components/ui/Modal'
import { formatPrice } from '../../utils/formatters'
import { useLanguage } from '../../context/LanguageContext'
import { LoaderCircle, LocateFixed, MapPin, ArrowRight, ArrowLeft, Check, ShieldCheck, Plus } from 'lucide-react'

export default function Checkout() {
  const { items, clearCart, directCheckoutItem, setDirectCheckoutItem, clearDirectCheckout } = useCart()
  const { user, startGuestCheckout, fetchProfile } = useAuth()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { t } = useLanguage()

  const [step, setStep] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [savedAddresses, setSavedAddresses] = useState([])
  const [selectedAddressId, setSelectedAddressId] = useState('')
  const [showNewAddress, setShowNewAddress] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('online')
  const [paymentConfig, setPaymentConfig] = useState(null)
  const [fetchingConfig, setFetchingConfig] = useState(false)
  const [proofFile, setProofFile] = useState(null)
  const [chosenMethod, setChosenMethod] = useState('')
  const [customerNotes, setCustomerNotes] = useState('')
  const [showQrPopup, setShowQrPopup] = useState(false)
  const [locationLoading, setLocationLoading] = useState(false)
  const [serviceability, setServiceability] = useState(null)
  const [address, setAddress] = useState({
    full_name: '', phone: '', street: '', city: '', state: '', zip: '', country: 'India',
  })

  useEffect(() => {
    if (user) {
      get('/auth/addresses/').then(res => {
        if (res.ok && Array.isArray(res.data) && res.data.length > 0) {
          setSavedAddresses(res.data)
          const primary = res.data.find(a => a.is_primary) || res.data[0]
          setSelectedAddressId(primary.id)
        }
      }).catch(() => {})
    }
  }, [user])

  useEffect(() => {
    if (paymentMethod === 'online' && !paymentConfig) {
      setFetchingConfig(true)
      get('/payments/config/')
        .then(res => {
          if (res.ok) {
            setPaymentConfig(res.data)
            setPaymentMethod(current => res.data.available_methods?.includes(current) ? current : (res.data.available_methods?.[0] || ''))
          }
          else setPaymentConfig(null)
        })
        .catch(() => setPaymentConfig(null))
        .finally(() => setFetchingConfig(false))
    }
  }, [paymentMethod, paymentConfig])

  async function checkServiceability(payload) {
    try {
      const res = await post('/serviceability/check/', payload)
      const rawResult = res.ok ? res.data : {
        serviceable: false,
        message: res.data?.detail || 'Unable to verify delivery availability.',
      }
      const result = {
        ...rawResult,
        message: rawResult.message || (rawResult.serviceable
          ? `${t('service.available')}${rawResult.area?.name ? ` ${rawResult.area.name}` : ''}`
          : t('service.unavailable')),
      }
      setServiceability(result)
      return result
    } catch {
      const result = { serviceable: false, code: 'LOCATION_LOOKUP_FAILED', message: 'Unable to check this location right now. Enter your 6-digit PIN code manually.' }
      setServiceability(result)
      return result
    }
  }

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      setServiceability({ serviceable: false, message: 'Current location is not supported by this browser. Enter your PIN code manually.' })
      return
    }
    setLocationLoading(true)
    navigator.geolocation.getCurrentPosition(
      async position => {
        try {
          const result = await checkServiceability({ latitude: position.coords.latitude, longitude: position.coords.longitude })
          if (result.address) {
            setAddress(current => ({
              ...current,
              street: result.address.display_name || result.address.street || current.street,
              city: result.address.city || result.address.district || current.city,
              state: result.address.state || current.state,
              zip: result.address.postal_code || result.postal_code || current.zip,
              country: result.address.country || 'India',
            }))
            setSelectedAddressId('')
            setShowNewAddress(true)
          }
        } finally { setLocationLoading(false) }
      },
      () => {
        setServiceability({ serviceable: false, message: 'Location unavailable. Enter your 6-digit PIN code manually.' })
        setLocationLoading(false)
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 300000 },
    )
  }

  const checkoutItems = directCheckoutItem ? [directCheckoutItem] : items
  if (checkoutItems.length === 0 && !submitting) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-lg font-bold text-[#17251C]">Nothing to checkout</p>
        <button onClick={() => navigate('/products')} className="btn-green mt-4">Browse Products</button>
      </div>
    )
  }

  const itemPrice = (i) => parseFloat(i?.product_price || i?.base_price || i?.price || 0)
  const checkoutTotal = checkoutItems.reduce((s, i) => s + parseFloat(i.line_total || (itemPrice(i) * (i.quantity || 0))), 0)
  const discount = checkoutItems.reduce((s, i) => s + Math.max(0, (itemPrice(i) * i.quantity) - (i.line_total || (itemPrice(i) * i.quantity))), 0)
  const grandTotal = checkoutTotal

  function getSelectedAddress() {
    if (showNewAddress || (savedAddresses.length === 0 && address.street)) return null
    return savedAddresses.find(a => a.id === selectedAddressId)
  }

  function validateAddress() {
    setError('')
    const selected = getSelectedAddress()
    if (!selected && (!address.full_name.trim() || !/^(?:\+?91[ -]?)?[6-9]\d{9}$/.test(address.phone.trim()))) {
      setError('Enter your full name and a valid 10-digit mobile number.')
      return false
    }
    if (!selected && (!address.street || !address.city || !address.state || !address.zip)) {
      setError(t('checkout.selectAddress'))
      return false
    }
    return true
  }

  async function handleContinueToPayment() {
    if (!validateAddress()) return
    const selected = getSelectedAddress()
    const deliveryCheck = await checkServiceability({ postal_code: selected?.postal_code || address.zip })
    if (!deliveryCheck.serviceable) {
      setError(deliveryCheck.message || 'Delivery is not available at this address.')
      return
    }
    setStep(2)
  }

  function handleContinueToReview() {
    setError('')
    if (!paymentConfig?.available_methods?.includes(paymentMethod)) { setError('Select an available payment method.'); return }
    if (paymentMethod === 'online' && proofFile && !chosenMethod) { setError('Select the payment method you used for the uploaded proof.'); return }
    setStep(3)
  }

  async function placeOrder() {
    setError('')
    if (submitting) return
    setSubmitting(true)
    const selected = getSelectedAddress()
    const formData = new FormData()
    checkoutItems.forEach(i => {
      const itemPayload = { product: i.product, quantity: i.quantity }
      if (i.product_slug || i.slug) itemPayload.product_slug = i.product_slug || i.slug
      if (i.variant) itemPayload.variant = i.variant
      if (i.variant_name) itemPayload.variant_name = i.variant_name
      if (i.product_price) itemPayload.product_price = i.product_price
      formData.append('items', JSON.stringify(itemPayload))
    })
    formData.append('payment_method', paymentMethod)
    if (selected) formData.append('address_id', selected.id)
    else {
      formData.append('shipping_full_name', address.full_name)
      formData.append('shipping_phone', address.phone)
      formData.append('shipping_address', address.street)
      formData.append('shipping_city', address.city)
      formData.append('shipping_state', address.state)
      formData.append('shipping_postal_code', address.zip)
      formData.append('shipping_country', address.country)
    }
    if (paymentMethod === 'online' && proofFile) {
      formData.append('payment_proof', proofFile)
      formData.append('chosen_method', chosenMethod)
      formData.append('customer_notes', customerNotes)
    }

    let res
    try {
      if (!user) await startGuestCheckout({ full_name: address.full_name, phone: address.phone })
      res = await post('/orders/', formData)
    } catch (err) {
      setError(err.message || 'Unable to place your order. Please try again.')
      setSubmitting(false)
      return
    }
    if (res.ok) {
      if (paymentMethod === 'online' && proofFile && res.data?.payment?.id) {
        const proofFormData = new FormData()
        proofFormData.append('file', proofFile)
        proofFormData.append('chosen_method', chosenMethod)
        proofFormData.append('customer_notes', customerNotes)
        const proofRes = await post(`/payments/${res.data.payment.id}/upload_proof/`, proofFormData)
        showToast({
          title: 'Order Placed',
          message: proofRes.ok ? 'Payment proof uploaded successfully' : 'Proof upload pending — upload it from the order page',
          type: proofRes.ok ? 'success' : 'info',
        })
      }
      localStorage.removeItem('guest_cart_items')
      clearCart()
      clearDirectCheckout()
      if (!user) await fetchProfile()
      navigate(`/order-placed/${res.data.id}`)
    } else {
      const errMsg = res.data?.detail
        || (typeof res.data === 'string' && !res.data.startsWith('<!DOCTYPE html>') ? res.data : '')
        || (typeof res.data === 'object' ? Object.values(res.data || {}).flat().join(', ') : '')
        || `Order service error (${res.status}). Please try again.`
      setError(errMsg)
      showToast({ title: 'Order Failed', message: errMsg, type: 'error' })
      setSubmitting(false)
    }
  }

  const selectedAddress = getSelectedAddress()
  const deliveryEstimate = serviceability?.serviceable ? '3 – 5 Days' : '3 – 5 Days'

  return (
    <div className="max-w-4xl mx-auto px-4 py-4 pb-12">
      <h1 className="text-xl font-extrabold text-[#17251C] mb-4 text-center">Checkout</h1>

      {/* Stepper */}
      <ol className="grid grid-cols-3 mb-6 bg-white rounded-[var(--radius-md)] border border-[#E5E7EB] p-3">
        {[
          { n: 1, label: 'Address' },
          { n: 2, label: 'Payment' },
          { n: 3, label: 'Review' },
        ].map(({ n, label }) => (
          <li key={n} className="flex flex-col items-center gap-1.5">
            <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold ${step >= n ? 'bg-[#087F08] text-white' : 'bg-[#E5E7EB] text-[#647067]'}`}>
              {step > n ? <Check size={16} /> : n}
            </span>
            <span className={`text-xs font-bold ${step >= n ? 'text-[#087F08]' : 'text-[#647067]'}`}>{label}</span>
          </li>
        ))}
      </ol>

      {error && <div className="mb-4 rounded-xl border border-[#DC2626]/30 bg-red-50 p-3 text-sm font-semibold text-[#DC2626]">{error}</div>}

      {/* STEP 1: Address */}
      {step === 1 && (
        <div className="space-y-5">
          <section className="rounded-[var(--radius-md)] bg-white border border-[#E5E7EB] p-5 shadow-card">
            <h2 className="text-base font-extrabold text-[#17251C] mb-3">Delivery Address</h2>
            {savedAddresses.length > 0 && (
              <div className="space-y-2 mb-3">
                {savedAddresses.map(addr => {
                  const isSelected = selectedAddressId === addr.id && !showNewAddress
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => { setSelectedAddressId(addr.id); setShowNewAddress(false); checkServiceability({ postal_code: addr.postal_code }) }}
                      className={`w-full text-left flex gap-3 p-3.5 rounded-[var(--radius-sm)] border-2 transition-all ${isSelected ? 'border-[#087F08] bg-[#EAF5E3]' : 'border-[#E5E7EB] bg-white'}`}
                    >
                      <MapPin size={18} className="text-[#087F08] shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-extrabold text-[#064B20]">{addr.label || 'Home'}</p>
                        <p className="text-sm text-[#17251C] mt-0.5">{addr.address}</p>
                        <p className="text-xs text-[#647067]">{addr.city}, {addr.state} - {addr.postal_code}</p>
                      </div>
                      {isSelected && <Check size={18} className="text-[#087F08] shrink-0" />}
                    </button>
                  )
                })}
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowNewAddress(v => !v)}
              className="flex items-center gap-2 text-sm font-bold text-[#087F08] py-2"
            >
              <Plus size={17} /> Add New Address
            </button>

            {(showNewAddress || savedAddresses.length === 0) && (
              <div className="space-y-3 mt-2 pt-3 border-t border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={useCurrentLocation}
                  disabled={locationLoading}
                  className="w-full flex items-center gap-3 p-3 rounded-xl border-2 border-[#EAF5E3] bg-[#F0FDF4] text-[#064B20] font-bold text-sm"
                >
                  <span className="p-2 rounded-lg bg-[#087F08] text-white">
                    {locationLoading ? <LoaderCircle className="animate-spin" size={18} /> : <LocateFixed size={18} />}
                  </span>
                  Use Current Location
                </button>
                {serviceability && (
                  <div className={`rounded-xl border px-4 py-3 text-sm font-semibold ${serviceability.serviceable ? 'border-[#16A34A]/30 bg-green-50 text-[#16A34A]' : 'border-[#DC2626]/30 bg-red-50 text-[#DC2626]'}`}>
                    {serviceability.message}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input label="Full Name" value={address.full_name} onChange={e => setAddress({ ...address, full_name: e.target.value })} />
                  <Input label="Phone" value={address.phone} onChange={e => setAddress({ ...address, phone: e.target.value })} />
                </div>
                <Input label="House / Farm / Street" value={address.street} onChange={e => setAddress({ ...address, street: e.target.value })} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input label="City" value={address.city} onChange={e => setAddress({ ...address, city: e.target.value })} />
                  <Input label="State" value={address.state} onChange={e => setAddress({ ...address, state: e.target.value })} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input label="Pincode" value={address.zip} onChange={e => { setAddress({ ...address, zip: e.target.value.replace(/\D/g, '').slice(0, 6) }); setServiceability(null) }} />
                  <Input label="Country" value={address.country} disabled />
                </div>
              </div>
            )}
          </section>

          <section className="rounded-[var(--radius-md)] bg-white border border-[#E5E7EB] p-5 shadow-card">
            <h2 className="text-base font-extrabold text-[#17251C] mb-3">Delivery Options</h2>
            <div className="flex items-center gap-3 p-3.5 rounded-[var(--radius-sm)] border-2 border-[#087F08] bg-[#EAF5E3]">
              <span className="w-5 h-5 rounded-full border-2 border-[#087F08] flex items-center justify-center shrink-0">
                <span className="w-2.5 h-2.5 rounded-full bg-[#087F08]" />
              </span>
              <div className="flex-1">
                <p className="text-sm font-extrabold text-[#064B20]">Standard Delivery</p>
                <p className="text-xs text-[#647067]">3 – 5 Days</p>
              </div>
              <span className="text-sm font-extrabold text-[#16A34A]">FREE</span>
            </div>
          </section>

          <button onClick={handleContinueToPayment} className="btn-green w-full">
            Continue to Payment <ArrowRight size={17} className="ml-2" />
          </button>
        </div>
      )}

      {/* STEP 2: Payment */}
      {step === 2 && (
        <div className="space-y-5">
          <section className="rounded-[var(--radius-md)] bg-white border border-[#E5E7EB] p-5 shadow-card">
            <h2 className="text-base font-extrabold text-[#17251C] mb-3">Select Payment Method</h2>
            <div className="space-y-2.5">
              {paymentConfig?.available_methods?.includes('online') && <button
                type="button"
                onClick={() => setPaymentMethod('online')}
                className={`w-full flex items-center gap-3 p-4 rounded-[var(--radius-sm)] border-2 text-left ${paymentMethod === 'online' ? 'border-[#087F08] bg-[#EAF5E3]' : 'border-[#E5E7EB] bg-white'}`}
              >
                <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${paymentMethod === 'online' ? 'border-[#087F08]' : 'border-[#E5E7EB]'}`}>
                  {paymentMethod === 'online' && <span className="w-2.5 h-2.5 rounded-full bg-[#087F08]" />}
                </span>
                <div>
                  <p className="text-sm font-extrabold text-[#17251C]">UPI (GPay, PhonePe, Paytm)</p>
                  <p className="text-xs text-[#647067]">Scan QR / UPI ID / Bank Transfer</p>
                </div>
              </button>}

              {paymentConfig?.available_methods?.includes('cod') && <button
                type="button"
                onClick={() => setPaymentMethod('cod')}
                className={`w-full flex items-center gap-3 p-4 rounded-[var(--radius-sm)] border-2 text-left ${paymentMethod === 'cod' ? 'border-[#087F08] bg-[#EAF5E3]' : 'border-[#E5E7EB] bg-white'}`}
              >
                <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${paymentMethod === 'cod' ? 'border-[#087F08]' : 'border-[#E5E7EB]'}`}>
                  {paymentMethod === 'cod' && <span className="w-2.5 h-2.5 rounded-full bg-[#087F08]" />}
                </span>
                <div>
                  <p className="text-sm font-extrabold text-[#17251C]">Cash on Delivery (COD)</p>
                  <p className="text-xs text-[#647067]">Pay when your order arrives</p>
                </div>
              </button>}
              {!fetchingConfig && paymentConfig?.available_methods?.length === 0 && <p className="text-sm text-red-600">No payment method is configured. Please contact the shop.</p>}
            </div>
          </section>

          {paymentMethod === 'online' && (
            <section className="rounded-[var(--radius-md)] bg-white border border-[#E5E7EB] p-5 shadow-card space-y-4">
              <h2 className="text-base font-extrabold text-[#17251C]">UPI / GPay payment</h2>
              <p className="text-xs text-[#647067]">Place your order, then pay {formatPrice(grandTotal)} and upload your screenshot from the order page. The shop will verify it.</p>
              {fetchingConfig ? (
                <p className="text-xs text-[#647067]">Loading payment details...</p>
              ) : paymentConfig ? (
                <>
                  <div className="space-y-3">
                    {paymentConfig.qr_code_image && (
                      <button type="button" onClick={() => setShowQrPopup(true)} className="flex items-center gap-3 w-full p-3 rounded-lg border border-[#E5E7EB] text-left">
                        <img src={paymentConfig.qr_code_image} alt="UPI QR" className="w-20 h-20 rounded border object-contain" />
                        <div>
                          <p className="text-sm font-bold text-[#17251C]">UPI QR Code</p>
                          <p className="text-xs text-[#647067]">Tap to enlarge &amp; scan</p>
                        </div>
                      </button>
                    )}
                    {paymentConfig.upi_id && (
                      <div className="p-3 rounded-lg border border-[#E5E7EB]">
                        <p className="text-xs font-bold text-[#647067]">UPI ID</p>
                        <p className="text-sm font-mono font-bold text-[#17251C]">{paymentConfig.upi_id}</p>
                      </div>
                    )}
                    {paymentConfig.payment_details && (
                      <div className="p-3 rounded-lg border border-[#E5E7EB]">
                        <p className="text-xs font-bold text-[#647067]">Bank Details</p>
                        <pre className="text-xs text-[#17251C] whitespace-pre-wrap font-sans mt-1">{paymentConfig.payment_details}</pre>
                      </div>
                    )}
                  </div>
                  {paymentConfig.upi_id && (
                    <a
                      href={`upi://pay?pa=${encodeURIComponent(paymentConfig.upi_id)}&pn=${encodeURIComponent('RJ Agri Mart')}&am=${Number(grandTotal).toFixed(2)}&cu=INR&tn=${encodeURIComponent('RJ Agri Mart Order')}`}
                      className="btn-green w-full !min-h-11 !text-sm"
                    >
                      Pay using UPI app <ArrowRight size={16} className="ml-2" />
                    </a>
                  )}
                  <div>
                    <label className="block text-xs font-bold text-[#17251C] mb-1">Payment method used (if already paid)</label>
                    <select value={chosenMethod} onChange={e => setChosenMethod(e.target.value)} className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2.5 text-sm">
                      <option value="">-- Select method --</option>
                      {paymentConfig.qr_code_image && <option value="qr_code">UPI QR Code</option>}
                      {paymentConfig.upi_id && <option value="upi_id">UPI ID</option>}
                      {paymentConfig.payment_details && <option value="bank_transfer">Bank Transfer</option>}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#17251C] mb-1">Screenshot / PDF (optional now)</label>
                    <input type="file" accept="image/*,.pdf" onChange={e => setProofFile(e.target.files[0])} className="w-full text-xs text-[#647067] file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-[#EAF5E3] file:text-[#064B20] file:font-bold" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#17251C] mb-1">Notes (optional)</label>
                    <textarea rows={2} value={customerNotes} onChange={e => setCustomerNotes(e.target.value)} placeholder="Transaction reference or additional info..." className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm" />
                  </div>
                </>
              ) : (
                <p className="text-xs text-[#E85D04]">Could not load payment details. Please try again.</p>
              )}
            </section>
          )}

          <div className="flex gap-3">
            <button onClick={() => setStep(1)} className="btn-ghost"><ArrowLeft size={17} /></button>
            <button onClick={handleContinueToReview} className="btn-green flex-1">Review Order <ArrowRight size={17} className="ml-2" /></button>
          </div>
        </div>
      )}

      {/* STEP 3: Review */}
      {step === 3 && (
        <div className="space-y-5">
          <section className="rounded-[var(--radius-md)] bg-white border border-[#E5E7EB] p-5 shadow-card">
            <h2 className="text-base font-extrabold text-[#17251C] mb-3">Review Your Order</h2>
            <div className="space-y-3 text-sm">
              {checkoutItems.filter(Boolean).map((item, i) => (
                <div key={item.id || item.product || i} className="flex justify-between gap-3 border-b border-[#E5E7EB] pb-2">
                  <div className="min-w-0">
                    <p className="font-bold text-[#17251C] truncate">{item.product_name}</p>
                    <p className="text-xs text-[#647067]">{item.variant_name} · Qty {item.quantity}</p>
                  </div>
                  <span className="font-bold shrink-0">{formatPrice(item.line_total || (itemPrice(item) * item.quantity))}</span>
                </div>
              ))}
              <div className="flex justify-between text-[#647067]"><span>Subtotal</span><span>{formatPrice(checkoutTotal + discount)}</span></div>
              {discount > 0 && <div className="flex justify-between text-[#16A34A]"><span>Discount</span><span>−{formatPrice(discount)}</span></div>}
              <div className="flex justify-between text-[#16A34A]"><span>Delivery</span><span>FREE</span></div>
              <div className="border-t border-[#E5E7EB] pt-3 flex justify-between text-base font-extrabold text-[#17251C]"><span>Total</span><span>{formatPrice(grandTotal)}</span></div>
            </div>
            <div className="mt-4 p-3 rounded-lg bg-[#EAF5E3] flex items-center gap-2 text-xs font-semibold text-[#064B20]">
              <ShieldCheck size={17} className="text-[#087F08]" /> 100% Secure Payments. Your payment is safe with us.
            </div>
          </section>

          <div className="flex gap-3">
            <button onClick={() => setStep(2)} className="btn-ghost"><ArrowLeft size={17} /></button>
            <button onClick={placeOrder} disabled={submitting} className="btn-green flex-1">
              {submitting ? 'Placing Order...' : `Place Order - ${formatPrice(grandTotal)}`}
            </button>
          </div>
        </div>
      )}

      <Modal isOpen={showQrPopup} onClose={() => setShowQrPopup(false)} title="Scan UPI QR Code">
        <div className="flex flex-col items-center gap-4 py-4">
          {paymentConfig?.qr_code_image && <img src={paymentConfig.qr_code_image} alt="UPI QR" className="max-h-[65vh] rounded-lg" />}
          <p className="text-sm text-[#647067] text-center">Scan with any UPI app to complete your payment.</p>
        </div>
      </Modal>
    </div>
  )
}
