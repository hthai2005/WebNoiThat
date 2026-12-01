import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, X } from 'lucide-react'
import api from '../services/api'
import { useCatalog } from '../context/CatalogContext'
import ProductCard from '../components/product/ProductCard'
import Reveal from '../components/ui/Reveal'
import { ProductCardSkeleton } from '../components/ui/Skeleton'

const PRICE_RANGES = [
  { id: '', label: 'Tất cả mức giá', min: null, max: null },
  { id: 'under-5m', label: 'Dưới 5 triệu', min: null, max: 5000000 },
  { id: '5m-12m', label: '5 – 12 triệu', min: 5000000, max: 12000000 },
  { id: 'over-12m', label: 'Trên 12 triệu', min: 12000000, max: null },
]

const SORT_OPTIONS = [
  { id: 'newest', label: 'Mới nhất' },
  { id: 'featured', label: 'Nổi bật' },
  { id: 'price_asc', label: 'Giá tăng dần' },
  { id: 'price_desc', label: 'Giá giảm dần' },
]

export default function ShopPage() {
  const [params, setParams] = useSearchParams()
  const { rooms, categories } = useCatalog()

  const q = params.get('q') || ''
  const roomId = params.get('room') || ''
  const categoryId = params.get('category') || ''
  const priceKey = params.get('price') || ''
  const sortBy = params.get('sort') || 'newest'
  const page = Number(params.get('page') || 1)

  const [searchInput, setSearchInput] = useState(q)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [data, setData] = useState(null)
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    setSearchInput(q)
  }, [q])

  useEffect(() => {
    let active = true
    setStatus('loading')
    const priceRange = PRICE_RANGES.find((r) => r.id === priceKey) || PRICE_RANGES[0]

    api
      .get('/api/v1/products/', {
        params: {
          page,
          page_size: 12,
          sort_by: sortBy === 'featured' ? 'newest' : sortBy,
          ...(sortBy === 'featured' ? { is_featured: true } : {}),
          ...(q ? { search: q } : {}),
          ...(roomId ? { room_id: Number(roomId) } : {}),
          ...(categoryId ? { category_id: Number(categoryId) } : {}),
          ...(priceRange.min !== null ? { min_price: priceRange.min } : {}),
          ...(priceRange.max !== null ? { max_price: priceRange.max } : {}),
        },
      })
      .then((res) => {
        if (!active) return
        setData(res.data)
        setStatus('ready')
      })
      .catch(() => {
        if (active) setStatus('error')
      })

    return () => {
      active = false
    }
  }, [q, roomId, categoryId, priceKey, sortBy, page])

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1
  const hasActiveFilters = Boolean(q || roomId || categoryId || priceKey || sortBy !== 'newest')

  function updateParam(key, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, String(value))
    else next.delete(key)
    if (key !== 'page') next.delete('page')
    setParams(next)
  }

  function clearAllFilters() {
    setSearchInput('')
    setParams({})
  }

  function submitSearch(event) {
    event.preventDefault()
    updateParam('q', searchInput.trim())
  }

  return (
    <section className="mx-auto max-w-[1440px] px-5 py-14 lg:px-10 lg:py-20">
      <p className="text-[11px] tracking-[0.24em] text-muted uppercase">Cửa hàng</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-5xl">Bộ sưu tập</h1>
        {status === 'ready' && (
          <p className="text-sm text-muted">
            {data.total} sản phẩm{q ? ` cho “${q}”` : ''}
          </p>
        )}
      </div>

      {/* Filter & Sort Bar */}
      <div className="mt-10 border-y border-line py-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setFiltersOpen((open) => !open)}
              className="inline-flex items-center gap-2 border border-line px-4 py-2 text-[11px] tracking-[0.18em] uppercase transition hover:border-ink"
            >
              <SlidersHorizontal strokeWidth={1.5} className="h-3.5 w-3.5" />
              Bộ lọc
            </button>

            <form onSubmit={submitSearch} className="flex items-center border-b border-line">
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Tìm tên hoặc mã SKU…"
                className="w-44 bg-transparent py-1.5 text-sm outline-none placeholder:text-muted/70 sm:w-56"
              />
              {searchInput && (
                <button
                  type="button"
                  aria-label="Xóa từ khóa"
                  onClick={() => {
                    setSearchInput('')
                    updateParam('q', '')
                  }}
                  className="px-1 text-muted hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </form>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-[11px] tracking-[0.16em] text-wood uppercase underline underline-offset-4"
              >
                Xóa bộ lọc
              </button>
            )}
          </div>

          <label className="flex items-center gap-3 text-sm">
            <span className="text-[11px] tracking-[0.18em] text-muted uppercase">Sắp xếp</span>
            <select
              value={sortBy}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="border-b border-line bg-transparent py-1.5 text-sm outline-none focus:border-ink"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {filtersOpen && (
          <div className="mt-5 grid gap-6 border-t border-line pt-5 sm:grid-cols-3">
            <label className="block">
              <span className="text-[11px] tracking-[0.18em] text-muted uppercase">Không gian</span>
              <select
                value={roomId}
                onChange={(e) => updateParam('room', e.target.value)}
                className="mt-2 w-full border-b border-line bg-transparent py-2 text-sm outline-none focus:border-ink"
              >
                <option value="">Tất cả phòng</option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-[11px] tracking-[0.18em] text-muted uppercase">Danh mục</span>
              <select
                value={categoryId}
                onChange={(e) => updateParam('category', e.target.value)}
                className="mt-2 w-full border-b border-line bg-transparent py-2 text-sm outline-none focus:border-ink"
              >
                <option value="">Tất cả danh mục</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-[11px] tracking-[0.18em] text-muted uppercase">Khoảng giá</span>
              <select
                value={priceKey}
                onChange={(e) => updateParam('price', e.target.value)}
                className="mt-2 w-full border-b border-line bg-transparent py-2 text-sm outline-none focus:border-ink"
              >
                {PRICE_RANGES.map((range) => (
                  <option key={range.id} value={range.id}>
                    {range.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
      </div>

      {/* Product Grid */}
      <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {status === 'loading' &&
          Array.from({ length: 6 }).map((_, index) => <ProductCardSkeleton key={index} />)}
        {status === 'error' && (
          <p className="text-muted sm:col-span-2 lg:col-span-3">Không tải được sản phẩm.</p>
        )}
        {status === 'ready' && data.items.length === 0 && (
          <p className="text-muted sm:col-span-2 lg:col-span-3">
            Không có sản phẩm khớp với bộ lọc hiện tại.
          </p>
        )}
        {status === 'ready' &&
          data.items.map((product, index) => (
            <Reveal key={product.id} delay={(index % 3) * 60}>
              <ProductCard product={product} />
            </Reveal>
          ))}
      </div>

      {status === 'ready' && totalPages > 1 && (
        <div className="mt-14 flex items-center justify-center gap-4 text-sm">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => updateParam('page', page - 1)}
            className="tracking-[0.16em] uppercase disabled:opacity-30"
          >
            Trước
          </button>
          <span className="text-muted">
            {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => updateParam('page', page + 1)}
            className="tracking-[0.16em] uppercase disabled:opacity-30"
          >
            Sau
          </button>
        </div>
      )}
    </section>
  )
}
