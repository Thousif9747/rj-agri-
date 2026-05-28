import { useState, useEffect } from 'react'
import { get, extractList } from '../../api/client'
import Card from '../../components/ui/Card'
import Spinner from '../../components/ui/Spinner'
import { formatPrice } from '../../utils/formatters'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [ordersRes] = await Promise.all([
        get('/orders/', { page_size: 5 }),
      ])
      if (ordersRes.ok) {
        const orders = extractList(ordersRes.data)
        setRecentOrders(orders)
        const totalRev = orders.reduce((s, o) => s + parseFloat(o.total_amount || o.total || 0), 0)
        setStats({
          totalOrders: orders.length,
          totalRevenue: totalRev,
        })
      }
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <Spinner />

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="p-5">
          <p className="text-sm text-gray-500">Total Orders</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{stats?.totalOrders || 0}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-gray-500">Revenue</p>
          <p className="text-2xl font-bold text-primary-600 mt-1">{formatPrice(stats?.totalRevenue || 0)}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-gray-500">Pending Orders</p>
          <p className="text-2xl font-bold text-yellow-600 mt-1">
            {recentOrders.filter(o => o.status === 'PENDING').length}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-gray-500">Delivered</p>
          <p className="text-2xl font-bold text-green-600 mt-1">
            {recentOrders.filter(o => o.status === 'DELIVERED').length}
          </p>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-4">Recent Orders</h2>
        {recentOrders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-left text-gray-500">
                  <th className="pb-3 font-medium">ID</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Total</th>
                  <th className="pb-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map(order => (
                  <tr key={order.id} className="border-b border-gray-100">
                    <td className="py-3 font-medium">#{order.id}</td>
                    <td className="py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        order.current_status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                        order.current_status === 'PROCESSING' ? 'bg-blue-100 text-blue-800' :
                        order.current_status === 'SHIPPED' ? 'bg-purple-100 text-purple-800' :
                        order.current_status === 'DELIVERED' ? 'bg-green-100 text-green-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {order.current_status}
                      </span>
                    </td>
                    <td className="py-3 font-medium">{formatPrice(order.total_amount || order.total)}</td>
                    <td className="py-3 text-gray-500">{new Date(order.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-gray-500">No orders yet.</p>
        )}
      </Card>
    </div>
  )
}
