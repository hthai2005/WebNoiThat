import { useCallback, useEffect, useState } from 'react'
import api from '../../services/api'
import { apiError, formatPrice } from '../../utils/format'

const ORDER_STATUSES = [
  { id: '', label: 'Tất cả trạng thái đơn' },
  { id: 'pending', label: 'Chờ xác nhận' },
  { id: 'confirmed', label: 'Đã xác nhận' },
  { id: 'shipping', label: 'Đang giao hàng' },
  { id: 'completed', label: 'Hoàn thành' },
  { id: 'cancelled', label: 'Đã hủy' },
]

const PAYMENT_STATUSES = [
  { id: '', label: 'Tất cả thanh toán' },
  { id: 'paid', label: 'Đã thanh toán' },
  { id: 'unpaid', label: 'Chưa thanh toán' },
]

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [paymentFilter, setPaymentFilter] = useState('')
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const loadOrders = useCallback(() => {
    setStatus('loading')
    api
      .get('/api/v1/orders/', {
        params: {
          page,
          page_size: 15,
          ...(statusFilter ? { status: statusFilter } : {}),
          ...(paymentFilter ? { payment_status: paymentFilter } : {}),
        },
      })
      .then((res) => {
        setOrders(res.data?.items || [])
        setTotal(res.data?.total || 0)
        setStatus('ready')
      })
      .catch((err) => {
        setError(apiError(err, 'Không tải được danh sách đơn hàng.'))
        setStatus('error')
      })
  }, [page, statusFilter, paymentFilter])

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  async function changeOrderStatus(orderId, nextStatus) {
    setUpdatingId(orderId)
    setError('')
    try {
      await api.patch(`/api/v1/orders/${orderId}/status`, { status: nextStatus })
      loadOrders()
    } catch (err) {
      setError(apiError(err, 'Không cập nhật được trạng thái đơn hàng.'))
    } finally {
      setUpdatingId(null)
    }
  }

  async function changePaymentStatus(orderId, nextPayment) {
    setUpdatingId(orderId)
    setError('')
    try {
      await api.patch(`/api/v1/orders/${orderId}/payment`, { payment_status: nextPayment })
      loadOrders()
    } catch (err) {
      setError(apiError(err, 'Không cập nhật được trạng thái thanh toán.'))
    } finally {
      setUpdatingId(null)
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / 15))

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] tracking-[0.24em] text-wood uppercase">Đơn đặt hàng</p>
        <h1 className="mt-2 font-serif text-4xl sm:text-5xl">Quản lý Đơn hàng</h1>
      </div>

      {error && <p className="border border-wood/40 bg-cream px-4 py-3 text-sm text-wood">{error}</p>}

      <div className="flex flex-wrap gap-4 border-y border-line py-4">
        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1)
            setStatusFilter(e.target.value)
          }}
          className="border-b border-line bg-transparent py-2 text-sm outline-none focus:border-ink"
        >
          {ORDER_STATUSES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>

        <select
          value={paymentFilter}
          onChange={(e) => {
            setPage(1)
            setPaymentFilter(e.target.value)
          }}
          className="border-b border-line bg-transparent py-2 text-sm outline-none focus:border-ink"
        >
          {PAYMENT_STATUSES.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>

        <span className="ml-auto self-center text-sm text-muted">{total} đơn hàng</span>
      </div>

      {status === 'loading' ? (
        <p className="text-muted">Đang tải đơn hàng…</p>
      ) : orders.length === 0 ? (
        <p className="text-muted">Không có đơn hàng nào khớp bộ lọc.</p>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <article key={order.id} className="border border-line bg-cream p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
                <div>
                  <p className="text-[11px] tracking-[0.18em] text-wood uppercase">
                    Đơn #{order.id} • {order.payment_method.replace('_', ' ')}
                  </p>
                  <h2 className="mt-1 font-serif text-2xl">{order.shipping_name}</h2>
                  <p className="mt-1 text-xs text-muted">
                    {order.shipping_phone} {order.shipping_email ? `• ${order.shipping_email}` : ''} •{' '}
                    {order.shipping_address}
                  </p>
                  {order.note && <p className="mt-1 text-xs italic text-muted">Ghi chú: {order.note}</p>}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <select
                    disabled={updatingId === order.id}
                    value={order.status}
                    onChange={(e) => changeOrderStatus(order.id, e.target.value)}
                    className="border border-line bg-ivory px-3 py-2 text-xs uppercase outline-none focus:border-ink"
                  >
                    {ORDER_STATUSES.filter((s) => s.id).map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>

                  <select
                    disabled={updatingId === order.id}
                    value={order.payment_status}
                    onChange={(e) => changePaymentStatus(order.id, e.target.value)}
                    className="border border-line bg-ivory px-3 py-2 text-xs uppercase outline-none focus:border-ink"
                  >
                    {PAYMENT_STATUSES.filter((p) => p.id).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <ul className="divide-y divide-line text-sm">
                {order.items?.map((item) => (
                  <li key={item.id} className="flex justify-between gap-4 py-2.5">
                    <span>
                      {item.product_name} {item.product_sku ? `(${item.product_sku})` : ''} × {item.quantity}
                    </span>
                    <span>{formatPrice(item.subtotal)}</span>
                  </li>
                ))}
              </ul>

              <div className="flex items-center justify-between border-t border-line pt-3 text-sm">
                <span className="text-xs text-muted">
                  Ngày đặt: {new Date(order.created_at).toLocaleString('vi-VN')}
                </span>
                <span className="font-serif text-2xl">{formatPrice(order.total_amount)}</span>
              </div>
            </article>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 text-sm">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="uppercase disabled:opacity-30"
          >
            Trước
          </button>
          <span className="text-muted">
            {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="uppercase disabled:opacity-30"
          >
            Sau
          </button>
        </div>
      )}
    </div>
  )
}

