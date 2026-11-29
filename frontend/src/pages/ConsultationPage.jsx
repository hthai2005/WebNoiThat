import { useCallback, useEffect, useState } from 'react'
import api from '../services/api'
import { apiError } from '../utils/format'
import { useAuth } from '../context/AuthContext'
import { useRooms } from '../context/CatalogContext'

const BUDGETS = ['Dưới 10 triệu', '10–30 triệu', '30–70 triệu', 'Trên 70 triệu']

const STATUS_LABEL = {
  pending: 'Chờ tiếp nhận',
  contacted: 'Đã liên hệ',
  in_progress: 'Đang tư vấn',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
}

export default function ConsultationPage() {
  const { user } = useAuth()
  const { rooms } = useRooms()
  const [form, setForm] = useState({
    guest_name: '',
    guest_email: '',
    guest_phone: '',
    room_type: '',
    budget_range: BUDGETS[1],
    preferred_date: '',
    note: '',
  })
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [history, setHistory] = useState([])
  const [historyStatus, setHistoryStatus] = useState('idle')

  const loadHistory = useCallback(() => {
    if (!user) return
    setHistoryStatus('loading')
    api
      .get('/api/v1/consultations/my', { params: { page_size: 20 } })
      .then((res) => {
        setHistory(res.data?.items || [])
        setHistoryStatus('ready')
      })
      .catch(() => {
        setHistoryStatus('error')
      })
  }, [user])

  useEffect(() => {
    loadHistory()
  }, [loadHistory])

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (!form.room_type) {
      setError('Hãy chọn không gian cần tư vấn.')
      return
    }
    setSubmitting(true)
    try {
      await api.post('/api/v1/consultations/', {
        guest_name: user ? user.full_name : form.guest_name.trim(),
        guest_email: user ? user.email : form.guest_email.trim() || null,
        guest_phone: form.guest_phone.trim() || null,
        room_type: form.room_type,
        budget_range: form.budget_range,
        note: form.note.trim() || null,
        preferred_date: form.preferred_date || null,
      })
      setDone(true)
      loadHistory()
    } catch (err) {
      setError(apiError(err, 'Chưa gửi được yêu cầu tư vấn.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-16 lg:px-10 lg:py-24">
      <section className="grid gap-12 lg:grid-cols-2">
        <div>
          <p className="text-[11px] tracking-[0.24em] text-wood uppercase">Styling Sessions</p>
          <h1 className="mt-4 font-serif text-5xl leading-tight sm:text-6xl">
            Kể cho chúng tôi về căn phòng.
          </h1>
          <p className="mt-6 max-w-md leading-relaxed text-muted">
            Buổi tư vấn giúp chọn vật liệu, tỷ lệ và những món đồ thực sự cần. Không cần bản vẽ hoàn chỉnh — chỉ cần ý định và một khoảng thời gian.
          </p>
        </div>

        {done ? (
          <div className="border border-line bg-cream px-8 py-12">
            <h2 className="font-serif text-4xl">Đã nhận yêu cầu.</h2>
            <p className="mt-4 text-muted">
              Chúng tôi sẽ liên hệ để xác nhận lịch. Bạn có thể tiếp tục xem bộ sưu tập trong lúc chờ.
            </p>
            <button
              type="button"
              onClick={() => {
                setDone(false)
                setForm((prev) => ({ ...prev, note: '', preferred_date: '' }))
              }}
              className="mt-8 border border-ink px-6 py-3 text-[11px] tracking-[0.2em] uppercase transition hover:bg-ink hover:text-ivory"
            >
              Gửi yêu cầu khác
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && <p className="border border-wood/30 bg-cream px-4 py-3 text-sm text-wood">{error}</p>}
            {!user && (
              <>
                <Field label="Họ tên" value={form.guest_name} onChange={(value) => update('guest_name', value)} required />
                <Field label="Email" type="email" value={form.guest_email} onChange={(value) => update('guest_email', value)} />
              </>
            )}
            <Field label="Số điện thoại" value={form.guest_phone} onChange={(value) => update('guest_phone', value)} required={!user} />
            <label className="block">
              <span className="text-[11px] tracking-[0.18em] text-muted uppercase">Không gian</span>
              <select
                value={form.room_type}
                onChange={(event) => update('room_type', event.target.value)}
                className="mt-2 w-full border-b border-line bg-transparent py-3 outline-none"
              >
                <option value="">Chọn phòng</option>
                {rooms.map((room) => (
                  <option key={room.id} value={room.name}>
                    {room.name}
                  </option>
                ))}
                <option value="Căn hộ trọn gói">Căn hộ trọn gói</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] tracking-[0.18em] text-muted uppercase">Ngân sách</span>
              <select
                value={form.budget_range}
                onChange={(event) => update('budget_range', event.target.value)}
                className="mt-2 w-full border-b border-line bg-transparent py-3 outline-none"
              >
                {BUDGETS.map((budget) => (
                  <option key={budget} value={budget}>
                    {budget}
                  </option>
                ))}
              </select>
            </label>
            <Field label="Ngày mong muốn" type="date" value={form.preferred_date} onChange={(value) => update('preferred_date', value)} />
            <label className="block">
              <span className="text-[11px] tracking-[0.18em] text-muted uppercase">Ghi chú</span>
              <textarea
                rows={4}
                value={form.note}
                onChange={(event) => update('note', event.target.value)}
                className="mt-2 w-full resize-none border border-line bg-transparent px-3 py-3 outline-none focus:border-ink"
              />
            </label>
            <button
              type="submit"
              disabled={submitting}
              className="bg-ink px-8 py-3.5 text-[12px] tracking-[0.2em] text-ivory uppercase transition hover:bg-wood disabled:opacity-60"
            >
              {submitting ? 'Đang gửi…' : 'Gửi yêu cầu'}
            </button>
          </form>
        )}
      </section>

      {user && (
        <section className="mt-20 border-t border-line pt-14">
          <p className="text-[11px] tracking-[0.24em] text-muted uppercase">History</p>
          <h2 className="mt-2 font-serif text-3xl sm:text-4xl">Lịch sử yêu cầu tư vấn</h2>

          {historyStatus === 'loading' && <p className="mt-6 text-sm text-muted">Đang tải lịch sử…</p>}
          {historyStatus === 'error' && <p className="mt-6 text-sm text-muted">Không tải được lịch sử tư vấn.</p>}
          {historyStatus === 'ready' && history.length === 0 && (
            <p className="mt-6 text-sm text-muted">Bạn chưa có yêu cầu tư vấn nào.</p>
          )}
          {historyStatus === 'ready' && history.length > 0 && (
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {history.map((item) => (
                <article key={item.id} className="border border-line bg-cream p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-serif text-2xl">{item.room_type}</h3>
                      <p className="mt-1 text-xs text-muted">
                        Ngân sách: {item.budget_range || '—'} • Ngày mong muốn: {item.preferred_date || 'Linh hoạt'}
                      </p>
                    </div>
                    <span className="border border-ink/20 px-2.5 py-1 text-[10px] tracking-[0.16em] uppercase">
                      {STATUS_LABEL[item.status] || item.status}
                    </span>
                  </div>
                  {item.note && <p className="mt-4 text-sm text-muted">{item.note}</p>}
                  {item.admin_reply && (
                    <div className="mt-4 border-t border-line pt-4">
                      <p className="text-[10px] tracking-[0.18em] text-wood uppercase">Phản hồi từ HTTT05</p>
                      <p className="mt-1 text-sm">{item.admin_reply}</p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  )
}

function Field({ label, value, onChange, type = 'text', required = false }) {
  return (
    <label className="block">
      <span className="text-[11px] tracking-[0.18em] text-muted uppercase">{label}</span>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full border-b border-line bg-transparent py-3 outline-none focus:border-ink"
      />
    </label>
  )
}
