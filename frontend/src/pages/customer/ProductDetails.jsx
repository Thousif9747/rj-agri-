import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { get } from '../../api/client'
import AgriProductDetail from '../../components/product/AgriProductDetail'
import Spinner from '../../components/ui/Spinner'

export default function ProductDetails() {
  const { slug } = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    setNotFound(false)

    get(`/catalog/products/${slug}/`)
      .then(res => {
        if (res.ok && res.data) {
          setProduct(res.data)
        } else {
          setNotFound(true)
        }
      })
      .catch(() => {
        setNotFound(true)
      })
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-16">
        <Spinner />
      </div>
    )
  }

  if (notFound || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-16 text-center text-slate-600">
        <div>
          <p className="text-xl font-semibold">Product not found</p>
          <p className="mt-2 text-sm">Please check the URL or return to the product listing.</p>
        </div>
      </div>
    )
  }

  return <AgriProductDetail key={slug} product={product} />
}
