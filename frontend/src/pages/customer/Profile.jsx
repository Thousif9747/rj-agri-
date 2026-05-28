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
  const [form, setForm] = useState({ full_name: '', phone: '' })
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  function startEdit() {
    setForm({ full_name: user?.full_name || '', phone: user?.phone || '' })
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
                <Input label="Full Name" name="full_name" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} />
                <Input label="Email" value={user.email} disabled />
                <Input label="Phone" name="phone" type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                <div className="flex gap-3 pt-2">
                  <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</Button>
                  <Button type="button" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
                </div>
              </form>
            ) : (
              <div className="space-y-3 pt-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Email</span>
                  <span className="font-medium">{user.email}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Phone</span>
                  <span className="font-medium">{user.phone || 'Not provided'}</span>
                </div>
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
