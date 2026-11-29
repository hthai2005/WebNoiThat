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
    function addItem(product, quantity = 1) {
      const stock = typeof product.stock_quantity === 'number' ? product.stock_quantity : null
      if (stock !== null && stock <= 0) return false

      setItems((prev) => {
        const existing = prev.find((item) => item.id === product.id)
        if (existing) {
          const maxQty = stock ?? existing.stock_quantity ?? 999
          const nextQty = Math.min(existing.quantity + quantity, maxQty)
          return prev.map((item) =>
            item.id === product.id
              ? { ...item, quantity: nextQty, stock_quantity: maxQty }
              : item,
          )
        }
        const initialQty = stock !== null ? Math.min(quantity, stock) : quantity
        return [
          ...prev,
          {
            id: product.id,
            slug: product.slug,
            name: product.name,
            price: Number(product.price) || 0,
            material: product.material || '',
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

    function updateQuantity(id, quantity) {
      setItems((prev) => {
        if (quantity <= 0) return prev.filter((item) => item.id !== id)
        return prev.map((item) => {
          if (item.id !== id) return item
          const maxQty = typeof item.stock_quantity === 'number' ? item.stock_quantity : 999
          return { ...item, quantity: Math.min(quantity, maxQty) }
        })
      })
    }

    function removeItem(id) {
      setItems((prev) => prev.filter((item) => item.id !== id))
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
