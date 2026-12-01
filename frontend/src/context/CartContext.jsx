import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const CART_KEY = 'httt05_cart'
const CartContext = createContext(null)

function readCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_KEY) || '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart)

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items))
  }, [items])

  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const value = useMemo(() => {
    function getLineKey(item) {
      return item.lineKey || `${item.id}__${item.color || ''}__${item.size || ''}`
    }

    function addItem(product, quantity = 1, options = {}) {
      const stock = typeof product.stock_quantity === 'number' ? product.stock_quantity : null
      if (stock !== null && stock <= 0) return false

      const color = options.color || product.color || ''
      const size = options.size || product.size || ''
      const lineKey = `${product.id}__${color}__${size}`

      setItems((prev) => {
        const existing = prev.find((item) => getLineKey(item) === lineKey)
        if (existing) {
          const maxQty = stock ?? existing.stock_quantity ?? 999
          const nextQty = Math.min(existing.quantity + quantity, maxQty)
          return prev.map((item) =>
            getLineKey(item) === lineKey
              ? { ...item, lineKey, quantity: nextQty, stock_quantity: maxQty }
              : item,
          )
        }
        const initialQty = stock !== null ? Math.min(quantity, stock) : quantity
        return [
          ...prev,
          {
            lineKey,
            id: product.id,
            slug: product.slug,
            name: product.name,
            price: Number(product.price) || 0,
            material: product.material || '',
            color,
            size,
            stock_quantity: stock,
            image:
              product.primary_image ||
              product.images?.find((img) => img.is_primary) ||
              product.images?.[0] ||
              null,
            quantity: initialQty,
          },
        ]
      })
      return true
    }

    function updateQuantity(lineKeyOrId, quantity) {
      setItems((prev) => {
        if (quantity <= 0) {
          return prev.filter((item) => getLineKey(item) !== lineKeyOrId && item.id !== lineKeyOrId)
        }
        return prev.map((item) => {
          if (getLineKey(item) !== lineKeyOrId && item.id !== lineKeyOrId) return item
          const maxQty = typeof item.stock_quantity === 'number' ? item.stock_quantity : 999
          return { ...item, quantity: Math.min(quantity, maxQty) }
        })
      })
    }

    function removeItem(lineKeyOrId) {
      setItems((prev) =>
        prev.filter((item) => getLineKey(item) !== lineKeyOrId && item.id !== lineKeyOrId),
      )
    }

    function clearCart() {
      setItems([])
    }

    return { items, count, subtotal, addItem, updateQuantity, removeItem, clearCart }
  }, [items, count, subtotal])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used within CartProvider')
  return context
}
