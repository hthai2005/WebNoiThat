import { useState } from 'react'
import { Link } from 'react-router-dom'
import ProductVisual, { OptionalImage } from '../ui/ProductVisual'
import { formatPrice } from '../../utils/format'
import { useCart } from '../../context/CartContext'

export default function ProductCard({ product }) {
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)
  const outOfStock = product.stock_quantity === 0

  function handleAdd(event) {
    event.preventDefault()
    if (outOfStock) return
    const ok = addItem(product)
    if (!ok) return
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1600)
  }

  return (
    <article className="group">
      <Link to={`/products/${product.slug}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-cream">
          <ProductVisual
            image={product.primary_image}
            alt={product.name}
            className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.035]"
          />
          <OptionalImage
            image={product.secondary_image}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-700 ease-out group-hover:opacity-100"
          />
          {outOfStock && (
            <span className="absolute top-3 left-3 bg-ink/85 px-2.5 py-1 text-[10px] tracking-[0.2em] text-ivory uppercase">
              Hết hàng
            </span>
          )}
        </div>
        <div className="mt-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="font-serif text-[1.35rem] leading-tight text-ink">{product.name}</h3>
            <p className="mt-1 line-clamp-2 text-sm text-muted">
              {product.material || 'Chất liệu sẽ được cập nhật'}
            </p>
          </div>
          <p className="shrink-0 pt-1 text-sm text-ink">{formatPrice(product.price)}</p>
        </div>
      </Link>
      <button
        type="button"
        disabled={outOfStock}
        onClick={handleAdd}
        className="mt-3 text-[11px] tracking-[0.2em] text-wood uppercase transition hover:text-ink disabled:cursor-not-allowed disabled:text-muted/60"
      >
        {outOfStock ? 'Tạm hết hàng' : added ? 'Đã thêm vào giỏ' : 'Thêm vào giỏ'}
      </button>
    </article>
  )
}
