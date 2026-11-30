import { useCallback, useEffect, useState } from 'react'
import { Pencil, X } from 'lucide-react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { apiError } from '../../utils/format'

const ROLES = [
  { id: 'admin', label: 'Quản trị viên (Admin)' },
  { id: 'staff', label: 'Nhân viên (Staff)' },
  { id: 'customer', label: 'Khách hàng (Customer)' },
]

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const [editingUser, setEditingUser] = useState(null)
  const [editForm, setEditForm] = useState({ full_name: '', phone: '', address: '', role: 'customer', is_active: true })
  const [savingEdit, setSavingEdit] = useState(false)

  const loadUsers = useCallback(() => {
    setStatus('loading')
    api
      .get('/api/v1/users/', { params: { limit: 100 } })
      .then((res) => {
        setUsers(Array.isArray(res.data) ? res.data : [])
        setStatus('ready')
      })
      .catch((err) => {
        setError(apiError(err, 'Không tải được danh sách tài khoản.'))
        setStatus('error')
      })
  }, [])

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  async function handleRoleChange(targetUser, nextRole) {
    setUpdatingId(targetUser.id)
    setError('')
    try {
      await api.patch(`/api/v1/users/${targetUser.id}`, { role: nextRole })
      loadUsers()
    } catch (err) {
      setError(apiError(err, 'Không thay đổi được vai trò.'))
    } finally {
      setUpdatingId(null)
    }
  }

  async function handleToggleActive(targetUser) {
    setUpdatingId(targetUser.id)
    setError('')
    try {
      await api.patch(`/api/v1/users/${targetUser.id}`, { is_active: !targetUser.is_active })
      loadUsers()
    } catch (err) {
      setError(apiError(err, 'Không cập nhật được trạng thái tài khoản.'))
    } finally {
      setUpdatingId(null)
    }
  }

  function openEdit(u) {
    setError('')
    setEditingUser(u)
    setEditForm({
      full_name: u.full_name || '',
      phone: u.phone || '',
      address: u.address || '',
      role: u.role,
      is_active: Boolean(u.is_active),
    })
  }

  async function handleSaveEdit(e) {
    e.preventDefault()
    if (!editingUser) return
    setSavingEdit(true)
    setError('')
    try {
      await api.patch(`/api/v1/users/${editingUser.id}`, {
        full_name: editForm.full_name.trim(),
        phone: editForm.phone.trim() || null,
        address: editForm.address.trim() || null,
        role: editForm.role,
        is_active: editForm.is_active,
      })
      setEditingUser(null)
      loadUsers()
    } catch (err) {
      setError(apiError(err, 'Không cập nhật được thông tin người dùng.'))
    } finally {
      setSavingEdit(false)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] tracking-[0.24em] text-wood uppercase">Phân quyền hệ thống</p>
        <h1 className="mt-2 font-serif text-4xl sm:text-5xl">Tài khoản & Phân quyền</h1>
      </div>

      {error && <p className="border border-wood/40 bg-cream px-4 py-3 text-sm text-wood">{error}</p>}

      <div className="overflow-x-auto border border-line bg-cream">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-[11px] tracking-[0.16em] text-muted uppercase">
            <tr>
              <th className="px-4 py-3">Họ tên</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Số điện thoại</th>
              <th className="px-4 py-3">Vai trò</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-right">Sửa</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {status === 'loading' && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted">
                  Đang tải danh sách tài khoản…
                </td>
              </tr>
            )}
            {status === 'ready' && users.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted">
                  Chưa có tài khoản nào.
                </td>
              </tr>
            )}
            {users.map((u) => {
              const isSelf = u.id === currentUser?.id
              return (
                <tr key={u.id} className="hover:bg-ivory/60">
                  <td className="px-4 py-3 font-medium">
                    {u.full_name}
                    {isSelf && <span className="ml-2 text-[10px] tracking-[0.14em] text-wood uppercase">(Bạn)</span>}
                  </td>
                  <td className="px-4 py-3 text-muted">{u.email}</td>
                  <td className="px-4 py-3 text-muted">{u.phone || '—'}</td>
                  <td className="px-4 py-3">
                    <select
                      disabled={isSelf || updatingId === u.id}
                      value={u.role}
                      onChange={(e) => handleRoleChange(u, e.target.value)}
                      className="border border-line bg-ivory px-2.5 py-1.5 text-xs outline-none focus:border-ink disabled:opacity-50"
                    >
                      {ROLES.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      disabled={isSelf || updatingId === u.id}
                      onClick={() => handleToggleActive(u)}
                      className={`px-2.5 py-1 text-[11px] tracking-[0.14em] uppercase disabled:opacity-50 ${
                        u.is_active ? 'border border-ink/20 text-ink' : 'bg-ink text-ivory'
                      }`}
                    >
                      {u.is_active ? 'Hoạt động' : 'Đã khóa'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => openEdit(u)}
                      title="Sửa thông tin"
                      className="border border-line p-1.5 hover:border-ink"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="w-full max-w-lg border border-line bg-ivory p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <div>
                <p className="text-[11px] tracking-[0.2em] text-wood uppercase">{editingUser.email}</p>
                <h2 className="mt-1 font-serif text-3xl">Cập nhật tài khoản</h2>
              </div>
              <button type="button" onClick={() => setEditingUser(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-6 space-y-5">
              <label className="block">
                <span className="text-[11px] tracking-[0.16em] text-muted uppercase">Họ và tên *</span>
                <input
                  required
                  value={editForm.full_name}
                  onChange={(e) => setEditForm((f) => ({ ...f, full_name: e.target.value }))}
                  className="mt-1.5 w-full border-b border-line bg-transparent py-2 outline-none focus:border-ink"
                />
              </label>

              <label className="block">
                <span className="text-[11px] tracking-[0.16em] text-muted uppercase">Số điện thoại</span>
                <input
                  value={editForm.phone}
                  onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
                  className="mt-1.5 w-full border-b border-line bg-transparent py-2 outline-none focus:border-ink"
                />
              </label>

              <label className="block">
                <span className="text-[11px] tracking-[0.16em] text-muted uppercase">Địa chỉ</span>
                <input
                  value={editForm.address}
                  onChange={(e) => setEditForm((f) => ({ ...f, address: e.target.value }))}
                  className="mt-1.5 w-full border-b border-line bg-transparent py-2 outline-none focus:border-ink"
                />
              </label>

              {editingUser.id !== currentUser?.id && (
                <label className="block">
                  <span className="text-[11px] tracking-[0.16em] text-muted uppercase">Vai trò</span>
                  <select
                    value={editForm.role}
                    onChange={(e) => setEditForm((f) => ({ ...f, role: e.target.value }))}
                    className="mt-1.5 w-full border-b border-line bg-transparent py-2 text-sm outline-none focus:border-ink"
                  >
                    {ROLES.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setEditingUser(null)} className="border border-line px-5 py-2.5 text-xs uppercase">
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="bg-ink px-6 py-2.5 text-xs tracking-[0.18em] text-ivory uppercase hover:bg-wood disabled:opacity-50"
                >
                  {savingEdit ? 'Đang lưu…' : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

