import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useAuth } from './AuthContext'
import { get, post, del, extractList } from '../api/client'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchCart = useCallback(async () => {
    if (!user) { setItems([]); return }
    setLoading(true)
    const res = await get('/commerce/cart-items/')
    if (res.ok) setItems(extractList(res.data))
    setLoading(false)
  }, [user])

  useEffect(() => { fetchCart() }, [fetchCart])

  async function addItem(product, quantity = 1) {
    if (!user) {
      setItems(prev => {
        const e = prev.find(i => i.product === product.id || i.id === product.id)
        if (e) {
          return prev.map(i =>
            (i.product === product.id || i.id === product.id)
              ? { ...i, quantity: i.quantity + quantity }
              : i
          )
        }
        return [...prev, {
          id: Date.now().toString(),
          product: product.id,
          product_name: product.name,
          product_slug: product.slug,
          product_price: product.base_price,
          product_image: product.image_url || '',
          quantity,
          line_total: product.base_price * quantity,
        }]
      })
      return
    }
    const res = await post('/commerce/cart-items/', { product: product.id, quantity })
    if (res.ok) { fetchCart(); return }
    if (res.status === 400 && res.data?.non_field_errors) { fetchCart(); return }
  }

  async function removeItem(productId) {
    if (!user) {
      setItems(prev => prev.filter(i => i.product !== productId && i.id !== productId))
      return
    }
    await del(`/commerce/cart-items/${productId}/`)
    fetchCart()
  }

  async function updateQuantity(productId, quantity) {
    if (!user) {
      if (quantity < 1) return removeItem(productId)
      setItems(prev => prev.map(i =>
        (i.product === productId || i.id === productId)
          ? { ...i, quantity, line_total: (i.product_price || i.base_price) * quantity }
          : i
      ))
      return
    }
    if (quantity < 1) return removeItem(productId)
    await post('/commerce/cart-items/', { product: productId, quantity })
    fetchCart()
  }

  function clearCart() { setItems([]) }

  const totalItems = items.reduce((s, i) => s + (i.quantity || 0), 0)
  const totalAmount = items.reduce(
    (s, i) => s + parseFloat(i.line_total || ((i.product_price || i.base_price || 0) * (i.quantity || 0))),
    0
  )

  return (
    <CartContext.Provider value={{
      items, loading, addItem, removeItem, updateQuantity, clearCart,
      totalItems, totalAmount, fetchCart,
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
