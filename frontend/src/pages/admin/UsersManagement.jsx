import { useState, useEffect } from 'react'
import { get, patch, extractList } from '../../api/client'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import { formatDate } from '../../utils/formatters'

export default function UsersManagement() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    get('/auth/users/')
      .then(res => {
        if (res.ok) setUsers(extractList(res.data))
      })
      .finally(() => setLoading(false))
  }, [])

  async function toggleRole(user) {
    setSaving(true)
    const newRole = user.role === 'ADM' ? 'CUS' : 'ADM'
    const res = await patch(`/auth/users/${user.id}/`, { role: newRole })
    if (res.ok) {
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, role: newRole } : u))
      if (selected?.id === user.id) setSelected({ ...selected, role: newRole })
    }
    setSaving(false)
  }

  function getUserName(user) {
    return user.full_name || user.profile?.full_name || user.email || '-'
  }

  function getUserPhone(user) {
    return user.phone || user.profile?.phone || '-'
  }

  function getJoinedDate(user) {
    return user.date_joined || user.created_at
  }

  if (loading) return <Spinner />

  return (
    <div>
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-eco-100 via-beige-50 to-cream text-eco-900 p-6 lg:p-8 shadow-modal border border-beige-200 mb-6">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(90,160,95,0.12),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(217,164,65,0.14),transparent_30%)]" />
        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.3em] text-primary-600 mb-2">User Management</p>
            <h1 className="font-display text-4xl md:text-5xl">Users</h1>
            <p className="mt-3 text-gray-700 max-w-xl">View and manage registered users, roles, and permissions.</p>
          </div>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <div className="rounded-2xl border border-eco-900/8 bg-white/70 backdrop-blur-md p-5 shadow-[0_4px_20px_rgba(26,61,31,0.05)]">
          <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Total Users</p>
          <p className="mt-2 text-3xl font-bold text-eco-900">{users.length}</p>
        </div>
        <div className="rounded-2xl border border-eco-900/8 bg-white/70 backdrop-blur-md p-5 shadow-[0_4px_20px_rgba(26,61,31,0.05)]">
          <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Admins</p>
          <p className="mt-2 text-3xl font-bold text-purple-600">{users.filter(u => u.role === 'ADM').length}</p>
        </div>
        <div className="rounded-2xl border border-eco-900/8 bg-white/70 backdrop-blur-md p-5 shadow-[0_4px_20px_rgba(26,61,31,0.05)]">
          <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Customers</p>
          <p className="mt-2 text-3xl font-bold text-primary-600">{users.filter(u => u.role === 'CUS').length}</p>
        </div>
      </div>

      {users.length > 0 ? (
        <Card className="overflow-hidden bg-white/90 border-beige-200 shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-beige-50 text-left text-gray-500 uppercase tracking-[0.18em] text-[11px]">
                  <th className="px-4 py-4 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Phone</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Joined</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id} className="border-b border-beige-100 hover:bg-beige-50/70 transition-colors">
                    <td className="px-4 py-3 font-medium">{getUserName(user)}</td>
                    <td className="px-4 py-3 text-gray-600">{user.email}</td>
                    <td className="px-4 py-3 text-gray-600">{getUserPhone(user)}</td>
                    <td className="px-4 py-3">
                      <Badge className={user.role === 'ADM' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'}>
                        {user.role === 'ADM' ? 'Admin' : 'Customer'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{formatDate(getJoinedDate(user))}</td>
                    <td className="px-4 py-3">
                      <Button size="sm" variant="outline" onClick={() => setSelected(user)}>Manage</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <EmptyState emoji="👥" title="No users found" />
      )}

      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title={`User: ${selected ? getUserName(selected) : 'User'}`}>
        {selected && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-beige-200 bg-beige-50 p-4 space-y-3">
              <p className="text-xs uppercase tracking-[0.25em] text-primary-600 font-semibold">Account Details</p>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Email</span>
                <span className="font-medium">{selected.email}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Phone</span>
                <span className="font-medium">{getUserPhone(selected)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Full name</span>
                <span className="font-medium">{getUserName(selected)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Role</span>
                <Badge className={selected.role === 'ADM' ? 'bg-purple-100 text-purple-800 border border-purple-200' : 'bg-gray-100 text-gray-800 border border-gray-200'}>
                  {selected.role === 'ADM' ? 'Admin' : 'Customer'}
                </Badge>
              </div>
            </div>
            <Button
              onClick={() => toggleRole(selected)}
              disabled={saving}
              variant={selected.role === 'ADM' ? 'danger' : 'primary'}
              className="w-full"
            >
              {saving ? 'Updating...' : selected.role === 'ADM' ? 'Revoke Admin' : 'Make Admin'}
            </Button>
          </div>
        )}
      </Modal>
    </div>
  )
}
