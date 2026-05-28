import { useEffect, useState } from 'react'
import { get, post } from '../../api/client'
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
  const [form, setForm] = useState({ name: '', slug: '', description: '' })

  useEffect(() => {
    get('/catalog/categories/')
      .then(res => {
        if (res.ok) setCategories(res.data.results || res.data)
      })
      .finally(() => setLoading(false))
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)

    const payload = {
      name: form.name,
      slug: slugify(form.slug || form.name),
      description: form.description,
    }

    const res = await post('/catalog/categories/', payload)
    if (res.ok) {
      setCategories(prev => [...prev, res.data])
      setForm({ name: '', slug: '', description: '' })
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
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Slug</th>
                  <th className="px-4 py-3 font-medium">Description</th>
                </tr>
              </thead>
              <tbody>
                {categories.map(category => (
                  <tr key={category.id} className="border-b border-gray-100 hover:bg-gray-50">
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