import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import Cropper from 'react-easy-crop'
import { get, post, extractList } from '../../api/client'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Spinner from '../../components/ui/Spinner'
import { formatPrice } from '../../utils/formatters'
import 'react-easy-crop/react-easy-crop.css'

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

export default function ProductCreatePage() {
  const navigate = useNavigate()
  const [categories, setCategories] = useState([])
  const [saving, setSaving] = useState(false)
  const [imageCrops, setImageCrops] = useState({})
  const [form, setForm] = useState({
    name: '', slug: '', description: '', base_price: '', category: '', unit_label: '', newImages: [], is_active: true, is_available: true, is_featured: false,
  })

  useEffect(() => {
    get('/catalog/categories/').then(r => { if (r.ok) setCategories(extractList(r.data)) })
  }, [])

  const onBannerCropComplete = useCallback((key) => (croppedArea) => {
    const cx = Math.round(croppedArea.x + croppedArea.width / 2)
    const cy = Math.round(croppedArea.y + croppedArea.height / 2)
    const objPos = `${Math.max(0, Math.min(100, cx))}% ${Math.max(0, Math.min(100, cy))}%`
    setForm(prev => ({ ...prev, newImages: prev.newImages.map((img, i) => i === Number(key.replace('new-', '')) ? { ...img, object_position: objPos } : img) }))
  }, [])

  function handleCropChange(key, newCrop) {
    setImageCrops(prev => ({ ...prev, [key]: { ...(prev[key] || { zoom: 1 }), crop: newCrop } }))
  }
  function handleZoomChange(key, newZoom) {
    setImageCrops(prev => ({ ...prev, [key]: { ...(prev[key] || { crop: { x: 0, y: 0 } }), zoom: newZoom } }))
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    const payload = new FormData()
    payload.append('name', form.name)
    payload.append('slug', slugify(form.slug || form.name))
    payload.append('description', form.description)
    payload.append('base_price', String(parseFloat(form.base_price || 0)))
    payload.append('category', form.category)
    payload.append('unit_label', form.unit_label)
    payload.append('is_active', form.is_active ? 'true' : 'false')
    payload.append('is_available', form.is_available ? 'true' : 'false')
    payload.append('is_featured', form.is_featured ? 'true' : 'false')
    payload.append('new_image_banners', JSON.stringify(form.newImages.map(img => !!img.is_homepage_banner)))
    payload.append('new_image_positions', JSON.stringify(form.newImages.map(img => img.object_position || '50% 50%')))
    if (form.newImages.length > 0) form.newImages.forEach(item => payload.append('images', item.file))

    const res = await post('/catalog/products/', payload)
    if (res.ok) navigate('/admin/products')
    setSaving(false)
  }

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-eco-100 via-beige-50 to-cream text-eco-900 p-6 lg:p-8 shadow-modal border border-beige-200">
        <div className="relative flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-primary-600 mb-2">Catalog Management</p>
            <h1 className="font-display text-4xl md:text-5xl">Add Product</h1>
          </div>
          <Button variant="outline" onClick={() => navigate('/admin/products')}>Back to products</Button>
        </div>
      </section>

      <form onSubmit={handleSave} className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <div className="space-y-4">
              <Input label="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              <Input label="Slug" value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} required />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea rows={4} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-gray-300" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Base Price" type="number" value={form.base_price} onChange={e => setForm({ ...form, base_price: e.target.value })} />
                <Input label="Unit Label" value={form.unit_label} onChange={e => setForm({ ...form, unit_label: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-eco-800">Category</label>
                <select className="w-full px-4 py-3 rounded-xl border" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  <option value="">Select category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </div>
          </Card>

          <Card>
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.25em] text-primary-600">Media</p>
              <Input type="file" multiple accept="image/*" onChange={e => {
                const files = Array.from(e.target.files || [])
                setForm(prev => ({ ...prev, newImages: [ ...prev.newImages, ...files.map(file => ({ file, preview: URL.createObjectURL(file), is_homepage_banner: false })) ] }))
              }} />

              {form.newImages.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {form.newImages.map((image, index) => (
                    <div key={index} className="space-y-2">
                      <div className="relative overflow-hidden rounded-lg border bg-white">
                          <img src={image.preview} className="h-32 w-full object-cover" />
                        <label className="absolute inset-x-2 bottom-2 flex items-center gap-2 rounded-full bg-white/92 px-3 py-2 text-[11px] font-semibold">
                          <input type="checkbox" checked={image.is_homepage_banner} onChange={e => setForm(prev => ({ ...prev, newImages: prev.newImages.map((img,i) => i===index?{...img,is_homepage_banner:e.target.checked}:img) }))} /> Homepage ad
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>

        <div>
          <Card className="p-6">
            <div className="space-y-3">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-primary-600">Status</p>
                <h3 className="mt-1 text-base font-semibold text-eco-900">Visibility</h3>
              </div>
              <label className="flex items-center gap-3"><input type="checkbox" checked={form.is_active} onChange={e => setForm({ ...form, is_active: e.target.checked })} /> Active</label>
              <label className="flex items-center gap-3"><input type="checkbox" checked={form.is_available} onChange={e => setForm({ ...form, is_available: e.target.checked })} /> Available</label>
              <label className="flex items-center gap-3"><input type="checkbox" checked={form.is_featured} onChange={e => setForm({ ...form, is_featured: e.target.checked })} /> Featured</label>

              <Button type="submit" className="w-full mt-4" disabled={saving}>{saving ? 'Saving...' : 'Create Product'}</Button>
            </div>
          </Card>
        </div>
      </form>
    </div>
  )
}
