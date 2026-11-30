import { useCallback, useEffect, useState } from 'react'
import { Pencil, Plus, Trash2, Upload, X } from 'lucide-react'
import api from '../../services/api'
import { useCatalog } from '../../context/CatalogContext'
import { apiError } from '../../utils/format'
import { mediaUrl } from '../../utils/media'
import { ImageFallback } from '../../components/ui/ProductVisual'

function toSlug(str) {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
}

export default function AdminRoomsPage() {
  const { refreshRooms } = useCatalog()
  const [rooms, setRooms] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({ name: '', slug: '', description: '', sort_order: '0', is_active: true })
  const [saving, setSaving] = useState(false)
  const [uploadingId, setUploadingId] = useState(null)

  const loadRooms = useCallback(() => {
    setStatus('loading')
    api
      .get('/api/v1/rooms/')
      .then((res) => {
        setRooms(Array.isArray(res.data) ? res.data : [])
        setStatus('ready')
      })
      .catch((err) => {
        setError(apiError(err, 'Không tải được danh sách phòng.'))
        setStatus('error')
      })
  }, [])

  useEffect(() => {
    loadRooms()
  }, [loadRooms])

  function openCreate() {
    setEditingId(null)
    setForm({ name: '', slug: '', description: '', sort_order: String(rooms.length + 1), is_active: true })
    setFormOpen(true)
  }

  function openEdit(room) {
    setEditingId(room.id)
    setForm({
      name: room.name || '',
      slug: room.slug || '',
      description: room.description || '',
      sort_order: String(room.sort_order ?? 0),
      is_active: Boolean(room.is_active),
    })
    setFormOpen(true)
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim() || toSlug(form.name),
      description: form.description.trim() || null,
      sort_order: Number(form.sort_order) || 0,
      is_active: form.is_active,
    }
    try {
      if (editingId) {
        await api.patch(`/api/v1/rooms/${editingId}`, payload)
      } else {
        await api.post('/api/v1/rooms/', payload)
      }
      setFormOpen(false)
      loadRooms()
      refreshRooms()
    } catch (err) {
      setError(apiError(err, 'Không lưu được phòng.'))
    } finally {
      setSaving(false)
    }
  }

  async function handleUploadBanner(roomId, file) {
    if (!file) return
    setUploadingId(roomId)
    setError('')
    try {
      const formData = new FormData()
      formData.append('file', file)
      await api.post(`/api/v1/rooms/${roomId}/banner`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      loadRooms()
      refreshRooms()
    } catch (err) {
      setError(apiError(err, 'Không upload được ảnh banner.'))
    } finally {
      setUploadingId(null)
    }
  }

  async function handleDelete(room) {
    if (!window.confirm(`Xóa phòng "${room.name}"?`)) return
    try {
      await api.delete(`/api/v1/rooms/${room.id}`)
      loadRooms()
      refreshRooms()
    } catch (err) {
      setError(apiError(err, 'Không xóa được phòng.'))
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] tracking-[0.24em] text-wood uppercase">Không gian trưng bày</p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl">Bộ sưu tập Phòng</h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-ink px-5 py-3 text-[11px] tracking-[0.2em] text-ivory uppercase transition hover:bg-wood"
        >
          <Plus className="h-4 w-4" />
          Thêm phòng
        </button>
      </div>

      {error && <p className="border border-wood/40 bg-cream px-4 py-3 text-sm text-wood">{error}</p>}

      {status === 'loading' ? (
        <p className="text-muted">Đang tải phòng…</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {rooms.map((room) => {
            const banner = mediaUrl(room.banner_image)
            return (
              <article key={room.id} className="border border-line bg-cream">
                <div className="relative aspect-[16/10] overflow-hidden bg-ivory">
                  {banner ? (
                    <img src={banner} alt={room.name} className="h-full w-full object-cover" />
                  ) : (
                    <ImageFallback label={room.name} />
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-serif text-2xl">{room.name}</h2>
                      <p className="text-xs text-muted">/{room.slug}</p>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(room)}
                        className="border border-line p-1.5 hover:border-ink"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(room)}
                        className="border border-line p-1.5 text-wood hover:border-wood"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  {room.description && <p className="mt-2 line-clamp-2 text-sm text-muted">{room.description}</p>}

                  <label className="mt-4 inline-flex cursor-pointer items-center gap-2 border border-ink px-3.5 py-2 text-[11px] tracking-[0.16em] uppercase transition hover:bg-ink hover:text-ivory">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingId === room.id ? 'Đang upload…' : 'Đổi ảnh banner'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={uploadingId === room.id}
                      onChange={(e) => handleUploadBanner(room.id, e.target.files?.[0])}
                      className="hidden"
                    />
                  </label>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="w-full max-w-lg border border-line bg-ivory p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <h2 className="font-serif text-3xl">{editingId ? 'Sửa phòng' : 'Thêm phòng mới'}</h2>
              <button type="button" onClick={() => setFormOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="mt-6 space-y-5">
              <label className="block">
                <span className="text-[11px] tracking-[0.16em] text-muted uppercase">Tên phòng *</span>
                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      name: e.target.value,
                      slug: editingId ? f.slug : toSlug(e.target.value),
                    }))
                  }
                  className="mt-1.5 w-full border-b border-line bg-transparent py-2 outline-none focus:border-ink"
                />
              </label>
              <label className="block">
                <span className="text-[11px] tracking-[0.16em] text-muted uppercase">Slug *</span>
                <input
                  required
                  value={form.slug}
                  onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                  className="mt-1.5 w-full border-b border-line bg-transparent py-2 outline-none focus:border-ink"
                />
              </label>
              <label className="block">
                <span className="text-[11px] tracking-[0.16em] text-muted uppercase">Mô tả</span>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="mt-1.5 w-full border border-line bg-transparent p-2.5 outline-none focus:border-ink"
                />
              </label>
              <label className="block">
                <span className="text-[11px] tracking-[0.16em] text-muted uppercase">Thứ tự hiển thị</span>
                <input
                  type="number"
                  value={form.sort_order}
                  onChange={(e) => setForm((f) => ({ ...f, sort_order: e.target.value }))}
                  className="mt-1.5 w-full border-b border-line bg-transparent py-2 outline-none focus:border-ink"
                />
              </label>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setFormOpen(false)} className="border border-line px-5 py-2.5 text-xs uppercase">
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-ink px-6 py-2.5 text-xs tracking-[0.18em] text-ivory uppercase hover:bg-wood disabled:opacity-50"
                >
                  {saving ? 'Đang lưu…' : 'Lưu phòng'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

