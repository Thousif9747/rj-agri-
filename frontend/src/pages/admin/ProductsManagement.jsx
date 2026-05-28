import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { get, post, patch } from '../../api/client'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import Modal from '../../components/ui/Modal'
import { formatPrice } from '../../utils/formatters'

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

export default function ProductsManagement() {
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    base_price: '',
    stock: '0',
    category: '',
    unit_label: '',
    is_available: true,
    is_active: true,
    is_featured: false,
    image: null,
    imagePreview: '',
  })

  useEffect(() => {
    Promise.all([get('/catalog/products/', { all: 1 }), get('/catalog/categories/')])
      .then(([productsRes, categoriesRes]) => {
        if (productsRes.ok) setProducts(productsRes.data.results || productsRes.data)
        if (categoriesRes.ok) setCategories(categoriesRes.data.results || categoriesRes.data)
      })
      .finally(() => setLoading(false))
  }, [])

  function openCreate() {
    setEditing(null)
    setForm({
      name: '',
      slug: '',
      description: '',
      base_price: '',
      stock: '0',
      category: '',
      unit_label: '',
      is_available: true,
      is_active: true,
      is_featured: false,
      image: null,
      imagePreview: '',
    })
    setModalOpen(true)
  }

  function openEdit(product) {
    setEditing(product)
    setForm({
      name: product.name,
      slug: product.slug,
      description: product.description || '',
      base_price: product.base_price,
      stock: String(product.stock ?? 0),
      category: typeof product.category === 'object' ? product.category?.id || '' : product.category || '',
      unit_label: product.unit_label || '',
      is_available: product.is_available ?? true,
      is_active: product.is_active ?? true,
      is_featured: product.is_featured ?? false,
      image: null,
      imagePreview: product.image_url || '',
    })
    setModalOpen(true)
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    const payload = new FormData()
    payload.append('name', form.name)
    payload.append('slug', slugify(form.slug || form.name))
    payload.append('description', form.description)
    payload.append('base_price', String(parseFloat(form.base_price)))
    payload.append('stock', String(parseInt(form.stock || '0', 10)))
    payload.append('category', form.category)
    payload.append('unit_label', form.unit_label)
    payload.append('is_available', String(form.is_available))
    payload.append('is_active', String(form.is_active))
    payload.append('is_featured', String(form.is_featured))
    if (form.image) {
      payload.append('image', form.image)
    }
    let res
    if (editing) {
      res = await patch(`/catalog/products/${editing.slug}/`, payload)
    } else {
      res = await post('/catalog/products/', payload)
    }
    if (res.ok) {
      get('/catalog/products/', { all: 1 }).then(r => {
        if (r.ok) setProducts(r.data.results || r.data)
      })
      setModalOpen(false)
    }
    setSaving(false)
  }

  if (loading) return <Spinner />

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-eco-100 via-beige-50 to-cream text-eco-900 p-6 lg:p-8 shadow-modal border border-beige-200">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(90,160,95,0.12),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(217,164,65,0.14),transparent_30%)]" />
        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.3em] text-primary-600 mb-2">Catalog Management</p>
            <h1 className="font-display text-4xl md:text-5xl">Products</h1>
            <p className="mt-3 text-gray-700 max-w-xl">Manage your catalog with a polished EcoTrack-inspired layout. Product images, pricing, and availability stay visible at a glance.</p>
          </div>
          <Button onClick={openCreate} className="bg-primary-500 text-white hover:bg-primary-600 shadow-lg px-6">
            Add Product
          </Button>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5 bg-white/90 border-beige-200">
          <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Total products</p>
          <p className="mt-2 text-3xl font-bold text-eco-900">{products.length}</p>
        </Card>
        <Card className="p-5 bg-white/90 border-beige-200">
          <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Categories</p>
          <p className="mt-2 text-3xl font-bold text-eco-900">{categories.length}</p>
        </Card>
        <Card className="p-5 bg-white/90 border-beige-200">
          <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Featured image</p>
          <p className="mt-2 text-3xl font-bold text-eco-900">Live</p>
        </Card>
      </div>

      {products.length > 0 ? (
        <Card className="overflow-hidden bg-white/90 border-beige-200 shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-beige-50 text-left text-gray-500 uppercase tracking-[0.18em] text-[11px]">
                  <th className="px-4 py-4 font-medium">Image</th>
                  <th className="px-4 py-4 font-medium">Name</th>
                  <th className="px-4 py-4 font-medium">Price</th>
                  <th className="px-4 py-4 font-medium">Stock</th>
                  <th className="px-4 py-4 font-medium">Status</th>
                  <th className="px-4 py-4 font-medium">Slug</th>
                  <th className="px-4 py-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(product => (
                  <tr key={product.id} className="border-b border-beige-100 hover:bg-beige-50/70 transition-colors">
                    <td className="px-4 py-3">
                      <div className="w-16 h-16 rounded-2xl overflow-hidden bg-beige-100 border border-beige-200 shadow-sm">
                        <img
                          src={product.image_url || `https://placehold.co/120x120/f5e6d3/1a3d1f?text=${product.name?.charAt(0) || 'G'}`}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-eco-900">{product.name}</td>
                    <td className="px-4 py-3 text-eco-700 font-semibold">{formatPrice(product.base_price)}</td>
                    <td className="px-4 py-3 text-gray-700 font-medium">{product.stock ?? 0}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${product.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                          {product.is_active ? 'Active' : 'Inactive'}
                        </span>
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${product.is_available ? 'bg-sky-100 text-sky-700' : 'bg-amber-100 text-amber-700'}`}>
                          {product.is_available ? 'Available' : 'Unavailable'}
                        </span>
                        {product.is_featured && (
                          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-primary-100 text-primary-700">
                            Featured
                          </span>
                        )}
                      </div>
                    </td>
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
          <section className="rounded-2xl border border-beige-200 bg-white p-4 space-y-4">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-primary-600 font-semibold">Product Details</p>
              <h3 className="mt-1 text-base font-semibold text-eco-900">Basic information</h3>
            </div>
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Base Price" name="base_price" type="number" step="0.01" value={form.base_price} onChange={e => setForm({ ...form, base_price: e.target.value })} required />
              <Input label="Unit Label" name="unit_label" value={form.unit_label} onChange={e => setForm({ ...form, unit_label: e.target.value })} placeholder="kg, pack, piece, etc." />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="category" className="block text-sm font-medium text-eco-800">Category</label>
                <Button type="button" variant="outline" size="sm" onClick={() => navigate('/admin/categories')}>
                  Add Category
                </Button>
              </div>
              <select
                id="category"
                name="category"
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-beige-300 bg-white/90 text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                required
              >
                <option value="">Select category</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name} ({category.slug})
                  </option>
                ))}
              </select>
            </div>
          </section>

          <section className="rounded-2xl border border-beige-200 bg-beige-50 p-4 space-y-4">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-primary-600 font-semibold">Inventory</p>
              <h3 className="mt-1 text-base font-semibold text-eco-900">Stock management</h3>
            </div>
            <Input label="Stock" name="stock" type="number" min="0" step="1" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} required />
          </section>

          <section className="rounded-2xl border border-beige-200 bg-white p-4 space-y-4">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-primary-600 font-semibold">Visibility</p>
              <h3 className="mt-1 text-base font-semibold text-eco-900">Publish controls</h3>
            </div>
            <div className="grid grid-cols-1 gap-3">
              <label className="flex items-center gap-3 text-sm text-eco-800">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={e => setForm({ ...form, is_active: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                Active
              </label>
              <label className="flex items-center gap-3 text-sm text-eco-800">
                <input
                  type="checkbox"
                  checked={form.is_available}
                  onChange={e => setForm({ ...form, is_available: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                Available
              </label>
              <label className="flex items-center gap-3 text-sm text-eco-800">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={e => setForm({ ...form, is_featured: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                Featured
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-beige-200 bg-white p-4 space-y-4">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-primary-600 font-semibold">Media</p>
              <h3 className="mt-1 text-base font-semibold text-eco-900">Product image</h3>
            </div>
            <div className="space-y-2">
              <Input
                label="Upload Image"
                name="image"
                type="file"
                accept="image/*"
                onChange={e => setForm({ ...form, image: e.target.files?.[0] || null, imagePreview: e.target.files?.[0] ? URL.createObjectURL(e.target.files[0]) : form.imagePreview })}
              />
              {form.imagePreview && (
                <div className="rounded-xl border border-beige-200 bg-beige-50 p-3">
                  <p className="text-xs font-medium text-eco-700 mb-2">Current preview</p>
                  <img src={form.imagePreview} alt="Product preview" className="h-40 w-full rounded-lg object-cover" />
                </div>
              )}
            </div>
          </section>

          <Button type="submit" className="w-full" disabled={saving}>{saving ? 'Saving...' : editing ? 'Update Product' : 'Create Product'}</Button>
        </form>
      </Modal>
    </div>
  )
}
