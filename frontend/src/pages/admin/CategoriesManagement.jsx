import { useEffect, useState } from 'react'
import { get, post, extractList } from '../../api/client'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

export default function CategoriesManagement() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ name: '', slug: '', description: '', image: null })
  const [imagePreview, setImagePreview] = useState('')

  useEffect(() => {
    get('/catalog/categories/')
      .then(res => {
        if (res.ok) setCategories(extractList(res.data))
      })
      .finally(() => setLoading(false))
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)

    const fd = new FormData()
    fd.append('name', form.name)
    fd.append('slug', slugify(form.slug || form.name))
    fd.append('description', form.description)
    if (form.image) fd.append('image', form.image)

    const res = await post('/catalog/categories/', fd)
    if (res.ok) {
      setCategories(prev => [...prev, res.data])
      setForm({ name: '', slug: '', description: '', image: null })
      setImagePreview('')
    }

    setSaving(false)
  }

  if (loading) return <Spinner />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-gray-500 mb-2">Catalog</p>
          <h1 className="text-3xl font-bold text-gray-900">Categories</h1>
        </div>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
          <Input label="Category Name" name="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value, slug: form.slug || slugify(e.target.value) })} required />
          <Input label="Category Slug" name="slug" value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} required />
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-eco-800 mb-1">Description</label>
            <textarea
              name="description"
              rows={4}
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-beige-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-eco-800 mb-1">Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={e => {
                const file = e.target.files?.[0]
                if (file) {
                  setForm({ ...form, image: file })
                  setImagePreview(URL.createObjectURL(file))
                }
              }}
              className="w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
            />
            {imagePreview && (
              <img src={imagePreview} alt="Preview" className="mt-2 h-24 w-24 rounded-xl object-cover border border-beige-200" />
            )}
          </div>
          <div className="md:col-span-2">
            <Button type="submit" disabled={saving}>{saving ? 'Creating...' : 'Create Category'}</Button>
          </div>
        </form>
      </Card>

      {categories.length > 0 ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left text-gray-500">
                  <th className="px-4 py-3 font-medium">Image</th>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Slug</th>
                  <th className="px-4 py-3 font-medium">Description</th>
                </tr>
              </thead>
              <tbody>
                {categories.map(category => (
                  <tr key={category.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3">
                      {category.image_url ? (
                        <img src={category.image_url} alt={category.name} className="h-10 w-10 rounded-xl object-cover border border-beige-200" />
                      ) : (
                        <div className="h-10 w-10 rounded-xl bg-beige-100 flex items-center justify-center text-gray-400 text-sm">
                          {category.name.charAt(0)}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium">{category.name}</td>
                    <td className="px-4 py-3 text-gray-500">{category.slug}</td>
                    <td className="px-4 py-3 text-gray-500">{category.description || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <EmptyState emoji="🗂️" title="No categories" description="Create the first category to start organizing products." />
      )}
    </div>
  )
}
