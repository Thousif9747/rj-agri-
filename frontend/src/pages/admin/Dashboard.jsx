import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { get } from '../../api/client'
import Card from '../../components/ui/Card'
import Spinner from '../../components/ui/Spinner'
import { formatPrice, formatDate } from '../../utils/formatters'

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
}

const itemAnim = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
}

const STATUS_STYLES = {
  PENDING: 'bg-amber-100 text-amber-700',
  PAYMENT_UPLOADED: 'bg-sky-100 text-sky-700',
  PAYMENT_APPROVED: 'bg-teal-100 text-teal-700',
  PAYMENT_REJECTED: 'bg-red-100 text-red-700',
  PROCESSING: 'bg-blue-100 text-blue-700',
  SHIPPED: 'bg-purple-100 text-purple-700',
  DELIVERED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-gray-200 text-gray-700',
}

export default function Dashboard() {
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [codStats, setCodStats] = useState({ total: 0, pending: 0, collected: 0, amount: 0 })

  // ── Filter state ──
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [preset, setPreset] = useState('all')

  // ── Preset date ranges ──
  function applyPreset(value) {
    setPreset(value)
    const now = new Date()
    const today = now.toISOString().split('T')[0]
    if (value === 'all') {
      setDateFrom('')
      setDateTo('')
    } else if (value === 'today') {
      setDateFrom(today)
      setDateTo(today)
    } else if (value === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      setDateFrom(weekAgo)
      setDateTo(today)
    } else if (value === 'month') {
      const monthAgo = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]
      setDateFrom(monthAgo)
      setDateTo(today)
    } else if (value === 'lastMonth') {
      const firstDay = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().split('T')[0]
      const lastDay = new Date(now.getFullYear(), now.getMonth(), 0).toISOString().split('T')[0]
      setDateFrom(firstDay)
      setDateTo(lastDay)
    }
  }

  // ── Fetch analytics ──
  const fetchAnalytics = useCallback(async () => {
    setLoading(true)
    const params = {}
    if (dateFrom) params.from = dateFrom
    if (dateTo) params.to = dateTo
    if (statusFilter) params.status = statusFilter

    const [analyticsRes, paymentsRes] = await Promise.all([
      get('/orders/analytics/', params),
      get('/payments/'),
    ])

    if (analyticsRes.ok) {
      setAnalytics(analyticsRes.data)
    }

    if (paymentsRes.ok) {
      const allPayments = paymentsRes.data.results || paymentsRes.data
      const codPayments = allPayments.filter(p => p.chosen_method === 'cod')
      const total = codPayments.length
      const pending = codPayments.filter(p => p.current_status === 'COD').length
      const collected = codPayments.filter(p => p.current_status === 'COLLECTED').length
      const amount = codPayments
        .filter(p => p.current_status === 'COLLECTED')
        .reduce((sum, p) => sum + parseFloat(p.amount_paid || p.amount || 0), 0)
      setCodStats({ total, pending, collected, amount })
    }

    setLoading(false)
  }, [dateFrom, dateTo, statusFilter])

  useEffect(() => {
    fetchAnalytics()
  }, [fetchAnalytics])

  // ── Helpers ──
  const statusPill = (status) => {
    const cls = STATUS_STYLES[status] || 'bg-gray-100 text-gray-700'
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium ${cls}`}>
        {status.replace(/_/g, ' ')}
      </span>
    )
  }

  if (loading && !analytics) {
    return <div className="flex items-center justify-center min-h-[60vh]"><Spinner /></div>
  }

  const s = analytics?.summary || {}
  const p = analytics?.products || {}
  const u = analytics?.users || {}
  const statusBreakdown = analytics?.status_breakdown || []
  const monthlyRevenue = analytics?.monthly_revenue || []
  const topProducts = analytics?.top_products || []
  const recentOrders = analytics?.recent_orders || []

  return (
    <div className="bg-cream min-h-full space-y-6">
      {/* ── Header ── */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-eco-100 via-beige-50 to-cream text-eco-900 p-6 lg:p-8 shadow-modal border border-beige-200">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(90,160,95,0.12),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(217,164,65,0.14),transparent_30%)]" />
          <div className="relative">
            <p className="text-xs uppercase tracking-[0.3em] text-primary-600 mb-2">Admin Overview</p>
            <h1 className="font-display text-4xl md:text-5xl">Analytics Dashboard</h1>
            <p className="mt-3 text-gray-700 max-w-xl">Store performance, revenue trends, and key metrics at a glance.</p>
          </div>
        </section>
      </motion.div>

      {/* ── Filter Bar ── */}
      <Card className="p-4 lg:p-5">
        <div className="flex flex-wrap items-end gap-3">
          {/* Preset selector */}
          <div className="min-w-[140px]">
            <label htmlFor="filter-period" className="block text-[10px] uppercase tracking-[0.2em] text-eco-500 mb-1">Period</label>
            <select
              id="filter-period"
              value={preset}
              onChange={e => applyPreset(e.target.value)}
              className="w-full rounded-xl border border-beige-200 bg-white px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary-500"
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">Last 7 Days</option>
              <option value="month">This Month</option>
              <option value="lastMonth">Last Month</option>
            </select>
          </div>

          {/* Custom from */}
          <div>
            <label htmlFor="filter-from" className="block text-[10px] uppercase tracking-[0.2em] text-eco-500 mb-1">From</label>
            <input
              id="filter-from"
              type="date"
              value={dateFrom}
              onChange={e => { setDateFrom(e.target.value); setPreset('') }}
              className="rounded-xl border border-beige-200 bg-white px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>

          {/* Custom to */}
          <div>
            <label htmlFor="filter-to" className="block text-[10px] uppercase tracking-[0.2em] text-eco-500 mb-1">To</label>
            <input
              id="filter-to"
              type="date"
              value={dateTo}
              onChange={e => { setDateTo(e.target.value); setPreset('') }}
              className="rounded-xl border border-beige-200 bg-white px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>

          {/* Status filter */}
          <div className="min-w-[160px]">
            <label htmlFor="filter-status" className="block text-[10px] uppercase tracking-[0.2em] text-eco-500 mb-1">Status</label>
            <select
              id="filter-status"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="w-full rounded-xl border border-beige-200 bg-white px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary-500"
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="PAYMENT_UPLOADED">Payment Uploaded</option>
              <option value="PAYMENT_APPROVED">Payment Approved</option>
              <option value="PAYMENT_REJECTED">Payment Rejected</option>
              <option value="PROCESSING">Processing</option>
              <option value="SHIPPED">Shipped</option>
              <option value="DELIVERED">Delivered</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          {/* Loading indicator */}
          {loading && (
            <div className="flex items-center gap-2 text-[10px] text-eco-500 ml-auto">
              <svg className="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Updating...
            </div>
          )}
        </div>
      </Card>

      {/* ── Summary Stats Cards ── */}
      <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Revenue */}
        <StatCard label="Revenue" value={formatPrice(parseFloat(s.total_revenue || 0))} color="text-gold-600" bg="bg-gold-100/60" />
        <StatCard label="Total Orders" value={s.total_orders || 0} color="text-eco-900" bg="bg-eco-100/60" />
        <StatCard label="Avg Order" value={formatPrice(parseFloat(s.avg_order_value || 0))} color="text-primary-600" bg="bg-primary-100/60" />
        <StatCard label="Products" value={`${p.active || 0}/${p.total || 0}`} subtitle={`${p.out_of_stock || 0} out of stock`} color="text-blue-600" bg="bg-blue-100/60" />
        <StatCard label="Users" value={u.total || 0} subtitle={`${u.new || 0} new this period`} color="text-purple-600" bg="bg-purple-100/60" />
        <StatCard label="Orders Today" value={recentOrders.filter(o => {
          if (!o.created_at) return false
          const today = new Date().toISOString().split('T')[0]
          return o.created_at.startsWith(today)
        }).length} color="text-amber-600" bg="bg-amber-100/60" />
      </motion.div>

      {/* ── COD Collection KPIs ── */}
      <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="COD Orders" value={codStats.total} color="text-amber-600" bg="bg-amber-100/60" />
        <StatCard label="COD Pending" value={codStats.pending} color="text-orange-600" bg="bg-orange-100/60" />
        <StatCard label="COD Collected" value={codStats.collected} color="text-emerald-600" bg="bg-emerald-100/60" />
        <StatCard label="COD Revenue" value={formatPrice(codStats.amount)} color="text-gold-600" bg="bg-gold-100/60" />
      </motion.div>

      {/* ── Two-column layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ── LEFT: Status Breakdown + Monthly Revenue ── */}
        <div className="lg:col-span-2 space-y-6">

          {/* Status Breakdown */}
          <Card className="p-5 lg:p-6">
            <h2 className="font-display text-lg text-eco-800 mb-4">Order Status Breakdown</h2>
            {statusBreakdown.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {statusBreakdown.map(item => (
                  <div key={item.status} className="flex items-center gap-2 rounded-xl border border-beige-200 bg-white/60 px-4 py-2.5">
                    {statusPill(item.status)}
                    <span className="text-lg font-bold text-eco-800">{item.count}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-400">No orders match the current filters.</p>
            )}
          </Card>

          {/* Monthly Revenue Trend */}
          <Card className="p-5 lg:p-6">
            <h2 className="font-display text-lg text-eco-800 mb-4">Monthly Revenue</h2>
            {monthlyRevenue.length > 0 ? (
              <div className="space-y-2">
                {(() => {
                  const maxRev = Math.max(...monthlyRevenue.map(r => parseFloat(r.revenue)))
                  return monthlyRevenue.slice().reverse().map(item => {
                    const pct = maxRev > 0 ? (parseFloat(item.revenue) / maxRev) * 100 : 0
                    return (
                      <div key={item.month} className="flex items-center gap-3">
                        <span className="text-[11px] text-eco-600 w-16 shrink-0">{item.month}</span>
                        <div className="flex-1 h-6 rounded-full bg-beige-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-primary-400 to-primary-600 transition-all duration-500"
                            style={{ width: `${Math.max(pct, 2)}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-eco-800 w-24 text-right">{formatPrice(parseFloat(item.revenue))}</span>
                        <span className="text-[10px] text-eco-500 w-10 text-right">{item.count} orders</span>
                      </div>
                    )
                  })
                })()}
              </div>
            ) : (
              <p className="text-xs text-gray-400">No revenue data for the selected period.</p>
            )}
          </Card>

          {/* Top Products */}
          <Card className="p-5 lg:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg text-eco-800">Top Selling Products</h2>
            </div>
            {topProducts.length > 0 ? (
              <div className="overflow-x-auto -mx-5 lg:-mx-6">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-beige-200 text-left">
                      <th className="pb-2.5 px-5 font-medium text-[10px] uppercase tracking-[0.18em] text-eco-500 w-8">#</th>
                      <th className="pb-2.5 px-5 font-medium text-[10px] uppercase tracking-[0.18em] text-eco-500">Product</th>
                      <th className="pb-2.5 px-5 font-medium text-[10px] uppercase tracking-[0.18em] text-eco-500 text-right">Qty Sold</th>
                      <th className="pb-2.5 px-5 font-medium text-[10px] uppercase tracking-[0.18em] text-eco-500 text-right">Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topProducts.map((prod, i) => (
                      <tr key={prod.product_id} className="border-b border-beige-100 hover:bg-eco-50/40 transition-colors">
                        <td className="py-3 px-5 text-xs text-eco-500">{i + 1}</td>
                        <td className="py-3 px-5">
                          <Link to={`/admin/products/${prod.product_slug}/edit`} className="text-sm font-medium text-eco-800 hover:text-primary-600 transition-colors">
                            {prod.product_name}
                          </Link>
                        </td>
                        <td className="py-3 px-5 text-right font-semibold text-eco-800">{prod.total_qty}</td>
                        <td className="py-3 px-5 text-right font-semibold text-eco-800">{formatPrice(parseFloat(prod.total_revenue || 0))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-gray-400">No product sales data for the selected period.</p>
            )}
          </Card>
        </div>

        {/* ── RIGHT: Recent Orders ── */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-5 lg:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg text-eco-800">Recent Orders</h2>
              <Link to="/admin/orders" className="text-[10px] font-medium text-primary-600 hover:text-primary-700">
                View All →
              </Link>
            </div>

            {recentOrders.length > 0 ? (
              <div className="space-y-3">
                {recentOrders.map((order, i) => (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.04 }}
                    className="rounded-xl border border-beige-100 bg-white/50 p-3 hover:bg-eco-50/40 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-1.5">
                      <Link to={`/admin/orders`} className="text-xs font-semibold text-eco-800 hover:text-primary-600">
                        #{order.order_number}
                      </Link>
                      {statusPill(order.current_status)}
                    </div>
                    <p className="text-[11px] text-eco-500 truncate">{order.user_email}</p>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-xs font-semibold text-eco-800">{formatPrice(parseFloat(order.total_amount || 0))}</span>
                      <span className="text-[10px] text-eco-400">{order.created_at ? formatDate(order.created_at) : ''}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-beige-100 flex items-center justify-center mb-3">
                  <svg className="w-5 h-5 text-beige-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <p className="text-sm text-eco-600 font-medium">No orders yet</p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}

/* ── StatCard sub-component ── */
function StatCard({ label, value, subtitle, color, bg }) {
  return (
    <motion.div variants={itemAnim}>
      <div className="rounded-2xl border border-eco-900/8 bg-white/70 backdrop-blur-md p-4 lg:p-5 shadow-[0_4px_20px_rgba(26,61,31,0.05)] hover:shadow-[0_8px_30px_rgba(26,61,31,0.08)] transition-shadow">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] uppercase tracking-[0.18em] text-eco-500 font-medium">{label}</span>
          <div className={`w-8 h-8 rounded-xl ${bg} flex items-center justify-center ${color}`}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
        </div>
        <p className={`text-xl lg:text-2xl font-bold ${color}`}>{value}</p>
        {subtitle && <p className="text-[10px] text-eco-400 mt-0.5">{subtitle}</p>}
      </div>
    </motion.div>
  )
}
