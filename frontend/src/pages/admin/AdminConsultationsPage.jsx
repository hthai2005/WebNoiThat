import { useCallback, useEffect, useState } from 'react'
import api from '../../services/api'
import { apiError } from '../../utils/format'

const CONSULT_STATUSES = [
  { id: '', label: 'Tất cả trạng thái' },
  { id: 'pending', label: 'Chờ tiếp nhận' },
  { id: 'contacted', label: 'Đã liên hệ' },
  { id: 'in_progress', label: 'Đang tư vấn' },
  { id: 'completed', label: 'Hoàn thành' },
  { id: 'cancelled', label: 'Đã hủy' },
]

export default function AdminConsultationsPage() {
  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [statusFilter, setStatusFilter] = useState('')
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [drafts, setDrafts] = useState({})
  const [savingId, setSavingId] = useState(null)

  const loadConsultations = useCallback(() => {
    setStatus('loading')
    api
      .get('/api/v1/consultations/', {
        params: {
          page_size: 30,
          ...(statusFilter ? { status: statusFilter } : {}),
        },
      })
      .then((res) => {
        const list = res.data?.items || []
        setItems(list)
        setTotal(res.data?.total || 0)
        const initialDrafts = {}
        list.forEach((c) => {
          initialDrafts[c.id] = {
            admin_reply: c.admin_reply || '',
            status: c.status === 'pending' ? 'contacted' : c.status,
          }
        })
        setDrafts(initialDrafts)
        setStatus('ready')
      })
      .catch((err) => {
        setError(apiError(err, 'Không tải được danh sách tư vấn.'))
        setStatus('error')
      })
  }, [statusFilter])

  useEffect(() => {
    loadConsultations()
  }, [loadConsultations])

  function updateDraft(id, field, value) {
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...(prev[id] || {}), [field]: value },
    }))
  }

  async function handleReply(e, id) {
    e.preventDefault()
    const draft = drafts[id]
    if (!draft?.admin_reply?.trim()) {
      setError('Vui lòng nhập nội dung phản hồi cho khách hàng.')
      return
    }
    setSavingId(id)
    setError('')
    try {
      await api.patch(`/api/v1/consultations/${id}/reply`, {
        admin_reply: draft.admin_reply.trim(),
        status: draft.status,
      })
      loadConsultations()
    } catch (err) {
      setError(apiError(err, 'Không gửi được phản hồi.'))
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] tracking-[0.24em] text-wood uppercase">Chăm sóc & Tư vấn</p>
        <h1 className="mt-2 font-serif text-4xl sm:text-5xl">Tư vấn Trực tuyến</h1>
      </div>

      {error && <p className="border border-wood/40 bg-cream px-4 py-3 text-sm text-wood">{error}</p>}

      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-line py-4">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border-b border-line bg-transparent py-2 text-sm outline-none focus:border-ink"
        >
          {CONSULT_STATUSES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
        <span className="text-sm text-muted">{total} yêu cầu</span>
      </div>

      {status === 'loading' ? (
        <p className="text-muted">Đang tải yêu cầu tư vấn…</p>
      ) : items.length === 0 ? (
        <p className="text-muted">Chưa có yêu cầu tư vấn nào.</p>
      ) : (
        <div className="space-y-6">
          {items.map((c) => {
            const draft = drafts[c.id] || { admin_reply: '', status: 'contacted' }
            return (
              <article key={c.id} className="border border-line bg-cream p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
                  <div>
                    <p className="text-[11px] tracking-[0.18em] text-wood uppercase">
                      Yêu cầu #{c.id} • {c.room_type}
                    </p>
                    <h2 className="mt-1 font-serif text-2xl">
                      {c.guest_name || `User #${c.user_id}`}
                    </h2>
                    <p className="mt-1 text-xs text-muted">
                      {c.guest_phone || '—'} {c.guest_email ? `• ${c.guest_email}` : ''} • Ngân sách:{' '}
                      {c.budget_range || '—'} • Ngày hẹn: {c.preferred_date || 'Linh hoạt'}
                    </p>
                  </div>
                  <span className="border border-ink/20 px-2.5 py-1 text-[10px] tracking-[0.16em] uppercase">
                    {CONSULT_STATUSES.find((s) => s.id === c.status)?.label || c.status}
                  </span>
                </div>

                {c.note && <p className="mt-4 text-sm leading-relaxed text-ink">{c.note}</p>}

                <form onSubmit={(e) => handleReply(e, c.id)} className="mt-5 space-y-3 border-t border-line pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-[11px] tracking-[0.16em] text-muted uppercase">Phản hồi của Admin</span>
                    <select
                      value={draft.status}
                      onChange={(e) => updateDraft(c.id, 'status', e.target.value)}
                      className="border border-line bg-ivory px-3 py-1.5 text-xs uppercase outline-none focus:border-ink"
                    >
                      {CONSULT_STATUSES.filter((s) => s.id).map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Nhập nội dung tư vấn / lịch hẹn phản hồi cho khách…"
                    value={draft.admin_reply}
                    onChange={(e) => updateDraft(c.id, 'admin_reply', e.target.value)}
                    className="w-full border border-line bg-ivory p-3 text-sm outline-none focus:border-ink"
                  />
                  <button
                    type="submit"
                    disabled={savingId === c.id}
                    className="bg-ink px-6 py-2.5 text-[11px] tracking-[0.18em] text-ivory uppercase transition hover:bg-wood disabled:opacity-50"
                  >
                    {savingId === c.id ? 'Đang gửi…' : 'Lưu & Gửi phản hồi'}
                  </button>
                </form>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

