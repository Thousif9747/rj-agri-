import { useState, useEffect, useCallback } from 'react'
import { get, post, patch, extractList } from '../../api/client'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import Modal from '../../components/ui/Modal'

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric', month: 'short', day: 'numeric',
  }).format(new Date(dateStr))
}

function toLocalDatetimeString(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const pad = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const emptyForm = {
  name: '',
  discount_type: 'PERCENT',
  discount_value: '',
  code: '',
  badge_label: '',
  start_date: '',
  end_date: '',
  min_purchase_amount: '',
  is_active: true,
}

export default function OffersManagement() {
  const [offers, setOffers] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ ...emptyForm })
  const [selectedProducts, setSelectedProducts] = useState([])

  const fetchOffers = useCallback(async () => {
    const res = await get('/catalog/offers/')
    if (res.ok) setOffers(extractList(res.data))
  }, [])

  useEffect(() => {
    Promise.all([
      fetchOffers(),
      get('/catalog/products/', { page_size: 200 }).then(r => {
        if (r.ok) setProducts(extractList(r.data))
      }),
    ]).finally(() => setLoading(false))
  }, [fetchOffers])

  function openCreate() {
    setEditing(null)
    setForm({ ...emptyForm })
    setSelectedProducts([])
    setModalOpen(true)
  }

  function openEdit(offer) {
    setEditing(offer)
    setForm({
      name: offer.name,
      discount_type: offer.discount_type,
      discount_value: offer.discount_value,
      code: offer.code || '',
      badge_label: offer.badge_label || '',
      start_date: toLocalDatetimeString(offer.start_date),
      end_date: toLocalDatetimeString(offer.end_date),
      min_purchase_amount: offer.min_purchase_amount || '',
      is_active: offer.is_active,
    })
    setSelectedProducts(offer.products?.map(p => p.id) || [])
    setModalOpen(true)
  }

  function toggleProduct(id) {
    setSelectedProducts(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    const payload = {
      ...form,
      discount_value: parseFloat(form.discount_value),
      min_purchase_amount: form.min_purchase_amount ? parseFloat(form.min_purchase_amount) : null,
      product_ids: selectedProducts,
    }
    const res = editing && editing.id
      ? await patch(`/catalog/offers/${editing.id}/`, payload)
      : await post('/catalog/offers/', payload)
    if (res.ok) {
      await fetchOffers()
      setModalOpen(false)
    }
    setSaving(false)
  }

  if (loading) return <Spinner />

  const activeCount = offers.filter(o => o.is_active).length

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-eco-100 via-beige-50 to-cream text-eco-900 p-6 lg:p-8 shadow-modal border border-beige-200">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(90,160,95,0.12),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(217,164,65,0.14),transparent_30%)]" />
        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.3em] text-primary-600 mb-2">Promotions</p>
            <h1 className="font-display text-4xl md:text-5xl">Offers</h1>
            <p className="mt-3 text-gray-700 max-w-xl">Create and manage promotional offers, discounts, and coupon codes.</p>
          </div>
          <Button onClick={openCreate} className="bg-primary-500 text-white hover:bg-primary-600 shadow-lg px-6">
            Add Offer
          </Button>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5 bg-white/90 border-beige-200">
          <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Total offers</p>
          <p className="mt-2 text-3xl font-bold text-eco-900">{offers.length}</p>
        </Card>
        <Card className="p-5 bg-white/90 border-beige-200">
          <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Active</p>
          <p className="mt-2 text-3xl font-bold text-emerald-700">{activeCount}</p>
        </Card>
        <Card className="p-5 bg-white/90 border-beige-200">
          <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Inactive</p>
          <p className="mt-2 text-3xl font-bold text-gray-500">{offers.length - activeCount}</p>
        </Card>
      </div>

      {offers.length > 0 ? (
        <Card className="overflow-hidden bg-white/90 border-beige-200 shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-beige-50 text-left text-gray-500 uppercase tracking-[0.18em] text-[11px]">
                  <th className="px-4 py-4 font-medium">Name</th>
                  <th className="px-4 py-4 font-medium">Discount</th>
                  <th className="px-4 py-4 font-medium">Code</th>
                  <th className="px-4 py-4 font-medium">Badge</th>
                  <th className="px-4 py-4 font-medium">Valid</th>
                  <th className="px-4 py-4 font-medium">Status</th>
                  <th className="px-4 py-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {offers.map(offer => (
                  <tr key={offer.id} className="border-b border-beige-100 hover:bg-beige-50/70 transition-colors">
                    <td className="px-4 py-3 font-medium text-eco-900">{offer.name}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                        offer.discount_type === 'PERCENT'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {offer.discount_type === 'PERCENT'
                          ? `${offer.discount_value}%`
                          : `₹${offer.discount_value}`}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {offer.code ? (
                        <span className="font-mono text-xs bg-beige-100 px-2 py-1 rounded">{offer.code}</span>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {offer.badge_label ? (
                        <span className="px-2 py-1 rounded-full text-[11px] font-semibold bg-primary-100 text-primary-700">
                          {offer.badge_label}
                        </span>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">
                      {formatDate(offer.start_date)} – {formatDate(offer.end_date)}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                        offer.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {offer.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Button size="sm" variant="outline" onClick={() => openEdit(offer)}>Edit</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <EmptyState emoji="🏷️" title="No offers" description="Create your first promotional offer to get started.">
          <Button onClick={openCreate}>Add Offer</Button>
        </EmptyState>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Offer' : 'Add Offer'}>
        <form onSubmit={handleSave} className="space-y-4">
          <section className="rounded-2xl border border-beige-200 bg-white p-4 space-y-4">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-primary-600 font-semibold">Offer Details</p>
              <h3 className="mt-1 text-base font-semibold text-eco-900">Basic information</h3>
            </div>
            <Input label="Name" name="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-sm font-medium text-eco-800">Discount Type</label>
                <select
                  name="discount_type"
                  value={form.discount_type}
                  onChange={e => setForm({ ...form, discount_type: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-beige-300 bg-white/90 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="PERCENT">Percentage (%)</option>
                  <option value="FLAT">Flat (₹)</option>
                </select>
              </div>
              <Input label="Discount Value" name="discount_value" type="number" step="0.01" value={form.discount_value} onChange={e => setForm({ ...form, discount_value: e.target.value })} required />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Promo Code (optional)" name="code" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} placeholder="e.g. SAVE20" />
              <Input label="Badge Label (optional)" name="badge_label" value={form.badge_label} onChange={e => setForm({ ...form, badge_label: e.target.value })} placeholder="e.g. SALE" />
            </div>
          </section>

          <section className="rounded-2xl border border-beige-200 bg-white p-4 space-y-4">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-primary-600 font-semibold">Schedule</p>
              <h3 className="mt-1 text-base font-semibold text-eco-900">Validity period</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Start Date (optional)" name="start_date" type="datetime-local" value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })} />
              <Input label="End Date (optional)" name="end_date" type="datetime-local" value={form.end_date} onChange={e => setForm({ ...form, end_date: e.target.value })} />
            </div>
            <Input label="Min Purchase Amount (optional)" name="min_purchase_amount" type="number" step="0.01" value={form.min_purchase_amount} onChange={e => setForm({ ...form, min_purchase_amount: e.target.value })} placeholder="e.g. 500" />
          </section>

          <section className="rounded-2xl border border-beige-200 bg-white p-4 space-y-4">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-primary-600 font-semibold">Products</p>
              <h3 className="mt-1 text-base font-semibold text-eco-900">Link products to this offer</h3>
            </div>
            {products.length > 0 ? (
              <div className="max-h-40 overflow-y-auto space-y-1.5 border border-beige-200 rounded-xl p-3">
                {products.map(p => (
                  <label key={p.id} className="flex items-center gap-3 px-2 py-1.5 rounded-lg hover:bg-beige-50 cursor-pointer text-sm">
                    <input
                      type="checkbox"
                      checked={selectedProducts.includes(p.id)}
                      onChange={() => toggleProduct(p.id)}
                      className="accent-primary-500"
                    />
                    <span className="text-eco-900">{p.name}</span>
                    <span className="text-gray-400 text-xs ml-auto">{p.base_price ? `₹${p.base_price}` : ''}</span>
                  </label>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">No products available. Create products first.</p>
            )}
          </section>

          <label className="flex items-center gap-3 px-1">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={e => setForm({ ...form, is_active: e.target.checked })}
              className="accent-primary-500"
            />
            <span className="text-sm font-medium text-eco-800">Active</span>
          </label>

          <Button type="submit" className="w-full" disabled={saving}>
            {saving ? 'Saving...' : editing ? 'Update Offer' : 'Create Offer'}
          </Button>
        </form>
      </Modal>
    </div>
  )
}