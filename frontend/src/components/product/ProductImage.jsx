import { useEffect, useMemo, useState } from 'react'
import { resolveMediaUrl } from '../../utils/catalogPresentation'

export function resolveProductImages(product = {}) {
  const candidates = [
    product.image_url,
    ...(Array.isArray(product.image_urls) ? product.image_urls : []),
    ...(Array.isArray(product.images)
      ? product.images.map(image => typeof image === 'string' ? image : image?.image_url || image?.url || image?.file)
      : []),
    product.product_image,
    product.image,
  ]
  return [...new Set(candidates.filter(Boolean).map(resolveMediaUrl))]
}

export function resolveProductImage(product) {
  return resolveProductImages(product)[0] || ''
}

export default function ProductImage({
  product,
  src,
  alt,
  fit = 'contain',
  eager = false,
  className = '',
  imageClassName = '',
  position,
}) {
  const resolved = useMemo(() => src || resolveProductImage(product), [src, product])
  const [failed, setFailed] = useState(!resolved)
  useEffect(() => setFailed(!resolved), [resolved])
  const objectPosition = position || product?.card_object_position || product?.object_position || 'center'

  return (
    <div className={`relative overflow-hidden bg-[#f7f4ea] ${className}`}>
      {!failed ? (
        <img
          src={resolved}
          alt={alt || product?.name || product?.product_name || 'Product'}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={eager ? 'high' : undefined}
          onError={() => setFailed(true)}
          className={`h-full w-full ${fit === 'cover' ? 'object-cover' : 'object-contain'} ${imageClassName}`}
          style={{ objectPosition }}
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center p-4 text-center" role="img" aria-label={alt || 'Product image unavailable'}>
          <div>
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-[#d7dece] bg-white text-xl text-[#315b3d]">RJ</span>
            <p className="mt-2 text-xs font-medium text-slate-500">Image unavailable</p>
          </div>
        </div>
      )}
    </div>
  )
}
