import { useState, useEffect } from 'react'
import { get, post, patch } from '../../api/client'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import Modal from '../../components/ui/Modal'
import { formatPrice } from '../../utils/formatters'

export default function ProductsManagement() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ name: '', slug: '', description: '', base_price: '', category: '', image_url: '' })

  useEffect(() => {
    get('/catalog/products/')
      .then(res => {
        if (res.ok) setProducts(res.data.results || res.data)
      })
      .finally(() => setLoading(false))
  }, [])

  function openCreate() {
    setEditing(null)
    setForm({ name: '', slug: '', description: '', base_price: '', category: '', image_url: '' })
    setModalOpen(true)
  }

  function openEdit(product) {
    setEditing(product)
    setForm({
      name: product.name,
      slug: product.slug,
      description: product.description || '',
      base_price: product.base_price,
      category: typeof product.category === 'object' ? product.category?.slug || '' : product.category || '',
      image_url: product.image_url || '',
    })
    setModalOpen(true)
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    const payload = { ...form, base_price: parseFloat(form.base_price) }
    let res
    if (editing) {
      res = await patch(`/catalog/products/${editing.slug}/`, payload)
    } else {
      res = await post('/catalog/products/', payload)
    }
    if (res.ok) {
      get('/catalog/products/').then(r => {
        if (r.ok) setProducts(r.data.results || r.data)
      })
      setModalOpen(false)
    }
    setSaving(false)
  }

  if (loading) return <Spinner />

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Products</h1>
        <Button onClick={openCreate}>Add Product</Button>
      </div>

      {products.length > 0 ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left text-gray-500">
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Slug</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(product => (
                  <tr key={product.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{product.name}</td>
                    <td className="px-4 py-3">{formatPrice(product.base_price)}</td>
                    <td className="px-4 py-3 text-gray-500">{product.slug}</td>
                    <td className="px-4 py-3">
                      <Button size="sm" variant="outline" onClick={() => openEdit(product)}>Edit</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <EmptyState emoji="📦" title="No products" description="Add your first product to get started.">
          <Button onClick={openCreate}>Add Product</Button>
        </EmptyState>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Product' : 'Add Product'}>
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Name" name="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
          <Input label="Slug" name="slug" value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} required />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              name="description"
              rows={3}
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          <Input label="Base Price" name="base_price" type="number" step="0.01" value={form.base_price} onChange={e => setForm({ ...form, base_price: e.target.value })} required />
          <Input label="Category Slug" name="category" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} />
          <Input label="Image URL" name="image_url" value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} />
          <Button type="submit" className="w-full" disabled={saving}>{saving ? 'Saving...' : editing ? 'Update Product' : 'Create Product'}</Button>
        </form>
      </Modal>
    </div>
  )
}
