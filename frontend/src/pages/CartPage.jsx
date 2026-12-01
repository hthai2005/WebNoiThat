import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../utils/format'
import ProductVisual from '../components/ui/ProductVisual'

const SHIPPING_FEE = 50000

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeItem } = useCart()
  const total = items.length > 0 ? subtotal + SHIPPING_FEE : 0

  return (
    <section className="mx-auto max-w-[1100px] px-5 py-16 lg:py-24">
      <p className="text-[11px] tracking-[0.24em] text-muted uppercase">Túi hàng</p>
      <h1 className="mt-3 font-serif text-5xl">Giỏ hàng</h1>

      {items.length === 0 ? (
        <div className="mt-10 border-t border-line pt-10">
          <p className="text-muted">Giỏ đang trống. Những món đồ bạn thêm sẽ nằm ở đây.</p>
          <Link
            to="/shop"
            className="mt-6 inline-flex border border-ink px-7 py-3 text-[12px] tracking-[0.2em] uppercase transition hover:bg-ink hover:text-ivory"
          >
            Khám phá bộ sưu tập
          </Link>
        </div>
      ) : (
        <div className="mt-10">
          <ul className="divide-y divide-line border-y border-line">
            {items.map((item) => {
              const key = item.lineKey || `${item.id}__${item.color || ''}__${item.size || ''}`
              const atMax =
                typeof item.stock_quantity === 'number' && item.quantity >= item.stock_quantity
              return (
                <li
                  key={key}
                  className="grid grid-cols-[88px_1fr] gap-4 py-6 sm:grid-cols-[120px_1fr_auto] sm:items-center"
                >
                  <Link to={`/products/${item.slug}`} className="aspect-[4/5] overflow-hidden bg-cream">
                    <ProductVisual image={item.image} alt={item.name} className="h-full w-full object-cover" />
                  </Link>
                  <div>
                    <Link to={`/products/${item.slug}`} className="font-serif text-2xl">
                      {item.name}
                    </Link>
                    {item.material && <p className="mt-1 text-sm text-muted">{item.material}</p>}
                    {(item.color || item.size) && (
                      <p className="mt-1 text-xs tracking-wide text-wood">
                        {[item.color && `Màu: ${item.color}`, item.size && `Kích cỡ: ${item.size}`]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    )}
                    <p className="mt-2 text-sm">{formatPrice(item.price)}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        className="h-8 w-8 border border-line"
                        onClick={() => updateQuantity(key, item.quantity - 1)}
                        aria-label="Giảm số lượng"
                      >
                        −
                      </button>
                      <span className="min-w-6 text-center text-sm">{item.quantity}</span>
                      <button
                        type="button"
                        disabled={atMax}
                        className="h-8 w-8 border border-line disabled:opacity-30"
                        onClick={() => updateQuantity(key, item.quantity + 1)}
                        aria-label="Tăng số lượng"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        className="ml-2 text-[11px] tracking-[0.16em] text-muted uppercase hover:text-ink"
                        onClick={() => removeItem(key)}
                      >
                        Xóa
                      </button>
                      {atMax && (
                        <span className="text-xs text-wood">Đã đạt giới hạn tồn kho</span>
                      )}
                    </div>
                  </div>
                  <p className="hidden text-sm sm:block">{formatPrice(item.price * item.quantity)}</p>
                </li>
              )
            })}
          </ul>

          <div className="mt-8 ml-auto max-w-sm space-y-3 text-sm">
            <div className="flex justify-between text-muted">
              <span>Tạm tính</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>Phí vận chuyển tiêu chuẩn</span>
              <span>{formatPrice(SHIPPING_FEE)}</span>
            </div>
            <div className="flex items-end justify-between border-t border-line pt-4">
              <span className="text-[11px] tracking-[0.18em] text-muted uppercase">Tổng cộng</span>
              <span className="font-serif text-3xl">{formatPrice(total)}</span>
            </div>
            <Link
              to="/checkout"
              className="mt-6 flex w-full items-center justify-center bg-ink py-4 text-[12px] tracking-[0.22em] text-ivory uppercase transition hover:bg-wood"
            >
              Tiến hành thanh toán
            </Link>
          </div>
        </div>
      )}
    </section>
  )
}
