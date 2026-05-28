import { useEffect, useMemo, useState } from 'react'
import { get, patch, extractList } from '../../api/client'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Modal from '../../components/ui/Modal'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import Badge from '../../components/ui/Badge'
import { formatPrice } from '../../utils/formatters'

function productImage(product) {
  return product.image_url || product.image || `https://placehold.co/120x120/f5e6d3/1a3d1f?text=${product.name?.charAt(0) || 'G'}`
}

function getStockStatus(stock) {
  if (stock <= 0) {
    return {
      label: 'Out of Stock',
      className: 'bg-red-100 text-red-700 border-red-200',
      dot: 'bg-red-500',
    }
  }
  if (stock < 10) {
    return {
      label: 'Critical',
      className: 'bg-orange-100 text-orange-700 border-orange-200',
      dot: 'bg-orange-500',
    }
  }
  if (stock < 50) {
    return {
      label: 'Low',
      className: 'bg-amber-100 text-amber-700 border-amber-200',
      dot: 'bg-amber-500',
    }
  }
  return {
    label: 'Healthy',
    className: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
  }
}

function RestockModal({ product, isOpen, onClose, onSaved }) {
  const [delta, setDelta] = useState('10')
  const [active, setActive] = useState(true)
  const [available, setAvailable] = useState(true)
  const [featured, setFeatured] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (product) {
      setDelta('10')
      setActive(product.is_active ?? true)
      setAvailable(product.is_available ?? true)
      setFeatured(product.is_featured ?? false)
    }
  }, [product])

  async function handleSave(e) {
    e.preventDefault()
    if (!product) return
    setSaving(true)
    const adjustment = parseInt(delta || '0', 10)
    const nextStock = Math.max(0, (product.stock || 0) + adjustment)
    const res = await patch(`/catalog/products/${product.slug}/`, {
      stock: nextStock,
      is_active: active,
      is_available: available,
      is_featured: featured,
    })
    if (res.ok) {
      onSaved?.(res.data)
      onClose()
    }
    setSaving(false)
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Update Stock: ${product?.name || ''}`}>
      {product && (
        <form onSubmit={handleSave} className="space-y-4">
          <div className="flex items-center gap-3 rounded-2xl border border-beige-200 bg-beige-50 p-3">
            <img src={productImage(product)} alt={product.name} className="w-14 h-14 rounded-xl object-cover" />
            <div>
              <p className="text-sm font-medium text-eco-900">{product.name}</p>
              <p className="text-xs text-gray-500">Current stock: <span className="font-semibold text-gray-900">{product.stock || 0}</span></p>
            </div>
          </div>

          <Input
            label="Stock adjustment"
            type="number"
            step="1"
            value={delta}
            onChange={e => setDelta(e.target.value)}
            required
          />
          <p className="text-xs text-gray-500 -mt-2">
            Use positive numbers to add stock and negative numbers to reduce stock.
          </p>

          <section className="rounded-2xl border border-beige-200 bg-beige-50 p-4 space-y-3">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-primary-600 font-semibold">Visibility</p>
              <h4 className="mt-1 text-sm font-semibold text-eco-900">Publish controls</h4>
            </div>
            <label className="flex items-center gap-3 text-sm text-eco-800">
              <input
                type="checkbox"
                checked={active}
                onChange={e => setActive(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              Active
            </label>
            <label className="flex items-center gap-3 text-sm text-eco-800">
              <input
                type="checkbox"
                checked={available}
                onChange={e => setAvailable(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              Available
            </label>
            <label className="flex items-center gap-3 text-sm text-eco-800">
              <input
                type="checkbox"
                checked={featured}
                onChange={e => setFeatured(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              Featured
            </label>
          </section>

          <div className="rounded-2xl border border-beige-200 bg-white p-3">
            <p className="text-sm text-gray-600">
              New stock will be <span className="font-semibold text-eco-900">{Math.max(0, (product.stock || 0) + (parseInt(delta || '0', 10) || 0))}</span>
            </p>
          </div>

          <div className="flex gap-3 justify-end">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Stock'}</Button>
          </div>
        </form>
      )}
    </Modal>
  )
}

export default function InventoryManagement() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [restockProduct, setRestockProduct] = useState(null)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    get('/catalog/products/', { all: 1, ordering: '-stock' })
      .then(res => {
        if (res.ok) setProducts(extractList(res.data))
      })
      .finally(() => setLoading(false))
  }, [])

  const summary = useMemo(() => {
    const total = products.reduce((sum, p) => sum + (p.stock || 0), 0)
    const low = products.filter(p => (p.stock || 0) > 0 && (p.stock || 0) < 50).length
    const out = products.filter(p => (p.stock || 0) <= 0).length
    const value = products.reduce((sum, p) => sum + (parseFloat(p.base_price || 0) * (p.stock || 0)), 0)
    return { total, low, out, value }
  }, [products])

  const lowStockProducts = useMemo(
    () => products.filter(p => (p.stock || 0) > 0 && (p.stock || 0) < 50),
    [products]
  )

  const filteredProducts = useMemo(() => {
    if (filter === 'low') return products.filter(p => (p.stock || 0) > 0 && (p.stock || 0) < 50)
    if (filter === 'out') return products.filter(p => (p.stock || 0) <= 0)
    if (filter === 'healthy') return products.filter(p => (p.stock || 0) >= 50)
    return products
  }, [filter, products])

  function handleSaved(updatedProduct) {
    setProducts(prev => prev.map(product => product.id === updatedProduct.id ? updatedProduct : product))
  }

  if (loading) return <Spinner />

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-eco-100 via-beige-50 to-cream text-eco-900 p-6 lg:p-8 shadow-modal border border-beige-200">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(90,160,95,0.12),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(217,164,65,0.14),transparent_30%)]" />
        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.3em] text-primary-600 mb-2">Inventory Management</p>
            <h1 className="font-display text-4xl md:text-5xl">Stock</h1>
            <p className="mt-3 text-gray-700 max-w-xl">Track stock levels, spot low inventory, and update quantities from one dedicated section.</p>
          </div>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="p-5 bg-white/90 border-beige-200">
          <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Total stock</p>
          <p className="mt-2 text-3xl font-bold text-eco-900">{summary.total}</p>
        </Card>
        <Card className="p-5 bg-white/90 border-beige-200">
          <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Low stock</p>
          <p className="mt-2 text-3xl font-bold text-eco-900">{summary.low}</p>
        </Card>
        <Card className="p-5 bg-white/90 border-beige-200">
          <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Out of stock</p>
          <p className="mt-2 text-3xl font-bold text-eco-900">{summary.out}</p>
        </Card>
        <Card className="p-5 bg-white/90 border-beige-200">
          <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Inventory value</p>
          <p className="mt-2 text-3xl font-bold text-eco-900">{formatPrice(summary.value)}</p>
        </Card>
      </div>

      {lowStockProducts.length > 0 && (
        <Card className="border-l-4 border-l-red-400 bg-red-50/40 p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Low stock alert</h2>
              <p className="text-sm text-gray-600">{lowStockProducts.length} product(s) are below the healthy threshold.</p>
            </div>
            <Badge variant="neutral" className="border border-red-200 bg-red-100 text-red-700">
              Attention
            </Badge>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {lowStockProducts.slice(0, 6).map(product => (
              <div key={product.id} className="flex items-center justify-between rounded-2xl border border-red-100 bg-white p-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img src={productImage(product)} alt={product.name} className="h-10 w-10 rounded-xl object-cover shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-eco-900 truncate">{product.name}</p>
                    <p className="text-xs text-red-600 font-semibold">Stock: {product.stock || 0}</p>
                  </div>
                </div>
                <Button size="sm" variant="outline" onClick={() => setRestockProduct(product)}>Update</Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card className="p-4 bg-white/90 border-beige-200">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-medium text-gray-700">Filter:</span>
          {[
            { key: 'all', label: 'All' },
            { key: 'healthy', label: 'Healthy' },
            { key: 'low', label: 'Low Stock' },
            { key: 'out', label: 'Out of Stock' },
          ].map(item => (
            <button
              key={item.key}
              onClick={() => setFilter(item.key)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === item.key ? 'bg-primary-500 text-white' : 'bg-beige-100 text-gray-600 hover:bg-beige-200'}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </Card>

      <Card className="overflow-hidden bg-white/90 border-beige-200 shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-beige-50 text-left text-gray-500 uppercase tracking-[0.18em] text-[11px]">
                <th className="px-4 py-4 font-medium">Product</th>
                <th className="px-4 py-4 font-medium">Category</th>
                <th className="px-4 py-4 font-medium">Price</th>
                <th className="px-4 py-4 font-medium">Stock</th>
                <th className="px-4 py-4 font-medium">Visibility</th>
                <th className="px-4 py-4 font-medium">Status</th>
                <th className="px-4 py-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length > 0 ? filteredProducts.map(product => {
                const status = getStockStatus(product.stock || 0)
                return (
                  <tr key={product.id} className="border-b border-beige-100 hover:bg-beige-50/70 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={productImage(product)} alt={product.name} className="h-11 w-11 rounded-xl object-cover border border-beige-200" />
                        <div>
                          <p className="font-medium text-eco-900">{product.name}</p>
                          <p className="text-xs text-gray-500">{product.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{product.category_name || product.category}</td>
                    <td className="px-4 py-3 font-semibold text-eco-700">{formatPrice(product.base_price)}</td>
                    <td className="px-4 py-3 font-semibold text-gray-900">{product.stock || 0}</td>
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
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${status.className}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
                        {status.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Button size="sm" variant="outline" onClick={() => setRestockProduct(product)}>Update</Button>
                    </td>
                  </tr>
                )
              }) : (
                <tr>
                  <td colSpan={7} className="px-4 py-12">
                    <EmptyState
                      emoji="📦"
                      title="No products found"
                      description="Try another stock filter."
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <RestockModal
        product={restockProduct}
        isOpen={!!restockProduct}
        onClose={() => setRestockProduct(null)}
        onSaved={handleSaved}
      />
    </div>
  )
}
