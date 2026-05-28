import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { patch } from '../../api/client'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

export default function Profile() {
  const { user, fetchProfile } = useAuth()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({
    full_name: '', phone: '', address_line1: '', address_line2: '',
    city: '', state: '', postal_code: '', country: '',
  })
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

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
      setMessage({ type: 'success', text: 'Profile updated successfully!' })
      setEditing(false)
    } else {
      const m = Object.values(res.data || {}).flat().join(', ')
      setMessage({ type: 'error', text: m || 'Failed to update profile' })
    }
    setSaving(false)
  }

  if (!user) return null

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-gray-900 mb-8">My Profile</h1>

        <Card className="p-6">
          {message.text && (
            <div className={`text-sm p-3 rounded-lg mb-4 ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
              {message.text}
            </div>
          )}

          <div className="space-y-4">
            <div className="flex items-center gap-4 pb-4 border-b border-gray-200">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-2xl font-bold text-primary-600">
                  {(user.full_name || user.email || 'U').charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">{user.full_name || 'User'}</h2>
                <p className="text-sm text-gray-500">{user.email}</p>
                {user.role === 'ADM' && (
                  <span className="inline-block mt-1 bg-primary-100 text-primary-700 text-xs font-medium px-2 py-0.5 rounded-full">Admin</span>
                )}
              </div>
            </div>

            {editing ? (
              <form onSubmit={handleSave} className="space-y-4 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input label="Full Name" name="full_name" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} />
                  <Input label="Phone" name="phone" type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                  <div className="sm:col-span-2">
                    <Input label="Email" value={user.email} disabled />
                  </div>
                  <div className="sm:col-span-2">
                    <Input label="Address Line 1" name="address_line1" value={form.address_line1} onChange={e => setForm({ ...form, address_line1: e.target.value })} />
                  </div>
                  <div className="sm:col-span-2">
                    <Input label="Address Line 2" name="address_line2" value={form.address_line2} onChange={e => setForm({ ...form, address_line2: e.target.value })} />
                  </div>
                  <Input label="City" name="city" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
                  <Input label="State" name="state" value={form.state} onChange={e => setForm({ ...form, state: e.target.value })} />
                  <Input label="Postal Code" name="postal_code" value={form.postal_code} onChange={e => setForm({ ...form, postal_code: e.target.value })} />
                  <Input label="Country" name="country" value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} />
                </div>
                <div className="flex gap-3 pt-2">
                  <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</Button>
                  <Button type="button" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
                </div>
              </form>
            ) : (
              <div className="space-y-3 pt-4">
                <DetailRow label="Email" value={user.email} />
                <DetailRow label="Full Name" value={user.full_name} />
                <DetailRow label="Phone" value={user.phone} />
                <DetailRow label="Address Line 1" value={user.address_line1} />
                <DetailRow label="Address Line 2" value={user.address_line2} />
                <DetailRow label="City" value={user.city} />
                <DetailRow label="State" value={user.state} />
                <DetailRow label="Postal Code" value={user.postal_code} />
                <DetailRow label="Country" value={user.country} />
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Role</span>
                  <span className="font-medium">{user.role === 'ADM' ? 'Admin' : 'Customer'}</span>
                </div>
                <div className="pt-2">
                  <Button variant="outline" onClick={startEdit}>Edit Profile</Button>
                </div>
              </div>
            )}
          </div>
        </Card>
      </motion.div>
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
