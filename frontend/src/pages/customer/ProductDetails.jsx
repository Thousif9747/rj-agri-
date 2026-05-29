import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { get, extractList } from '../../api/client'
import { useCart } from '../../context/CartContext'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import { formatPrice } from '../../utils/formatters'

export default function ProductDetails() {
  const { slug } = useParams()
  const { addItem } = useCart()
  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [quantity, setQuantity] = useState(1)
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    setLoading(true)
    setNotFound(false)
    get(`/catalog/products/${slug}/`)
      .then(res => {
        if (res.ok) {
          setProduct(res.data)
          if (res.data.category) {
            get('/catalog/products/', { category: typeof res.data.category === 'object' ? res.data.category.slug : res.data.category, page_size: 5 })
              .then(r => {
                if (r.ok) setRelated(extractList(r.data).filter(p => p.slug !== slug).slice(0, 4))
              })
          }
        } else if (res.status === 404) setNotFound(true)
      })
      .finally(() => setLoading(false))
  }, [slug])

  async function handleAdd() {
    setAdding(true)
    await addItem(product, quantity)
    setAdding(false)
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner /></div>
  if (notFound) return <div className="max-w-7xl mx-auto px-4 py-20"><EmptyState emoji="404" title="Product not found" description="This product doesn't exist or has been removed."><Link to="/products"><Button variant="outline">Browse Products</Button></Link></EmptyState></div>

  const categoryName = typeof product.category === 'object' ? product.category?.name : ''
  const catSlug = product.category_slug || (typeof product.category === 'object' ? product.category?.slug : product.category)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <nav className="text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-primary-600">Home</Link>
        <span className="mx-2">/</span>
        <Link to="/products" className="hover:text-primary-600">Products</Link>
        {catSlug && (
          <>
            <span className="mx-2">/</span>
            <Link to={`/products?category=${catSlug}`} className="hover:text-primary-600">{categoryName || catSlug}</Link>
          </>
        )}
        <span className="mx-2">/</span>
        <span className="text-gray-900">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-12">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="aspect-square bg-gray-100 rounded-xl overflow-hidden"
        >
          <img
            src={product.image_url || `https://placehold.co/600x600/f1f5f9/64748b?text=${product.name?.charAt(0)}`}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col"
        >
          {categoryName && (
            <Badge className="bg-primary-50 text-primary-700 self-start mb-3">
              {categoryName}
            </Badge>
          )}
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">{product.name}</h1>
          <p className="mt-4 text-3xl font-bold text-primary-600">{formatPrice(product.base_price)}</p>
          {product.base_price !== product.final_price && (
            <p className="text-sm text-gray-500 line-through mt-1">{formatPrice(product.final_price)}</p>
          )}

          <div className="mt-6">
            <h3 className="text-sm font-medium text-gray-900 mb-2">Description</h3>
            <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
              {product.description || 'No description available.'}
            </p>
          </div>

          <div className="mt-8 flex items-center gap-4">
            <div className="flex items-center border border-gray-300 rounded-lg">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
              >
                -
              </button>
              <span className="px-4 py-2 text-sm font-medium text-gray-900 min-w-[3rem] text-center">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
              >
                +
              </button>
            </div>
            <Button onClick={handleAdd} disabled={adding} className="flex-1">
              {adding ? 'Adding...' : 'Add to Cart'}
            </Button>
          </div>
        </motion.div>
      </div>

      {related.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-6">Related Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map(p => (
              <Link key={p.id} to={`/products/${p.slug}`}>
                <Card hover className="overflow-hidden">
                  <div className="aspect-square bg-gray-100 overflow-hidden">
                    <img
                      src={p.image_url || `https://placehold.co/300x300/f1f5f9/64748b?text=${p.name?.charAt(0)}`}
                      alt={p.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3">
                    <h3 className="font-medium text-gray-900 text-sm line-clamp-1">{p.name}</h3>
                    <p className="mt-1 text-primary-600 font-bold">{formatPrice(p.base_price)}</p>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
