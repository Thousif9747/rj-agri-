import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { get, post, patch, del } from '../../api/client'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Modal from '../../components/ui/Modal'

const emptyAddress = {
  address: '',
  city: '', state: '', postal_code: '', country: 'India', is_primary: false,
}

export default function Profile() {
  const { user, fetchProfile } = useAuth()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({
    full_name: '', phone: '', address_line1: '', address_line2: '',
    city: '', state: '', postal_code: '', country: '',
  })
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  const [addresses, setAddresses] = useState([])
  const [addressModal, setAddressModal] = useState(false)
  const [editingAddress, setEditingAddress] = useState(null)
  const [addressForm, setAddressForm] = useState({ ...emptyAddress })
  const [savingAddress, setSavingAddress] = useState(false)

  useEffect(() => { refreshAddresses() }, [])

  async function refreshAddresses() {
    const res = await get('/auth/addresses/')
    if (res.ok) setAddresses(res.data)
  }

  function startEdit() {
    setForm({
      full_name: user?.full_name || '',
      phone: user?.phone || '',
      address_line1: user?.address_line1 || '',
      address_line2: user?.address_line2 || '',
      city: user?.city || '',
      state: user?.state || '',
      postal_code: user?.postal_code || '',
      country: user?.country || '',
    })
    setEditing(true)
    setMessage({ type: '', text: '' })
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    setMessage({ type: '', text: '' })
    const res = await patch('/auth/profile/', form)
    if (res.ok) {
      await fetchProfile()
      setMessage({ type: 'success', text: 'Profile updated!' })
      setEditing(false)
    } else {
      const m = Object.values(res.data || {}).flat().join(', ')
      setMessage({ type: 'error', text: m || 'Failed to update profile' })
    }
    setSaving(false)
  }

  function openAddAddress() {
    setEditingAddress(null)
    setAddressForm({ ...emptyAddress })
    setAddressModal(true)
  }

  function openEditAddress(addr) {
    setEditingAddress(addr)
    setAddressForm({ ...addr })
    setAddressModal(true)
  }

  async function handleSaveAddress(e) {
    e.preventDefault()
    setSavingAddress(true)
    if (editingAddress) {
      await patch('/auth/addresses/update/', { ...addressForm, id: editingAddress.id })
    } else {
      await post('/auth/addresses/add/', addressForm)
    }
    setSavingAddress(false)
    setAddressModal(false)
    await refreshAddresses()
    await fetchProfile()
  }

  async function handleDeleteAddress(addr) {
    await del(`/auth/addresses/delete/?id=${addr.id}`)
    await refreshAddresses()
    await fetchProfile()
  }

  async function handleSetPrimary(addr) {
    await post('/auth/addresses/set-primary/', { id: addr.id })
    await refreshAddresses()
    await fetchProfile()
  }

  if (!user) return null

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-gray-900 mb-8">My Profile</h1>

        <Card className="p-6">
          {message.text && (
            <div className={`text-sm p-3 rounded-lg mb-4 ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
              {message.text}
            </div>
          )}

          <div className="flex items-center gap-4 pb-6 border-b border-gray-200">
            <div className="relative shrink-0">
              {user.avatar_url ? (
                <img src={user.avatar_url} alt="" className="w-16 h-16 rounded-full object-cover border-2 border-beige-200" />
              ) : (
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
                  <span className="text-2xl font-bold text-primary-600">
                    {(user.full_name || user.email || 'U').charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
              {editing && (
                <label className="absolute -bottom-1 -right-1 w-6 h-6 bg-white rounded-full shadow border border-beige-200 flex items-center justify-center cursor-pointer hover:bg-beige-50">
                  <input type="file" accept="image/*" className="hidden" onChange={e => {
                    const file = e.target.files?.[0]
                    if (file) {
                      const fd = new FormData()
                      fd.append('avatar', file)
                      patch('/auth/profile/', fd).then(() => fetchProfile())
                    }
                  }} />
                  <svg className="w-3 h-3 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                </label>
              )}
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-semibold text-gray-900">{user.full_name || 'User'}</h2>
              <p className="text-sm text-gray-500">{user.email}</p>
              {user.role === 'ADM' && (
                <span className="inline-block mt-1 bg-primary-100 text-primary-700 text-xs font-medium px-2 py-0.5 rounded-full">Admin</span>
              )}
            </div>
            {!editing && <Button variant="outline" size="sm" onClick={startEdit}>Edit Profile</Button>}
          </div>

          {editing ? (
            <form onSubmit={handleSave} className="space-y-4 pt-6">
              <h3 className="text-sm font-semibold text-gray-800 uppercase tracking-wide">Personal Information</h3>
              <Input label="Full Name" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} />
              <Input label="Email" value={user.email} disabled />
              <Input label="Phone" type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />

              <hr className="border-gray-200" />
              <ChangePasswordSection email={user.email} />

              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-800 uppercase tracking-wide">Saved Addresses</h3>
                <Button type="button" size="sm" variant="outline" onClick={openAddAddress}>+ Add</Button>
              </div>

              {addresses.length === 0 ? (
                <p className="text-sm text-gray-500 py-4 text-center">No addresses saved yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {addresses.map(addr => (
                    <div
                      key={addr.id}
                      className={`relative rounded-xl border-2 p-4 transition-all ${
                        addr.is_primary
                          ? 'border-primary-400 bg-primary-50/40 shadow-sm'
                          : 'border-beige-200 bg-white hover:border-beige-300 hover:shadow-sm'
                      }`}
                    >
                      {/* Primary badge */}
                      {addr.is_primary && (
                        <span className="absolute -top-2.5 -right-2.5 bg-primary-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm flex items-center gap-1">
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                          Primary
                        </span>
                      )}

                      {/* Address icon + content */}
                      <div className="flex items-start gap-3">
                        <div className={`shrink-0 w-9 h-9 rounded-full flex items-center justify-center ${
                          addr.is_primary ? 'bg-primary-100 text-primary-600' : 'bg-beige-100 text-gray-500'
                        }`}>
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                            <circle cx="12" cy="10" r="3" />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 truncate">{addr.address}</p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {[addr.city, addr.state, addr.postal_code].filter(Boolean).join(', ')}
                          </p>
                          <p className="text-xs text-gray-400">{addr.country || 'India'}</p>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-beige-200">
                        {!addr.is_primary && (
                          <button
                            type="button"
                            onClick={() => handleSetPrimary(addr)}
                            className="text-[11px] font-medium text-amber-600 hover:text-amber-700 flex items-center gap-1"
                          >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                            Set Primary
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEditAddress(addr)}
                          className="text-[11px] font-medium text-primary-600 hover:text-primary-700 flex items-center gap-1"
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteAddress(addr)}
                          className="text-[11px] font-medium text-red-500 hover:text-red-700 flex items-center gap-1 ml-auto"
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</Button>
                <Button type="button" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
              </div>
            </form>
          ) : (
            <div className="space-y-4 pt-6">
              <h3 className="text-sm font-semibold text-gray-800 uppercase tracking-wide">Personal Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500">Email</p>
                  <p className="text-sm font-medium text-gray-900">{user.email}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Phone</p>
                  <p className="text-sm font-medium text-gray-900">{user.phone || 'Not provided'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Role</p>
                  <p className="text-sm font-medium text-gray-900">{user.role === 'ADM' ? 'Admin' : 'Customer'}</p>
                </div>
              </div>

              <hr className="border-gray-200" />
              <ChangePasswordSection email={user.email} />

              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-800 uppercase tracking-wide">Saved Addresses</h3>
                <Button type="button" size="sm" variant="outline" onClick={startEdit}>Manage</Button>
              </div>

              {addresses.length === 0 ? (
                <div className="text-center py-6">
                  <div className="w-12 h-12 mx-auto rounded-full bg-beige-100 flex items-center justify-center mb-3">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-gray-400"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                  </div>
                  <p className="text-sm text-gray-500">No addresses saved.</p>
                  <button type="button" onClick={startEdit} className="mt-2 text-sm font-medium text-primary-600 hover:text-primary-700 underline">Add one</button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {addresses.map(addr => (
                    <div
                      key={addr.id}
                      className={`relative rounded-xl border-2 p-4 transition-all ${
                        addr.is_primary
                          ? 'border-primary-400 bg-primary-50/40 shadow-sm'
                          : 'border-beige-200 bg-white'
                      }`}
                    >
                      {/* Primary badge */}
                      {addr.is_primary && (
                        <span className="absolute -top-2.5 -right-2.5 bg-primary-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm flex items-center gap-1">
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                          Primary
                        </span>
                      )}

                      {/* Icon + address */}
                      <div className="flex items-start gap-3">
                        <div className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                          addr.is_primary ? 'bg-primary-100 text-primary-600' : 'bg-beige-100 text-gray-500'
                        }`}>
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                            <circle cx="12" cy="10" r="3" />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 truncate">{addr.address}</p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {[addr.city, addr.state, addr.postal_code].filter(Boolean).join(', ')}
                          </p>
                          <p className="text-xs text-gray-400">{addr.country || 'India'}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </Card>
      </motion.div>
      
      <Modal isOpen={addressModal} onClose={() => setAddressModal(false)} title={editingAddress ? 'Edit Address' : 'Add Address'}>
        <form onSubmit={handleSaveAddress} className="space-y-4">
          <Input label="Address" value={addressForm.address} onChange={e => setAddressForm({ ...addressForm, address: e.target.value })} required />
          <div className="grid grid-cols-2 gap-4">
            <Input label="City" value={addressForm.city} onChange={e => setAddressForm({ ...addressForm, city: e.target.value })} required />
            <Input label="State" value={addressForm.state} onChange={e => setAddressForm({ ...addressForm, state: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Postal Code" value={addressForm.postal_code} onChange={e => setAddressForm({ ...addressForm, postal_code: e.target.value })} required />
            <Input label="Country" value={addressForm.country} onChange={e => setAddressForm({ ...addressForm, country: e.target.value })} />
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" checked={addressForm.is_primary} onChange={e => setAddressForm({ ...addressForm, is_primary: e.target.checked })} className="h-4 w-4 rounded border-gray-300 text-primary-600" />
            Set as primary address
          </label>
          <Button type="submit" className="w-full" disabled={savingAddress}>
            {savingAddress ? 'Saving...' : editingAddress ? 'Update Address' : 'Add Address'}
          </Button>
        </form>
      </Modal>
    </div>
  )
}
function ChangePasswordSection({ email }) {
  const { sendOtp, setPassword } = useAuth()
  const [expanded, setExpanded] = useState(false)
  const [step, setStep] = useState('send')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState({ type: '', text: '' })
  const [loading, setLoading] = useState(false)

  async function handleSendOtp() {
    setMessage({ type: '', text: '' })
    setLoading(true)
    try {
      await sendOtp(email, 'change_password')
      setMessage({ type: 'success', text: 'OTP sent to your email!' })
      setStep('change')
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
    setLoading(false)
  }

  async function handleChangePassword(e) {
    e.preventDefault()
    setMessage({ type: '', text: '' })
    if (!otp || otp.length !== 6) { setMessage({ type: 'error', text: 'Please enter the 6-digit OTP' }); return }
    if (!newPassword || newPassword.length < 8) { setMessage({ type: 'error', text: 'Password must be at least 8 characters' }); return }
    if (newPassword !== confirmPassword) { setMessage({ type: 'error', text: 'Passwords do not match' }); return }
    setLoading(true)
    try {
      await setPassword(email, otp, newPassword, confirmPassword)
      setMessage({ type: 'success', text: 'Password changed successfully!' })
      setOtp('')
      setNewPassword('')
      setConfirmPassword('')
      setStep('send')
      setTimeout(() => setExpanded(false), 2000)
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
    setLoading(false)
  }

  return (
    <div className="pt-4">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 text-sm font-semibold text-gray-800 uppercase tracking-wide hover:text-primary-600 transition-colors"
      >
        <svg className={`w-4 h-4 transition-transform ${expanded ? 'rotate-90' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6" /></svg>
        Change Password
      </button>

      {expanded && (
        <div className="mt-4 p-4 rounded-xl bg-beige-50 border border-beige-200 space-y-4">
          {message.text && (
            <div className={`text-sm p-3 rounded-lg ${
              message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'
            }`}>
              {message.text}
            </div>
          )}

          {step === 'send' && (
            <Button type="button" size="sm" onClick={handleSendOtp} disabled={loading}>
              {loading ? 'Sending...' : 'Send OTP to Email'}
            </Button>
          )}

          {step === 'change' && (
            <form onSubmit={handleChangePassword} className="space-y-3">
              <Input label="OTP Code" value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" maxLength={6} />
              <Input label="New Password" type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Min. 8 characters" />
              <Input label="Confirm Password" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Re-enter password" />
              <div className="flex gap-2">
                <Button type="submit" size="sm" disabled={loading}>
                  {loading ? 'Changing...' : 'Change Password'}
                </Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => { setStep('send'); setOtp(''); setNewPassword(''); setConfirmPassword(''); setMessage({ type: '', text: '' }) }}>
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  )
}

function DetailRow({ label, value }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-right max-w-[60%] truncate">{value || 'Not provided'}</span>
    </div>
  )
}
