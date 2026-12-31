import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { useAuth } from './AuthContext'
import { get, post, del, patch, extractList } from '../api/client'
import { resolveProductImage } from '../components/product/ProductImage'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth()
  const [items, setItems] = useState(() => {
    const local = localStorage.getItem(localStorage.getItem('access_token') ? 'cart_items' : 'guest_cart_items')
    try { return local ? JSON.parse(local) : [] } catch { return [] }
  })
  const [loading, setLoading] = useState(false)
  const quantityRequestRef = useRef({})
  const cartUserRef = useRef(null)

  useEffect(() => {
    if (authLoading) return
    if (cartUserRef.current && !user) {
      cartUserRef.current = null
      try { setItems(JSON.parse(localStorage.getItem('guest_cart_items') || '[]')) } catch { setItems([]) }
      return
    }
    cartUserRef.current = user
    localStorage.setItem('cart_items', JSON.stringify(items))
    if (!user) localStorage.setItem('guest_cart_items', JSON.stringify(items))
  }, [items, user, authLoading])

  const fetchCart = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const res = await get('/commerce/cart-items/')
    if (res.ok) {
      const serverItems = extractList(res.data)
      setItems(serverItems.map(s => {
        const local = items.find(i => i.product === s.product && (i.variant || null) === (s.variant || null))
        return {
          ...s,
          product_price: s.product_price || local?.product_price || s.base_price || 0,
          product_name: s.product_name || local?.product_name || '',
          product_slug: s.product_slug || local?.product_slug || '',
        }
      }))
    }
    setLoading(false)
  }, [user])

  useEffect(() => { fetchCart() }, [fetchCart])

  async function addItem(product, quantity = 1, variant = null) {
    const variantId = variant?.id || null
    const unitPrice = variant ? parseFloat(variant.price) : (parseFloat(product?.base_price) || parseFloat(product?.product_price || 0))
    const variantName = variant?.name || ''

    if (!user) {
      setItems(prev => {
        const key = variantId ? `${product.id}-${variantId}` : product.id
        const e = prev.find(i => {
          const iKey = i.variant ? `${i.product}-${i.variant}` : i.product
          return iKey === key
        })
        if (e) {
          return prev.map(i => {
            const iKey = i.variant ? `${i.product}-${i.variant}` : i.product
            return iKey === key ? { ...i, quantity: i.quantity + quantity, line_total: (i.product_price || unitPrice) * (i.quantity + quantity) } : i
          })
        }
        return [...prev, {
          id: Date.now().toString(),
          product: product.id,
          variant: variantId,
          variant_name: variantName,
          product_name: product.name || product.product_name,
          product_slug: product.slug || product.product_slug,
          product_price: unitPrice,
          product_image: resolveProductImage(product),
          quantity,
          line_total: unitPrice * quantity,
        }]
      })
      return
    }
    const payload = { product: product.id, quantity }
    if (variantId) payload.variant = variantId
    const res = await post('/commerce/cart-items/', payload)
    if (res.ok) {
      // Update local state directly to preserve variant pricing (server may not return product_price)
      setItems(prev => {
        const key = variantId ? `${product.id}-${variantId}` : product.id
        const existing = prev.find(i => {
          const iKey = i.variant ? `${i.product}-${i.variant}` : i.product
          return iKey === key
        })
        if (existing) {
          return prev.map(i => {
            const iKey = i.variant ? `${i.product}-${i.variant}` : i.product
            return iKey === key
              ? { ...i, quantity: i.quantity + quantity, line_total: (i.product_price || unitPrice) * (i.quantity + quantity) }
              : i
          })
        }
        const serverItem = res.data || {}
        return [...prev, {
          id: serverItem.id || Date.now().toString(),
          product: product.id,
          variant: variantId,
          variant_name: variantName,
          product_name: product.name || product.product_name,
          product_slug: product.slug || product.product_slug,
          product_price: unitPrice,
          product_image: resolveProductImage(product),
          quantity,
          line_total: unitPrice * quantity,
        }]
      })
      return
    }
    if (res.status === 400 && res.data?.non_field_errors) { fetchCart(); return }
  }

  async function removeItem(cartItemId) {
    if (!user) {
      setItems(prev => prev.filter(i => i.product !== cartItemId && i.id !== cartItemId))
      return
    }
    await del(`/commerce/cart-items/${cartItemId}/`)
    fetchCart()
  }

  async function updateQuantity(identifier, quantity, variantId) {
    if (!user) {
      if (quantity < 1) return removeItem(identifier)
      setItems(prev => prev.map(i => {
        const matches = i.id === identifier || (
          variantId
            ? i.product === identifier && i.variant === variantId
            : i.product === identifier
        )
        return matches
          ? { ...i, quantity, line_total: (i.product_price || i?.base_price) * quantity }
          : i
      }))
      return
    }
    if (quantity < 1) return removeItem(identifier)
    // If the identifier matches a cart-item ID, PATCH the cart-item to the absolute quantity.
    const byId = items.find(i => i.id === identifier)
    if (byId) {
      const requestNumber = (quantityRequestRef.current[identifier] || 0) + 1
      quantityRequestRef.current[identifier] = requestNumber
      setItems(prev => prev.map(i => (
        i.id === identifier
          ? { ...i, quantity, line_total: (i.product_price || i?.base_price || 0) * quantity }
          : i
      )))
      const res = await patch(`/commerce/cart-items/${identifier}/`, { quantity })
      if (quantityRequestRef.current[identifier] !== requestNumber) return
      if (!res.ok) {
        await fetchCart()
        return
      }
      setItems(prev => prev.map(i => (
        i.id === identifier
          ? {
              ...i,
              ...res.data,
              product_price: res.data?.product_price || i.product_price,
              product_name: res.data?.product_name || i.product_name,
              product_slug: res.data?.product_slug || i.product_slug,
            }
          : i
      )))
      return
    }
    // Backend treats POST /commerce/cart-items/ as a delta update by product ID.
    const current = items.find(i => i.product === identifier || i.id === identifier)
    const delta = current ? quantity - (current.quantity || 0) : quantity
    if (delta === 0) return
    const payload = { product: identifier, quantity: delta }
    if (variantId) payload.variant = variantId
    await post('/commerce/cart-items/', payload)
    fetchCart()
  }

  function clearCart() { setItems([]) }

  /* ── Direct Buy (Buy Now) support ── */
  const [directCheckoutItem, setDirectCheckoutItemState] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('direct_checkout_item') || 'null') } catch { return null }
  })
  function setDirectCheckoutItem(item) {
    setDirectCheckoutItemState(item)
    if (item) sessionStorage.setItem('direct_checkout_item', JSON.stringify(item))
    else sessionStorage.removeItem('direct_checkout_item')
  }
  function clearDirectCheckout() { setDirectCheckoutItem(null) }

  const totalItems = items.reduce((s, i) => s + (i.quantity || 0), 0)
  const totalAmount = items.reduce(
    (s, i) => s + parseFloat(i.line_total || ((i.product_price || i?.base_price || 0) * (i.quantity || 0))),
    0
  )

  return (
    <CartContext.Provider value={{
      items, loading, addItem, removeItem, updateQuantity, clearCart,
      totalItems, totalAmount, fetchCart,
      directCheckoutItem, setDirectCheckoutItem, clearDirectCheckout,
    }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const c = useContext(CartContext)
  if (!c) throw new Error('useCart must be used within CartProvider')
  return c
}
