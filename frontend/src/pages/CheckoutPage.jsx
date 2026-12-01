import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, CreditCard, QrCode, Truck } from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { apiError, formatPrice } from '../utils/format'

const SHIPPING_FEE = 50000

const PAYMENT_METHODS = [
  {
    id: 'mock_card',
    label: 'Thẻ tín dụng (Giả lập)',
    desc: 'Mô phỏng thanh toán trực tuyến qua thẻ Visa / Mastercard.',
    Icon: CreditCard,
  },
  {
    id: 'mock_banking',
    label: 'Chuyển khoản QR (Giả lập)',
    desc: 'Quét mã QR ngân hàng và xác nhận giao dịch tức thì.',
    Icon: QrCode,
  },
  {
    id: 'cod',
    label: 'Thanh toán khi nhận hàng (COD)',
    desc: 'Thanh toán bằng tiền mặt khi nhận nội thất tại nhà.',
    Icon: Truck,
  },
]

export default function CheckoutPage() {
  const { user } = useAuth()
  const { items, subtotal, clearCart } = useCart()

  const [form, setForm] = useState({
    shipping_name: '',
    shipping_phone: '',
    shipping_email: '',
    shipping_address: '',
    note: '',
    payment_method: 'mock_card',
  })

  const [gatewayOpen, setGatewayOpen] = useState(false)
  const [gatewayError, setGatewayError] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [createdOrder, setCreatedOrder] = useState(null)

  useEffect(() => {
    if (!user) return
    setForm((prev) => ({
      ...prev,
      shipping_name: prev.shipping_name || user.full_name || '',
      shipping_phone: prev.shipping_phone || user.phone || '',
      shipping_email: prev.shipping_email || user.email || '',
      shipping_address: prev.shipping_address || user.address || '',
    }))
  }, [user])

  const total = items.length > 0 ? subtotal + SHIPPING_FEE : 0

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function submitOrder(paymentStatus) {
    setError('')
    setGatewayError('')
    setSubmitting(true)
    try {
      const variantNotes = items
        .filter((item) => item.color || item.size)
        .map((item) => {
          const opts = [item.color && `Màu: ${item.color}`, item.size && `Kích cỡ: ${item.size}`]
            .filter(Boolean)
            .join(', ')
          return `${item.name} (${opts})`
        })
      const baseNote = form.note.trim()
      const combinedNote =
        variantNotes.length > 0
          ? [baseNote, `Tùy chọn: ${variantNotes.join(' | ')}`].filter(Boolean).join('\n')
          : baseNote

      const payload = {
        shipping_name: form.shipping_name.trim(),
        shipping_phone: form.shipping_phone.trim(),
        shipping_email: form.shipping_email.trim() || null,
        shipping_address: form.shipping_address.trim(),
        note: combinedNote || null,
        payment_method: form.payment_method,
        payment_status: paymentStatus,
        items: items.map((item) => ({
          product_id: item.id,
          quantity: item.quantity,
        })),
      }
      const { data } = await api.post('/api/v1/orders/', payload)
      setCreatedOrder(data)
      setGatewayOpen(false)
      clearCart()
    } catch (err) {
      const msg = apiError(err, 'Không thể tạo đơn hàng. Vui lòng kiểm tra lại thông tin.')
      setError(msg)
      setGatewayOpen(false)
    } finally {
      setSubmitting(false)
    }
  }

  function handleFormSubmit(event) {
    event.preventDefault()
    setError('')
    if (form.payment_method === 'cod') {
      submitOrder('unpaid')
    } else {
      setGatewayError('')
      setGatewayOpen(true)
    }
  }

  // Order Confirmation View
  if (createdOrder) {
    return (
      <section className="mx-auto max-w-2xl px-5 py-20 lg:py-28">
        <div className="border border-line bg-cream p-8 sm:p-12">
          <div className="flex items-center gap-3 text-wood">
            <CheckCircle2 strokeWidth={1.5} className="h-6 w-6" />
            <span className="text-[11px] tracking-[0.24em] uppercase">Đặt hàng thành công</span>
          </div>
          <h1 className="mt-4 font-serif text-4xl sm:text-5xl">
            Cảm ơn {createdOrder.shipping_name}.
          </h1>
          <p className="mt-3 text-muted">
            Đơn hàng <strong className="font-medium text-ink">#{createdOrder.id}</strong> đã được ghi nhận vào hệ thống.
          </p>

          <dl className="mt-8 divide-y divide-line border-y border-line text-sm">
            <div className="flex justify-between py-3">
              <dt className="text-muted">Phương thức thanh toán</dt>
              <dd className="uppercase">{createdOrder.payment_method.replace('_', ' ')}</dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-muted">Trạng thái thanh toán</dt>
              <dd className={createdOrder.payment_status === 'paid' ? 'text-wood font-medium' : 'text-ink'}>
                {createdOrder.payment_status === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}
              </dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-muted">Trạng thái đơn hàng</dt>
              <dd className="capitalize">{createdOrder.status}</dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-muted">Tổng thanh toán</dt>
              <dd className="font-serif text-xl">{formatPrice(createdOrder.total_amount)}</dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap gap-5">
            {user && (
              <Link
                to="/profile"
                className="bg-ink px-7 py-3.5 text-[12px] tracking-[0.2em] text-ivory uppercase transition hover:bg-wood"
              >
                Theo dõi đơn hàng
              </Link>
            )}
            <Link
              to="/shop"
              className="border border-ink px-7 py-3.5 text-[12px] tracking-[0.2em] uppercase transition hover:bg-ink hover:text-ivory"
            >
              Tiếp tục mua sắm
            </Link>
          </div>
        </div>
      </section>
    )
  }

  // Empty Cart Guard
  if (items.length === 0) {
    return (
      <section className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="font-serif text-5xl">Giỏ hàng đang trống</h1>
        <p className="mt-4 text-muted">Hãy chọn sản phẩm trước khi tiến hành thanh toán.</p>
        <Link
          to="/shop"
          className="mt-8 inline-flex bg-ink px-8 py-3.5 text-[12px] tracking-[0.2em] text-ivory uppercase"
        >
          Về cửa hàng
        </Link>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-[1320px] px-5 py-14 lg:px-10 lg:py-20">
      <p className="text-[11px] tracking-[0.24em] text-muted uppercase">Thanh toán</p>
      <h1 className="mt-3 font-serif text-5xl">Xác nhận đơn hàng</h1>

      <div className="mt-10 grid gap-12 lg:grid-cols-12">
        {/* Left: Shipping & Payment Form */}
        <form onSubmit={handleFormSubmit} className="space-y-8 lg:col-span-7">
          {error && (
            <p className="border border-wood/40 bg-cream px-4 py-3 text-sm text-wood">{error}</p>
          )}

          <div>
            <h2 className="font-serif text-2xl">Thông tin giao hàng</h2>
            <div className="mt-5 grid gap-6 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="text-[11px] tracking-[0.18em] text-muted uppercase">Họ và tên *</span>
                <input
                  required
                  minLength={2}
                  value={form.shipping_name}
                  onChange={(e) => update('shipping_name', e.target.value)}
                  className="mt-2 w-full border-b border-line bg-transparent py-2.5 outline-none focus:border-ink"
                />
              </label>

              <label className="block">
                <span className="text-[11px] tracking-[0.18em] text-muted uppercase">Số điện thoại *</span>
                <input
                  required
                  minLength={9}
                  value={form.shipping_phone}
                  onChange={(e) => update('shipping_phone', e.target.value)}
                  className="mt-2 w-full border-b border-line bg-transparent py-2.5 outline-none focus:border-ink"
                />
              </label>

              <label className="block">
                <span className="text-[11px] tracking-[0.18em] text-muted uppercase">Email</span>
                <input
                  type="email"
                  value={form.shipping_email}
                  onChange={(e) => update('shipping_email', e.target.value)}
                  className="mt-2 w-full border-b border-line bg-transparent py-2.5 outline-none focus:border-ink"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-[11px] tracking-[0.18em] text-muted uppercase">Địa chỉ nhận hàng *</span>
                <input
                  required
                  minLength={5}
                  value={form.shipping_address}
                  onChange={(e) => update('shipping_address', e.target.value)}
                  className="mt-2 w-full border-b border-line bg-transparent py-2.5 outline-none focus:border-ink"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-[11px] tracking-[0.18em] text-muted uppercase">Ghi chú giao hàng</span>
                <textarea
                  rows={2}
                  value={form.note}
                  onChange={(e) => update('note', e.target.value)}
                  className="mt-2 w-full resize-none border border-line bg-transparent px-3 py-2.5 outline-none focus:border-ink"
                />
              </label>
            </div>
          </div>

          <div>
            <h2 className="font-serif text-2xl">Phương thức thanh toán</h2>
            <div className="mt-4 space-y-3">
              {PAYMENT_METHODS.map(({ id, label, desc, Icon }) => {
                const selected = form.payment_method === id
                return (
                  <label
                    key={id}
                    className={`flex cursor-pointer items-start gap-4 border p-4 transition ${
                      selected ? 'border-ink bg-cream' : 'border-line hover:border-muted'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment_method"
                      value={id}
                      checked={selected}
                      onChange={() => update('payment_method', id)}
                      className="mt-1 accent-wood"
                    />
                    <Icon strokeWidth={1.5} className="mt-0.5 h-5 w-5 shrink-0 text-wood" />
                    <div>
                      <p className="text-sm font-medium">{label}</p>
                      <p className="mt-0.5 text-xs text-muted">{desc}</p>
                    </div>
                  </label>
                )
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-ink py-4 text-[12px] tracking-[0.22em] text-ivory uppercase transition hover:bg-wood disabled:opacity-60"
          >
            {submitting
              ? 'Đang xử lý…'
              : form.payment_method === 'cod'
                ? 'Đặt hàng (COD)'
                : 'Tiếp tục đến cổng thanh toán giả lập'}
          </button>
        </form>

        {/* Right: Order Summary */}
        <aside className="h-fit border border-line bg-cream p-6 sm:p-8 lg:col-span-5">
          <h2 className="font-serif text-2xl">Tóm tắt đơn hàng</h2>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {items.map((item) => (
              <li key={item.id} className="flex justify-between gap-4 py-4 text-sm">
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-xs text-muted">Số lượng: {item.quantity}</p>
                </div>
                <p className="shrink-0">{formatPrice(item.price * item.quantity)}</p>
              </li>
            ))}
          </ul>

          <div className="mt-5 space-y-2.5 text-sm">
            <div className="flex justify-between text-muted">
              <span>Tạm tính</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>Phí vận chuyển</span>
              <span>{formatPrice(SHIPPING_FEE)}</span>
            </div>
            <div className="flex items-end justify-between border-t border-line pt-4">
              <span className="text-[11px] tracking-[0.18em] text-muted uppercase">Tổng cộng</span>
              <span className="font-serif text-3xl">{formatPrice(total)}</span>
            </div>
          </div>
        </aside>
      </div>

      {/* Mock Payment Gateway Modal */}
      {gatewayOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md border border-line bg-ivory p-7 shadow-2xl">
            <p className="text-[11px] tracking-[0.22em] text-wood uppercase">Cổng thanh toán giả lập</p>
            <h3 className="mt-2 font-serif text-3xl">
              {form.payment_method === 'mock_card' ? 'Thanh toán Thẻ (Giả lập)' : 'Chuyển khoản QR (Giả lập)'}
            </h3>
            <p className="mt-2 text-sm text-muted">
              Số tiền cần thanh toán: <strong className="text-ink">{formatPrice(total)}</strong>
            </p>

            {form.payment_method === 'mock_card' ? (
              <div className="mt-5 space-y-3 border border-line bg-cream p-4 text-xs">
                <p className="text-muted">Số thẻ demo: 4242 •••• •••• 4242</p>
                <p className="text-muted">Hết hạn: 12/28 • CVV: 888</p>
              </div>
            ) : (
              <div className="mt-5 flex flex-col items-center border border-line bg-cream p-5 text-center">
                <div className="flex h-36 w-36 items-center justify-center border border-dashed border-ink/40 bg-ivory">
                  <QrCode strokeWidth={1.2} className="h-24 w-24 text-ink" />
                </div>
                <p className="mt-3 text-xs text-muted">
                  Ngân hàng: Vietcombank Demo • STK: 0123456789 • Nội dung: MOCAN ORDER
                </p>
              </div>
            )}

            {gatewayError && (
              <p className="mt-4 border border-wood/40 bg-cream px-3 py-2 text-xs text-wood">
                {gatewayError}
              </p>
            )}

            <div className="mt-6 space-y-3">
              <button
                type="button"
                disabled={submitting}
                onClick={() => submitOrder('paid')}
                className="w-full bg-ink py-3.5 text-[12px] tracking-[0.2em] text-ivory uppercase transition hover:bg-wood disabled:opacity-50"
              >
                {submitting ? 'Đang tạo đơn…' : 'Xác nhận thanh toán thành công'}
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() =>
                  setGatewayError('Giao dịch giả lập thất bại: Thẻ bị từ chối hoặc quá thời gian. Vui lòng thử lại.')
                }
                className="w-full border border-wood/50 py-3 text-[11px] tracking-[0.18em] text-wood uppercase transition hover:bg-cream"
              >
                Mô phỏng thanh toán thất bại
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => setGatewayOpen(false)}
                className="w-full py-2 text-[11px] tracking-[0.16em] text-muted uppercase hover:text-ink"
              >
                Hủy & quay lại
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

