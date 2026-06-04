import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { get, post, patch, del, extractList } from '../../api/client'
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
  const [adBanners, setAdBanners] = useState([])
  const [loading, setLoading] = useState(true)
  const [adSaving, setAdSaving] = useState(false)
  const [adPreview, setAdPreview] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [adForm, setAdForm] = useState({
    title: '',
    display_order: 0,
    is_active: true,
    image: null,
    preview: '',
  })
  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    base_price: '',
    category: '',
    unit_label: '',
    existingImages: [],
    newImages: [],
    is_active: false,
    is_available: false,
    is_featured: false,
  })

  useEffect(() => {
    Promise.all([get('/catalog/products/', { all: 1 }), get('/catalog/categories/'), get('/catalog/ad-banners/', { all: 1 })])
      .then(([productsRes, categoriesRes, adRes]) => {
        if (productsRes.ok) setProducts(extractList(productsRes.data))
        if (categoriesRes.ok) setCategories(extractList(categoriesRes.data))
        if (adRes.ok) setAdBanners(extractList(adRes.data))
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
      category: '',
      unit_label: '',
      existingImages: [],
      newImages: [],
      is_active: true,
      is_available: true,
      is_featured: false,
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
      category: typeof product.category === 'object' ? product.category?.id || '' : product.category || '',
      unit_label: product.unit_label || '',
      existingImages: (product.images || []).map(img => ({
        id: img.id,
        image_url: img.image_url,
        is_homepage_banner: !!img.is_homepage_banner,
        sort_order: img.sort_order ?? 0,
      })),
      newImages: [],
      is_active: product.is_active ?? false,
      is_available: product.is_available ?? false,
      is_featured: product.is_featured ?? false,
    })
    setModalOpen(true)
  }

  function toggleExistingImageBanner(imageId, checked) {
    setForm(prev => ({
      ...prev,
      existingImages: prev.existingImages.map(img =>
        img.id === imageId ? { ...img, is_homepage_banner: checked } : img
      ),
    }))
  }

  function toggleNewImageBanner(index, checked) {
    setForm(prev => ({
      ...prev,
      newImages: prev.newImages.map((img, i) =>
        i === index ? { ...img, is_homepage_banner: checked } : img
      ),
    }))
  }

  async function handleAdSave(e) {
    e.preventDefault()
    if (!adForm.image) return
    setAdSaving(true)
    const fd = new FormData()
    fd.append('title', adForm.title)
    fd.append('display_order', String(adForm.display_order || 0))
    fd.append('is_active', adForm.is_active ? 'true' : 'false')
    fd.append('image', adForm.image)
    const res = await post('/catalog/ad-banners/', fd)
    if (res.ok) {
      setAdForm({
        title: '',
        display_order: 0,
        is_active: true,
        image: null,
        preview: '',
      })
      const refreshed = await get('/catalog/ad-banners/', { all: 1 })
      if (refreshed.ok) setAdBanners(extractList(refreshed.data))
    }
    setAdSaving(false)
  }

  async function handleDeleteAd(id) {
    const res = await del(`/catalog/ad-banners/${id}/`)
    if (res.ok) {
      setAdBanners(prev => prev.filter(item => item.id !== id))
    }
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    const payload = new FormData()
    payload.append('name', form.name)
    payload.append('slug', slugify(form.slug || form.name))
    payload.append('description', form.description)
    payload.append('base_price', String(parseFloat(form.base_price)))
    payload.append('category', form.category)
    payload.append('unit_label', form.unit_label)
    payload.append('is_active', form.is_active ? 'true' : 'false')
    payload.append('is_available', form.is_available ? 'true' : 'false')
    payload.append('is_featured', form.is_featured ? 'true' : 'false')
    payload.append('existing_image_state', JSON.stringify(form.existingImages))
    payload.append('new_image_banners', JSON.stringify(form.newImages.map(img => !!img.is_homepage_banner)))
    if (form.newImages.length > 0) {
      form.newImages.forEach((file, index) => {
        payload.append('images', file)
      })
    }
    let res
    if (editing) {
      res = await patch(`/catalog/products/${editing.slug}/`, payload)
    } else {
      res = await post('/catalog/products/', payload)
    }
    if (res.ok) {
      get('/catalog/products/', { all: 1 }).then(r => {
        if (r.ok) setProducts(extractList(r.data))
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

      <section className="rounded-[2rem] border border-beige-200 bg-white/90 p-5 lg:p-6 shadow-card space-y-5">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-primary-600 mb-2">Homepage ads</p>
            <h2 className="font-display text-3xl text-eco-900">Standalone advertisement banners</h2>
            <p className="mt-2 text-sm text-gray-600 max-w-2xl">
              Upload external ad creatives here. These banners do not need to belong to a product and will show in the homepage carousel dynamically.
            </p>
          </div>
          <div className="rounded-2xl bg-primary-50 px-4 py-3 border border-primary-200">
            <p className="text-xs uppercase tracking-[0.2em] text-primary-700">Active ads</p>
            <p className="mt-1 text-2xl font-bold text-eco-900">{adBanners.length}</p>
          </div>
        </div>

        <form onSubmit={handleAdSave} className="grid gap-4 lg:grid-cols-[1fr_0.7fr_auto] items-end">
          <Input
            label="Ad Title"
            name="ad_title"
            value={adForm.title}
            onChange={e => setAdForm(prev => ({ ...prev, title: e.target.value }))}
            placeholder="Summer sale, new launch, etc."
          />
          <Input
            label="Display Order"
            name="ad_display_order"
            type="number"
            value={adForm.display_order}
            onChange={e => setAdForm(prev => ({ ...prev, display_order: e.target.value }))}
          />
          <Button type="submit" disabled={adSaving || !adForm.image} className="h-[48px]">
            {adSaving ? 'Saving...' : 'Add Ad'}
          </Button>

          <div className="lg:col-span-3 grid gap-4 lg:grid-cols-[1fr_1.1fr]">
            <Input
              label="Banner Image"
              name="ad_image"
              type="file"
              accept="image/*"
              onChange={e => {
                const file = e.target.files?.[0] || null
                setAdForm(prev => ({
                  ...prev,
                  image: file,
                  preview: file ? URL.createObjectURL(file) : '',
                }))
              }}
            />
            <label className="flex items-center gap-3 rounded-2xl border border-beige-200 bg-beige-50 px-4 py-3">
              <input
                type="checkbox"
                checked={adForm.is_active}
                onChange={e => setAdForm(prev => ({ ...prev, is_active: e.target.checked }))}
                className="h-4 w-4 rounded border-gray-300 text-primary-600 accent-primary-500"
              />
              <div>
                <p className="text-sm font-medium text-eco-900">Active</p>
                <p className="text-xs text-gray-500">Show this banner on the homepage</p>
              </div>
            </label>
          </div>

        </form>

        {adBanners.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {adBanners.map(ad => (
              <div key={ad.id} className="rounded-2xl border border-beige-200 bg-white p-4 space-y-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-eco-900">{ad.title || 'Untitled banner'}</p>
                    <p className="mt-1 text-xs text-gray-500">Display order {ad.display_order ?? 0}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${ad.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                    {ad.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline" onClick={() => setAdPreview(ad)}>
                    View
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleDeleteAd(ad.id)}>
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">No standalone advertisement banners yet.</p>
        )}
      </section>

      <Modal
        isOpen={!!adPreview}
        onClose={() => setAdPreview(null)}
        title={adPreview?.title || 'Advertisement preview'}
      >
        {adPreview && (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-2xl border border-beige-200 bg-beige-50">
              <img
                src={adPreview.image_url}
                alt={adPreview.title || 'Advertisement'}
                className="h-auto w-full object-cover"
              />
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${adPreview.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                {adPreview.is_active ? 'Active' : 'Inactive'}
              </span>
              <p className="text-xs text-gray-500">Display order {adPreview.display_order ?? 0}</p>
            </div>
          </div>
        )}
      </Modal>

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

          <section className="rounded-2xl border border-beige-200 bg-white p-4 space-y-4">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-primary-600 font-semibold">Media</p>
              <h3 className="mt-1 text-base font-semibold text-eco-900">Product gallery</h3>
            </div>
            <div className="space-y-3">
              <Input
                label="Upload Images"
                name="images"
                type="file"
                accept="image/*"
                multiple
                onChange={e => {
                  const files = Array.from(e.target.files || [])
                  setForm(prev => ({
                    ...prev,
                    newImages: [
                      ...prev.newImages,
                      ...files.map(file => ({
                        file,
                        preview: URL.createObjectURL(file),
                        is_homepage_banner: false,
                      })),
                    ],
                  }))
                }}
              />
              <p className="text-xs text-gray-500">Upload one or more images. Existing images stay in the gallery, and you can choose which ones appear in the homepage banner.</p>

              {form.existingImages.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-eco-700">Current gallery</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 rounded-xl border border-beige-200 bg-beige-50 p-3">
                    {form.existingImages.map((image, index) => (
                      <div key={image.id} className="relative overflow-hidden rounded-lg border border-white shadow-sm bg-white">
                        <img src={image.image_url} alt={`Product image ${index + 1}`} className="h-32 w-full object-cover" />
                        <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-eco-700 shadow">
                          {index + 1}
                        </span>
                        <label className="absolute inset-x-2 bottom-2 flex items-center gap-2 rounded-full bg-white/92 px-3 py-2 text-[11px] font-semibold text-eco-800 shadow-sm">
                          <input
                            type="checkbox"
                            checked={image.is_homepage_banner}
                            onChange={e => toggleExistingImageBanner(image.id, e.target.checked)}
                            className="h-4 w-4 rounded border-gray-300 text-primary-600 accent-primary-500"
                          />
                          Homepage ad
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {form.newImages.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-eco-700">New uploads</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 rounded-xl border border-beige-200 bg-beige-50 p-3">
                    {form.newImages.map((image, index) => (
                      <div key={`${image.preview}-${index}`} className="relative overflow-hidden rounded-lg border border-white shadow-sm bg-white">
                        <img src={image.preview} alt={`New product image ${index + 1}`} className="h-32 w-full object-cover" />
                        <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-eco-700 shadow">
                          {index + 1}
                        </span>
                        <label className="absolute inset-x-2 bottom-2 flex items-center gap-2 rounded-full bg-white/92 px-3 py-2 text-[11px] font-semibold text-eco-800 shadow-sm">
                          <input
                            type="checkbox"
                            checked={image.is_homepage_banner}
                            onChange={e => toggleNewImageBanner(index, e.target.checked)}
                            className="h-4 w-4 rounded border-gray-300 text-primary-600 accent-primary-500"
                          />
                          Homepage ad
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-beige-200 bg-white p-4 space-y-3">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-primary-600 font-semibold">Status</p>
              <h3 className="mt-1 text-base font-semibold text-eco-900">Product visibility & availability</h3>
            </div>
            {[
              { key: 'is_active', label: 'Active', desc: 'Show in product listings' },
              { key: 'is_available', label: 'Available', desc: 'Can be purchased' },
              { key: 'is_featured', label: 'Featured', desc: 'Highlight on homepage' },
            ].map(({ key, label, desc }) => (
              <label key={key} className="flex items-center gap-3 px-1 py-1.5">
                <input
                  type="checkbox"
                  checked={form[key]}
                  onChange={e => setForm({ ...form, [key]: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300 text-primary-600 accent-primary-500"
                />
                <div>
                  <span className="text-sm font-medium text-eco-800">{label}</span>
                  <p className="text-xs text-gray-400">{desc}</p>
                </div>
              </label>
            ))}
          </section>

          <Button type="submit" className="w-full" disabled={saving}>{saving ? 'Saving...' : editing ? 'Update Product' : 'Create Product'}</Button>
        </form>
      </Modal>
    </div>
  )
}
