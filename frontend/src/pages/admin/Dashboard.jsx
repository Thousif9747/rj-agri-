import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { get, extractList } from '../../api/client'
import Card from '../../components/ui/Card'
import Spinner from '../../components/ui/Spinner'
import Badge from '../../components/ui/Badge'
import { formatPrice, formatDate } from '../../utils/formatters'

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
}

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [ordersRes] = await Promise.all([
        get('/orders/', { page_size: 100 }),
      ])
      if (ordersRes.ok) {
        const orders = extractList(ordersRes.data)
        setRecentOrders(orders.slice(0, 8))
        const totalRev = orders.reduce((s, o) => s + parseFloat(o.total_amount || o.total || 0), 0)
        setStats({
          totalOrders: orders.length,
          totalRevenue: totalRev,
          pending: orders.filter(o => o.current_status === 'PENDING').length,
          processing: orders.filter(o => o.current_status === 'PROCESSING').length,
          shipped: orders.filter(o => o.current_status === 'SHIPPED').length,
          delivered: orders.filter(o => o.current_status === 'DELIVERED').length,
          cancelled: orders.filter(o => o.current_status === 'CANCELLED').length,
        })
      }
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><Spinner /></div>

  const statCards = [
    {
      label: 'Total Orders',
      value: stats?.totalOrders || 0,
      color: 'text-eco-900',
      bg: 'bg-eco-100/60',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      ),
    },
    {
      label: 'Revenue',
      value: formatPrice(stats?.totalRevenue || 0),
      color: 'text-gold-600',
      bg: 'bg-gold-100/60',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label: 'Pending',
      value: stats?.pending || 0,
      color: 'text-amber-600',
      bg: 'bg-amber-100/60',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label: 'Processing',
      value: stats?.processing || 0,
      color: 'text-blue-600',
      bg: 'bg-blue-100/60',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      ),
    },
    {
      label: 'Shipped',
      value: stats?.shipped || 0,
      color: 'text-purple-600',
      bg: 'bg-purple-100/60',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10l2-1 2 1 2-1 2 1 2-1 2 1V6a1 1 0 00-1-1h-4" />
        </svg>
      ),
    },
    {
      label: 'Delivered',
      value: stats?.delivered || 0,
      color: 'text-green-600',
      bg: 'bg-green-100/60',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
  ]

  const statusBadge = (status) => {
    const map = {
      PENDING: 'bg-amber-100 text-amber-700',
      PROCESSING: 'bg-blue-100 text-blue-700',
      SHIPPED: 'bg-purple-100 text-purple-700',
      DELIVERED: 'bg-green-100 text-green-700',
      CANCELLED: 'bg-red-100 text-red-700',
    }
    return map[status] || 'bg-gray-100 text-gray-700'
  }

  return (
    <div className="bg-cream min-h-screen">
      {/* Hero Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-eco-100 via-beige-50 to-cream text-eco-900 p-6 lg:p-8 shadow-modal border border-beige-200 mb-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(90,160,95,0.12),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(217,164,65,0.14),transparent_30%)]" />
          <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs uppercase tracking-[0.3em] text-primary-600 mb-2">Admin Overview</p>
              <h1 className="font-display text-4xl md:text-5xl">Dashboard</h1>
              <p className="mt-3 text-gray-700 max-w-xl">Overview of your store's performance and recent activity.</p>
            </div>
            <Badge variant="eco" className="text-xs">Live</Badge>
          </div>
        </section>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-10"
      >
        {statCards.map((stat) => (
          <motion.div key={stat.label} variants={item}>
            <div className="rounded-2xl border border-eco-900/8 bg-white/70 backdrop-blur-md p-4 lg:p-5 shadow-[0_4px_20px_rgba(26,61,31,0.05)] hover:shadow-[0_8px_30px_rgba(26,61,31,0.08)] transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] uppercase tracking-[0.18em] text-eco-500 font-medium">{stat.label}</span>
                <div className={`w-8 h-8 rounded-xl ${stat.bg} flex items-center justify-center ${stat.color}`}>
                  {stat.icon}
                </div>
              </div>
              <p className={`text-2xl lg:text-3xl font-bold ${stat.color}`}>{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Recent Orders */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <Card className="p-6 lg:p-8 border border-eco-900/8 bg-white/80 backdrop-blur-md shadow-[0_4px_24px_rgba(26,61,31,0.05)]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-display text-xl text-eco-800">Recent Orders</h2>
              <p className="text-xs text-eco-500 mt-0.5">Latest {Math.min(recentOrders.length, 8)} orders</p>
            </div>
            <Link
              to="/admin/orders"
              className="text-xs font-medium text-primary-600 hover:text-primary-700 flex items-center gap-1"
            >
              View All
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          {recentOrders.length > 0 ? (
            <div className="overflow-x-auto -mx-6 lg:-mx-8">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-eco-900/8 text-left">
                    <th className="pb-3 px-6 font-medium text-[10px] uppercase tracking-[0.18em] text-eco-500">Order</th>
                    <th className="pb-3 px-6 font-medium text-[10px] uppercase tracking-[0.18em] text-eco-500">Customer</th>
                    <th className="pb-3 px-6 font-medium text-[10px] uppercase tracking-[0.18em] text-eco-500">Status</th>
                    <th className="pb-3 px-6 font-medium text-[10px] uppercase tracking-[0.18em] text-eco-500">Total</th>
                    <th className="pb-3 px-6 font-medium text-[10px] uppercase tracking-[0.18em] text-eco-500">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order, i) => (
                    <motion.tr
                      key={order.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.4 + i * 0.04 }}
                      className="border-b border-eco-900/6 hover:bg-eco-50/40 transition-colors"
                    >
                      <td className="py-3.5 px-6 font-medium text-eco-800">
                        #{order.order_number || order.id?.slice(0, 8)}
                      </td>
                      <td className="py-3.5 px-6 text-eco-600">{order.user_email || order.user || '-'}</td>
                      <td className="py-3.5 px-6">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium ${statusBadge(order.current_status)}`}>
                          {order.current_status}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 font-semibold text-eco-800">
                        {formatPrice(order.total_amount || order.total)}
                      </td>
                      <td className="py-3.5 px-6 text-eco-500 text-xs">
                        {formatDate(order.created_at)}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-beige-100 flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-beige-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <p className="text-sm text-eco-600 font-medium">No orders yet</p>
              <p className="text-xs text-eco-500 mt-1">Orders will appear here once customers start purchasing.</p>
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  )
}
