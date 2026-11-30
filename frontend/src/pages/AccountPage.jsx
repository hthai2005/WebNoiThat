import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import { formatPrice } from '../utils/format'
import EditProfileModal from '../components/ui/EditProfileModal'

const ORDER_STATUS_LABEL = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  shipping: 'Đang giao hàng',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
}

const CONSULT_STATUS_LABEL = {
  pending: 'Chờ tiếp nhận',
  contacted: 'Đã liên hệ',
  in_progress: 'Đang tư vấn',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
}

export default function AccountPage() {
  const { user, loading, logout, isAdmin, isStaff, canAccessPortal } = useAuth()
  const [orders, setOrders] = useState([])
  const [consultations, setConsultations] = useState([])
  const [dataStatus, setDataStatus] = useState('idle')
  const [editOpen, setEditOpen] = useState(false)
  const [savedMsg, setSavedMsg] = useState('')

  useEffect(() => {
    if (!user) return
    let active = true
    setDataStatus('loading')
    Promise.all([
      api.get('/api/v1/orders/my', { params: { page_size: 20 } }),
      api.get('/api/v1/consultations/my', { params: { page_size: 20 } }),
    ])
      .then(([ordersRes, consultRes]) => {
        if (!active) return
        setOrders(ordersRes.data?.items || [])
        setConsultations(consultRes.data?.items || [])
        setDataStatus('ready')
      })
      .catch(() => {
        if (active) setDataStatus('error')
      })
    return () => {
      active = false
    }
  }, [user])

  if (loading) {
    return <section className="px-5 py-24 text-center text-muted">Đang mở tài khoản…</section>
  }

  if (!user) {
    return (
      <section className="mx-auto max-w-lg px-5 py-24 text-center">
        <h1 className="font-serif text-5xl">Tài khoản</h1>
        <p className="mt-4 text-muted">Đăng nhập để xem hồ sơ, đơn hàng và lịch sử tư vấn của bạn.</p>
        <Link
          to="/login"
          className="mt-8 inline-flex bg-ink px-8 py-3.5 text-[12px] tracking-[0.2em] text-ivory uppercase"
        >
          Đăng nhập
        </Link>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-4xl px-5 py-16 lg:py-24">
      <p className="text-[11px] tracking-[0.24em] text-muted uppercase">
        {isAdmin ? 'Quản trị viên' : isStaff ? 'Nhân viên' : 'Khách hàng'}
      </p>
      <h1 className="mt-3 font-serif text-5xl">{user.full_name}</h1>
      <dl className="mt-10 divide-y divide-line border-y border-line text-sm">
        <Row label="Email" value={user.email} />
        <Row label="Điện thoại" value={user.phone || '—'} />
        <Row label="Địa chỉ" value={user.address || '—'} />
        <Row label="Vai trò" value={user.role} />
      </dl>
      <div className="mt-8 flex flex-wrap items-center gap-6">
        <button
          type="button"
          onClick={() => {
            setSavedMsg('')
            setEditOpen(true)
          }}
          className="border border-ink px-5 py-2.5 text-[11px] tracking-[0.18em] uppercase transition hover:bg-ink hover:text-ivory"
        >
          Sửa thông tin
        </button>
        {canAccessPortal && (
          <Link to={isStaff ? '/admin/orders' : '/admin'} className="text-[12px] tracking-[0.18em] text-wood uppercase">
            Vào trang quản trị
          </Link>
        )}
        <button type="button" onClick={logout} className="text-[12px] tracking-[0.18em] uppercase">
          Đăng xuất
        </button>
      </div>
      {savedMsg && <p className="mt-4 text-sm text-wood">{savedMsg}</p>}
      {editOpen && (
        <EditProfileModal
          onClose={() => setEditOpen(false)}
          onSuccess={() => setSavedMsg('Đã cập nhật thông tin tài khoản.')}
        />
      )}

      {/* Orders History */}
      <div className="mt-16 border-t border-line pt-12">
        <h2 className="font-serif text-3xl">Đơn hàng đã đặt</h2>
        {dataStatus === 'loading' && <p className="mt-4 text-sm text-muted">Đang tải đơn hàng…</p>}
        {dataStatus === 'error' && <p className="mt-4 text-sm text-muted">Không tải được danh sách đơn hàng.</p>}
        {dataStatus === 'ready' && orders.length === 0 && (
          <p className="mt-4 text-sm text-muted">Bạn chưa có đơn hàng nào.</p>
        )}
        {dataStatus === 'ready' && orders.length > 0 && (
          <div className="mt-6 space-y-5">
            {orders.map((order) => (
              <article key={order.id} className="border border-line bg-cream p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                  <div>
                    <p className="text-[11px] tracking-[0.18em] text-muted uppercase">Đơn hàng #{order.id}</p>
                    <p className="mt-1 text-xs text-muted">
                      {new Date(order.created_at).toLocaleDateString('vi-VN')} • {order.shipping_address}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[10px] tracking-[0.16em] uppercase">
                    <span className="border border-ink/20 px-2.5 py-1">
                      {ORDER_STATUS_LABEL[order.status] || order.status}
                    </span>
                    <span
                      className={`px-2.5 py-1 ${
                        order.payment_status === 'paid'
                          ? 'bg-wood text-ivory'
                          : 'border border-line text-muted'
                      }`}
                    >
                      {order.payment_status === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}
                    </span>
                  </div>
                </div>

                <ul className="divide-y divide-line text-sm">
                  {order.items?.map((item) => (
                    <li key={item.id} className="flex justify-between gap-4 py-3">
                      <span>
                        {item.product_name} × {item.quantity}
                      </span>
                      <span>{formatPrice(item.subtotal)}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex items-center justify-between border-t border-line pt-4 text-sm">
                  <span className="text-muted">Tổng cộng (gồm vận chuyển)</span>
                  <span className="font-serif text-2xl">{formatPrice(order.total_amount)}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Consultations History */}
      <div className="mt-16 border-t border-line pt-12">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-serif text-3xl">Lịch sử tư vấn</h2>
          <Link to="/consultation" className="text-[11px] tracking-[0.18em] text-wood uppercase">
            Đặt lịch mới
          </Link>
        </div>
        {dataStatus === 'ready' && consultations.length === 0 && (
          <p className="mt-4 text-sm text-muted">Bạn chưa có yêu cầu tư vấn nào.</p>
        )}
        {dataStatus === 'ready' && consultations.length > 0 && (
          <div className="mt-6 space-y-4">
            {consultations.map((c) => (
              <article key={c.id} className="border border-line bg-cream p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-serif text-2xl">{c.room_type}</h3>
                    <p className="mt-1 text-xs text-muted">
                      Ngân sách: {c.budget_range || '—'} • Ngày mong muốn: {c.preferred_date || 'Linh hoạt'}
                    </p>
                  </div>
                  <span className="border border-ink/20 px-2.5 py-1 text-[10px] tracking-[0.16em] uppercase">
                    {CONSULT_STATUS_LABEL[c.status] || c.status}
                  </span>
                </div>
                {c.note && <p className="mt-3 text-sm text-muted">{c.note}</p>}
                {c.admin_reply && (
                  <div className="mt-4 border-t border-line pt-3">
                    <p className="text-[10px] tracking-[0.18em] text-wood uppercase">Phản hồi từ Mộc An</p>
                    <p className="mt-1 text-sm">{c.admin_reply}</p>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function Row({ label, value }) {
  return (
    <div className="grid gap-1 py-4 sm:grid-cols-3">
      <dt className="text-muted">{label}</dt>
      <dd className="sm:col-span-2">{value}</dd>
    </div>
  )
}
