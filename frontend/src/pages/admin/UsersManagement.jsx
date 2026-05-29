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
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Users Management</h1>

      {users.length > 0 ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left text-gray-500">
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Phone</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Joined</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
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
              <Badge className={selected.role === 'ADM' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'}>
                {selected.role === 'ADM' ? 'Admin' : 'Customer'}
              </Badge>
            </div>
            <hr className="border-gray-200" />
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
