import { useState, useEffect } from 'react'
import { get, post, patch } from '../../api/client'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import Modal from '../../components/ui/Modal'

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
  const [editingId, setEditingId] = useState(null)
  const [editingSlug, setEditingSlug] = useState(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [categoryToDelete, setCategoryToDelete] = useState(null)
  const [preview, setPreview] = useState(null)

  useEffect(() => {
    get('/catalog/categories/?all=1')
      .then(res => {
        if (res.ok) setCategories(res.data.results || res.data)
      })
      .finally(() => setLoading(false))
  }, [])

  function handleNameChange(e) {
    const name = e.target.value
    if (!editingSlug) {
      setForm(prev => ({ ...prev, name, slug: slugify(name) }))
    } else {
      setForm(prev => ({ ...prev, name }))
    }
  }

  function handleImageChange(e) {
    const file = e.target.files[0]
    if (file) {
      setForm(prev => ({ ...prev, image: file }))
      setPreview(URL.createObjectURL(file))
    }
  }

  function handleEdit(category) {
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description || '',
      image: null,
    })
    setEditingId(category.id)
    setEditingSlug(category.slug)
    setPreview(category.image || null)
  }

  function handleCancelEdit() {
    setForm({ name: '', slug: '', description: '', image: null })
    setEditingId(null)
    setEditingSlug(null)
    setPreview(null)
  }

  function handleDeleteClick(category) {
    setCategoryToDelete(category)
    setShowDeleteModal(true)
  }

  async function handleDeleteConfirm() {
    if (!categoryToDelete) return
    setSaving(true)
    try {
      const res = await fetch(`/api/catalog/categories/${categoryToDelete.slug}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': 'Bearer ' + localStorage.getItem('access_token'),
        },
      })
      if (res.ok) {
        setCategories(prev => prev.filter(c => c.id !== categoryToDelete.id))
      }
    } catch (err) {
      console.error('Delete failed', err)
    }
    setSaving(false)
    setShowDeleteModal(false)
    setCategoryToDelete(null)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)

    const formData = new FormData()
    formData.append('name', form.name)
    formData.append('slug', slugify(form.slug || form.name))
    formData.append('description', form.description)
    if (form.image) formData.append('image', form.image)

    if (editingSlug) {
      const res = await patch(`/catalog/categories/${editingSlug}/`, formData)
      if (res.ok) {
        setCategories(prev => prev.map(c => c.id === editingId ? res.data : c))
        handleCancelEdit()
      }
    } else {
      const res = await post('/catalog/categories/', formData)
      if (res.ok) {
        setCategories(prev => [...prev, res.data])
        handleCancelEdit()
      }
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
          <Input
            label="Category Name"
            name="name"
            value={form.name}
            onChange={handleNameChange}
            required
          />
          <Input
            label="Category Slug"
            name="slug"
            value={form.slug}
            onChange={e => setForm(prev => ({ ...prev, slug: e.target.value }))}
            required
          />
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-eco-800 mb-1">Description</label>
            <textarea
              name="description"
              rows={4}
              value={form.description}
              onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-lg border border-beige-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-eco-800 mb-1">Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
            />
            {preview && (
              <div className="mt-2">
                <img
                  src={preview}
                  alt="Preview"
                  className="w-20 h-20 object-cover rounded-lg border border-gray-200"
                />
              </div>
            )}
          </div>
          <div className="md:col-span-2 flex items-center gap-3">
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : editingSlug ? 'Update Category' : 'Create Category'}
            </Button>
            {editingSlug && (
              <Button type="button" variant="outline" onClick={handleCancelEdit}>
                Cancel Edit
              </Button>
            )}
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
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map(category => (
                  <tr key={category.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3">
                      {category.image ? (
                        <img src={category.image} alt={category.name} className="w-10 h-10 object-cover rounded border border-gray-200" />
                      ) : (
                        <div className="w-10 h-10 bg-gray-100 rounded border border-gray-200" />
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium">{category.name}</td>
                    <td className="px-4 py-3 text-gray-500">{category.slug}</td>
                    <td className="px-4 py-3 text-gray-500">{category.description || '-'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(category)}
                          className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteClick(category)}
                          className="text-sm text-red-600 hover:text-red-700 font-medium"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <EmptyState emoji="🗂️" title="No categories" description="Create the first category to start organizing products." />
      )}

      <Modal open={showDeleteModal} onClose={() => setShowDeleteModal(false)}>
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Category</h3>
          <p className="text-sm text-gray-500 mb-4">
            Are you sure you want to delete <strong>{categoryToDelete?.name}</strong>? This action cannot be undone.
          </p>
          <div className="flex items-center justify-end gap-3">
            <Button variant="outline" onClick={() => setShowDeleteModal(false)}>Cancel</Button>
            <Button onClick={handleDeleteConfirm} disabled={saving}>
              {saving ? 'Deleting...' : 'Delete'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
