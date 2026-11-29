import { useCallback, useEffect, useState } from 'react'
import { ImagePlus, Pencil, Plus, Star, Trash2, Upload, X } from 'lucide-react'
import api from '../../services/api'
import { useCatalog } from '../../context/CatalogContext'
import { apiError, formatPrice } from '../../utils/format'
import ProductVisual from '../../components/ui/ProductVisual'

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

const EMPTY_FORM = {
  name: '',
  slug: '',
  sku: '',
  description: '',
  material: '',
  dimensions: '',
  price: '',
  stock_quantity: '10',
  room_id: '',
  category_id: '',
  is_featured: false,
  is_active: true,
}

export default function AdminProductsPage() {
  const { rooms, categories } = useCatalog()
  const [products, setProducts] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [roomFilter, setRoomFilter] = useState('')
  const [catFilter, setCatFilter] = useState('')
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  // Product Form Modal
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  // Image Manager Modal
  const [imageProduct, setImageProduct] = useState(null)
  const [uploadingImages, setUploadingImages] = useState(false)
  const [dragActive, setDragActive] = useState(false)

  const loadProducts = useCallback(() => {
    setStatus('loading')
    api
      .get('/api/v1/products/', {
        params: {
          page,
          page_size: 12,
          include_inactive: true,
          ...(search.trim() ? { search: search.trim() } : {}),
          ...(roomFilter ? { room_id: Number(roomFilter) } : {}),
          ...(catFilter ? { category_id: Number(catFilter) } : {}),
        },
      })
      .then((res) => {
        setProducts(res.data?.items || [])
        setTotal(res.data?.total || 0)
        setStatus('ready')
      })
      .catch((err) => {
        setError(apiError(err, 'Không tải được danh sách sản phẩm.'))
        setStatus('error')
      })
  }, [page, search, roomFilter, catFilter])

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  function openCreate() {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setError('')
    setFormOpen(true)
  }

  async function openEdit(item) {
    setError('')
    try {
      const { data } = await api.get(`/api/v1/products/${item.id}`)
      setEditingId(data.id)
      setForm({
        name: data.name || '',
        slug: data.slug || '',
        sku: data.sku || '',
        description: data.description || '',
        material: data.material || '',
        dimensions: data.dimensions || '',
        price: String(data.price ?? ''),
        stock_quantity: String(data.stock_quantity ?? 0),
        room_id: data.room_id ? String(data.room_id) : '',
        category_id: data.category_id ? String(data.category_id) : '',
        is_featured: Boolean(data.is_featured),
        is_active: Boolean(data.is_active),
      })
      setFormOpen(true)
    } catch (err) {
      setError(apiError(err, 'Không mở được thông tin sản phẩm.'))
    }
  }

  async function handleSaveProduct(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    const payload = {
      name: form.name.trim(),
      slug: (form.slug.trim() || toSlug(form.name)),
      sku: form.sku.trim() || null,
      description: form.description.trim() || null,
      material: form.material.trim() || null,
      dimensions: form.dimensions.trim() || null,
      price: Number(form.price) || 0,
      stock_quantity: Number(form.stock_quantity) || 0,
      room_id: form.room_id ? Number(form.room_id) : null,
      category_id: form.category_id ? Number(form.category_id) : null,
      is_featured: form.is_featured,
      is_active: form.is_active,
    }

    try {
      if (editingId) {
        await api.patch(`/api/v1/products/${editingId}`, payload)
      } else {
        await api.post('/api/v1/products/', payload)
      }
      setFormOpen(false)
      loadProducts()
    } catch (err) {
      setError(apiError(err, 'Không lưu được sản phẩm.'))
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteProduct(item) {
    if (!window.confirm(`Xóa sản phẩm "${item.name}"?`)) return
    try {
      await api.delete(`/api/v1/products/${item.id}`)
      loadProducts()
    } catch (err) {
      setError(apiError(err, 'Không xóa được sản phẩm.'))
    }
  }

  async function openImageManager(item) {
    setError('')
    try {
      const { data } = await api.get(`/api/v1/products/${item.id}`)
      setImageProduct(data)
    } catch (err) {
      setError(apiError(err, 'Không tải được ảnh sản phẩm.'))
    }
  }

  async function uploadFiles(fileList) {
    if (!imageProduct || !fileList || fileList.length === 0) return
    setUploadingImages(true)
    setError('')
    try {
      const formData = new FormData()
      Array.from(fileList).forEach((f) => formData.append('files', f))
      const { data } = await api.post(
        `/api/v1/products/${imageProduct.id}/images/batch`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      )
      setImageProduct(data)
      loadProducts()
    } catch (err) {
      setError(apiError(err, 'Lỗi upload ảnh (chỉ hỗ trợ JPG/PNG/WebP, tối đa 10MB).'))
    } finally {
      setUploadingImages(false)
    }
  }

  async function setPrimaryImage(imageId) {
    if (!imageProduct) return
    try {
      const { data } = await api.patch(`/api/v1/products/${imageProduct.id}/images/${imageId}/primary`)
      setImageProduct(data)
      loadProducts()
    } catch (err) {
      setError(apiError(err, 'Không đặt được ảnh đại diện.'))
    }
  }

  async function deleteImage(imageId) {
    if (!imageProduct) return
    try {
      await api.delete(`/api/v1/products/${imageProduct.id}/images/${imageId}`)
      const { data } = await api.get(`/api/v1/products/${imageProduct.id}`)
      setImageProduct(data)
      loadProducts()
    } catch (err) {
      setError(apiError(err, 'Không xóa được ảnh.'))
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / 12))

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] tracking-[0.24em] text-wood uppercase">Catalog</p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl">Sản phẩm & Hình ảnh</h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-ink px-5 py-3 text-[11px] tracking-[0.2em] text-ivory uppercase transition hover:bg-wood"
        >
          <Plus className="h-4 w-4" />
          Thêm sản phẩm
        </button>
      </div>

      {error && <p className="border border-wood/40 bg-cream px-4 py-3 text-sm text-wood">{error}</p>}

      {/* Filters */}
      <div className="grid gap-4 border-y border-line py-4 sm:grid-cols-3">
        <input
          value={search}
          onChange={(e) => {
            setPage(1)
            setSearch(e.target.value)
          }}
          placeholder="Tìm theo tên hoặc SKU…"
          className="border-b border-line bg-transparent py-2 text-sm outline-none focus:border-ink"
        />
        <select
          value={roomFilter}
          onChange={(e) => {
            setPage(1)
            setRoomFilter(e.target.value)
          }}
          className="border-b border-line bg-transparent py-2 text-sm outline-none focus:border-ink"
        >
          <option value="">Tất cả phòng</option>
          {rooms.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
        <select
          value={catFilter}
          onChange={(e) => {
            setPage(1)
            setCatFilter(e.target.value)
          }}
          className="border-b border-line bg-transparent py-2 text-sm outline-none focus:border-ink"
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Product Table */}
      <div className="overflow-x-auto border border-line bg-cream">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-[11px] tracking-[0.16em] text-muted uppercase">
            <tr>
              <th className="px-4 py-3">Ảnh</th>
              <th className="px-4 py-3">Sản phẩm</th>
              <th className="px-4 py-3">Giá</th>
              <th className="px-4 py-3">Tồn kho</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {status === 'loading' && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted">
                  Đang tải sản phẩm…
                </td>
              </tr>
            )}
            {status === 'ready' && products.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted">
                  Chưa có sản phẩm phù hợp.
                </td>
              </tr>
            )}
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-ivory/60">
                <td className="px-4 py-3">
                  <div className="h-14 w-12 overflow-hidden bg-ivory">
                    <ProductVisual image={p.primary_image} thumb alt={p.name} className="h-full w-full object-cover" />
                  </div>
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium">{p.name}</p>
                  <p className="text-xs text-muted">{p.sku || p.slug}</p>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">{formatPrice(p.price)}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-block px-2 py-0.5 text-xs ${
                      p.stock_quantity === 0
                        ? 'bg-ink text-ivory'
                        : p.stock_quantity <= 5
                          ? 'border border-wood text-wood'
                          : 'text-ink'
                    }`}
                  >
                    {p.stock_quantity}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs">
                  {p.is_featured && (
                    <span className="mr-2 border border-wood/40 px-2 py-0.5 text-wood">Nổi bật</span>
                  )}
                  {!p.is_active && <span className="text-muted">Đang ẩn</span>}
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openImageManager(p)}
                      title="Quản lý ảnh WebP"
                      className="border border-line px-2.5 py-1.5 text-xs hover:border-ink"
                    >
                      <ImagePlus className="inline h-3.5 w-3.5 mr-1" />
                      Ảnh
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      title="Sửa"
                      className="border border-line p-1.5 hover:border-ink"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(p)}
                      title="Xóa"
                      className="border border-line p-1.5 text-wood hover:border-wood"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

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

      {/* Product Create/Edit Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-line bg-ivory p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <h2 className="font-serif text-3xl">{editingId ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm mới'}</h2>
              <button type="button" onClick={() => setFormOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="mt-6 grid gap-5 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="text-[11px] tracking-[0.16em] text-muted uppercase">Tên sản phẩm *</span>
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
                <span className="text-[11px] tracking-[0.16em] text-muted uppercase">Mã SKU</span>
                <input
                  value={form.sku}
                  onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
                  className="mt-1.5 w-full border-b border-line bg-transparent py-2 outline-none focus:border-ink"
                />
              </label>

              <label className="block">
                <span className="text-[11px] tracking-[0.16em] text-muted uppercase">Giá bán (VNĐ) *</span>
                <input
                  type="number"
                  min="0"
                  required
                  value={form.price}
                  onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                  className="mt-1.5 w-full border-b border-line bg-transparent py-2 outline-none focus:border-ink"
                />
              </label>

              <label className="block">
                <span className="text-[11px] tracking-[0.16em] text-muted uppercase">Số lượng tồn kho *</span>
                <input
                  type="number"
                  min="0"
                  required
                  value={form.stock_quantity}
                  onChange={(e) => setForm((f) => ({ ...f, stock_quantity: e.target.value }))}
                  className="mt-1.5 w-full border-b border-line bg-transparent py-2 outline-none focus:border-ink"
                />
              </label>

              <label className="block">
                <span className="text-[11px] tracking-[0.16em] text-muted uppercase">Phòng</span>
                <select
                  value={form.room_id}
                  onChange={(e) => setForm((f) => ({ ...f, room_id: e.target.value }))}
                  className="mt-1.5 w-full border-b border-line bg-transparent py-2 outline-none focus:border-ink"
                >
                  <option value="">Chọn phòng</option>
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-[11px] tracking-[0.16em] text-muted uppercase">Danh mục</span>
                <select
                  value={form.category_id}
                  onChange={(e) => setForm((f) => ({ ...f, category_id: e.target.value }))}
                  className="mt-1.5 w-full border-b border-line bg-transparent py-2 outline-none focus:border-ink"
                >
                  <option value="">Chọn danh mục</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-[11px] tracking-[0.16em] text-muted uppercase">Chất liệu</span>
                <input
                  value={form.material}
                  onChange={(e) => setForm((f) => ({ ...f, material: e.target.value }))}
                  className="mt-1.5 w-full border-b border-line bg-transparent py-2 outline-none focus:border-ink"
                />
              </label>

              <label className="block">
                <span className="text-[11px] tracking-[0.16em] text-muted uppercase">Kích thước</span>
                <input
                  value={form.dimensions}
                  onChange={(e) => setForm((f) => ({ ...f, dimensions: e.target.value }))}
                  className="mt-1.5 w-full border-b border-line bg-transparent py-2 outline-none focus:border-ink"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-[11px] tracking-[0.16em] text-muted uppercase">Mô tả</span>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="mt-1.5 w-full border border-line bg-transparent p-2.5 outline-none focus:border-ink"
                />
              </label>

              <div className="flex items-center gap-6 sm:col-span-2">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) => setForm((f) => ({ ...f, is_featured: e.target.checked }))}
                    className="accent-wood"
                  />
                  Sản phẩm nổi bật (Featured)
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
                    className="accent-wood"
                  />
                  Hiển thị trên cửa hàng
                </label>
              </div>

              <div className="flex justify-end gap-3 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="border border-line px-6 py-2.5 text-xs uppercase"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-ink px-7 py-2.5 text-xs tracking-[0.18em] text-ivory uppercase hover:bg-wood disabled:opacity-50"
                >
                  {saving ? 'Đang lưu…' : 'Lưu sản phẩm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Multi-Image Manager Modal */}
      {imageProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-line bg-ivory p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <div>
                <p className="text-[11px] tracking-[0.2em] text-wood uppercase">WebP Media Pipeline</p>
                <h2 className="mt-1 font-serif text-3xl">{imageProduct.name}</h2>
              </div>
              <button type="button" onClick={() => setImageProduct(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Drag & Drop Zone */}
            <label
              onDragOver={(e) => {
                e.preventDefault()
                setDragActive(true)
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault()
                setDragActive(false)
                uploadFiles(e.dataTransfer.files)
              }}
              className={`mt-6 flex cursor-pointer flex-col items-center justify-center border border-dashed p-8 text-center transition ${
                dragActive ? 'border-wood bg-cream' : 'border-line hover:border-ink'
              }`}
            >
              <Upload strokeWidth={1.5} className="h-7 w-7 text-wood" />
              <p className="mt-3 text-sm font-medium">
                {uploadingImages ? 'Đang xử lý EXIF & nén WebP…' : 'Kéo-thả nhiều ảnh vào đây hoặc bấm để chọn'}
              </p>
              <p className="mt-1 text-xs text-muted">
                Hỗ trợ JPG, PNG, WebP (tối đa 10MB). Tự động xuất WebP 1600px + Thumbnail 500px.
              </p>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                disabled={uploadingImages}
                onChange={(e) => uploadFiles(e.target.files)}
                className="hidden"
              />
            </label>

            {/* Uploaded Images Grid */}
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {(imageProduct.images || []).map((img) => (
                <div key={img.id} className="border border-line bg-cream p-2">
                  <div className="relative aspect-[4/5] overflow-hidden bg-ivory">
                    <ProductVisual image={img} thumb alt={img.alt_text || imageProduct.name} className="h-full w-full object-cover" />
                    {img.is_primary && (
                      <span className="absolute top-2 left-2 bg-ink px-2 py-0.5 text-[10px] tracking-[0.14em] text-ivory uppercase">
                        Ảnh chính
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      disabled={img.is_primary}
                      onClick={() => setPrimaryImage(img.id)}
                      className="inline-flex items-center gap-1 text-wood disabled:opacity-40"
                    >
                      <Star className="h-3.5 w-3.5" />
                      {img.is_primary ? 'Mặc định' : 'Đặt chính'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteImage(img.id)}
                      className="text-muted hover:text-wood"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

