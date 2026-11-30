import { useState } from 'react'
import { X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { apiError } from '../../utils/format'

export default function EditProfileModal({ onClose, onSuccess }) {
  const { user, updateProfile } = useAuth()
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    password: '',
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (form.full_name.trim().length < 2) {
      setError('Họ tên cần ít nhất 2 ký tự.')
      return
    }
    if (form.password && form.password.length < 8) {
      setError('Mật khẩu mới cần ít nhất 8 ký tự.')
      return
    }

    const payload = {
      full_name: form.full_name.trim(),
      phone: form.phone.trim() || null,
      address: form.address.trim() || null,
    }
    if (form.password) {
      payload.password = form.password
    }

    setSaving(true)
    try {
      await updateProfile(payload)
      onSuccess?.()
      onClose()
    } catch (err) {
      setError(apiError(err, 'Không cập nhật được thông tin cá nhân.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-lg border border-line bg-ivory p-6 sm:p-8">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <div>
            <p className="text-[11px] tracking-[0.2em] text-wood uppercase">Tài khoản cá nhân</p>
            <h2 className="mt-1 font-serif text-3xl">Chỉnh sửa thông tin</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Đóng">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {error && <p className="border border-wood/40 bg-cream px-4 py-3 text-sm text-wood">{error}</p>}

          <label className="block">
            <span className="text-[11px] tracking-[0.16em] text-muted uppercase">Họ và tên *</span>
            <input
              required
              value={form.full_name}
              onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
              className="mt-1.5 w-full border-b border-line bg-transparent py-2 outline-none focus:border-ink"
            />
          </label>

          <label className="block">
            <span className="text-[11px] tracking-[0.16em] text-muted uppercase">Số điện thoại</span>
            <input
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              className="mt-1.5 w-full border-b border-line bg-transparent py-2 outline-none focus:border-ink"
            />
          </label>

          <label className="block">
            <span className="text-[11px] tracking-[0.16em] text-muted uppercase">Địa chỉ</span>
            <input
              value={form.address}
              onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              className="mt-1.5 w-full border-b border-line bg-transparent py-2 outline-none focus:border-ink"
            />
          </label>

          <label className="block">
            <span className="text-[11px] tracking-[0.16em] text-muted uppercase">Mật khẩu mới (bỏ trống nếu giữ nguyên)</span>
            <input
              type="password"
              placeholder="Ít nhất 8 ký tự"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              className="mt-1.5 w-full border-b border-line bg-transparent py-2 outline-none focus:border-ink"
            />
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="border border-line px-5 py-2.5 text-xs uppercase">
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-ink px-6 py-2.5 text-xs tracking-[0.18em] text-ivory uppercase transition hover:bg-wood disabled:opacity-50"
            >
              {saving ? 'Đang lưu…' : 'Lưu thay đổi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

