import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../services/api'
import { useCatalog } from '../context/CatalogContext'
import ProductCard from '../components/product/ProductCard'
import Reveal from '../components/ui/Reveal'
import { ImageFallback } from '../components/ui/ProductVisual'
import { ProductCardSkeleton } from '../components/ui/Skeleton'
import { mediaUrl } from '../utils/media'

const SORT_OPTIONS = [
  { id: 'newest', label: 'Mới nhất' },
  { id: 'featured', label: 'Nổi bật' },
  { id: 'price_asc', label: 'Giá tăng dần' },
  { id: 'price_desc', label: 'Giá giảm dần' },
]

export default function RoomPage() {
  const { slug } = useParams()
  const { rooms, roomsStatus, categories } = useCatalog()
  const room = rooms.find((item) => item.slug === slug)
  const [categoryId, setCategoryId] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [products, setProducts] = useState([])
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    setCategoryId('')
    setSortBy('newest')
  }, [slug])

  useEffect(() => {
    if (roomsStatus !== 'ready') return
    if (!room) {
      setStatus('missing')
      return
    }
    let active = true
    setStatus('loading')
    api
      .get('/api/v1/products/', {
        params: {
          room_id: room.id,
          page_size: 24,
          sort_by: sortBy === 'featured' ? 'newest' : sortBy,
          ...(sortBy === 'featured' ? { is_featured: true } : {}),
          ...(categoryId ? { category_id: Number(categoryId) } : {}),
        },
      })
      .then((res) => {
        if (!active) return
        setProducts(res.data.items || [])
        setStatus('ready')
      })
      .catch(() => {
        if (active) setStatus('error')
      })
    return () => {
      active = false
    }
  }, [room, roomsStatus, categoryId, sortBy])

  if (roomsStatus === 'loading' || (roomsStatus === 'ready' && room && status === 'loading' && products.length === 0)) {
    return (
      <section className="mx-auto max-w-[1440px] px-5 py-14 lg:px-10">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      </section>
    )
  }

  if (roomsStatus === 'error') {
    return <section className="px-5 py-20 text-center text-muted">Không tải được danh sách phòng.</section>
  }

  if (!room || status === 'missing') {
    return (
      <section className="px-5 py-24 text-center">
        <h1 className="font-serif text-5xl">Không tìm thấy phòng</h1>
        <Link to="/shop" className="mt-6 inline-block text-[12px] tracking-[0.2em] text-wood uppercase">
          Về shop
        </Link>
      </section>
    )
  }

  const banner = mediaUrl(room.banner_image)

  return (
    <div>
      <section className="relative min-h-[46vh] bg-cream">
        {banner ? (
          <img src={banner} alt={room.name} className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <ImageFallback label={room.name} className="absolute inset-0" />
        )}
        <div className="relative flex min-h-[46vh] items-end bg-gradient-to-t from-ink/55 via-ink/20 to-transparent px-5 py-12 lg:px-10">
          <div className="max-w-2xl text-ivory">
            <p className="text-[11px] tracking-[0.24em] uppercase">Không gian sống</p>
            <h1 className="mt-3 font-serif text-5xl sm:text-6xl">{room.name}</h1>
            {room.description && <p className="mt-4 max-w-lg text-ivory/90">{room.description}</p>}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-14 lg:px-10">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
          <div className="flex flex-wrap items-center gap-4">
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="border-b border-line bg-transparent py-1.5 text-sm outline-none focus:border-ink"
            >
              <option value="">Tất cả danh mục</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <span className="text-sm text-muted">{products.length} sản phẩm</span>
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border-b border-line bg-transparent py-1.5 text-sm outline-none focus:border-ink"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {status === 'error' && <p className="text-muted">Không tải được sản phẩm của phòng này.</p>}
        {status === 'ready' && products.length === 0 && (
          <p className="text-muted">Phòng này chưa có sản phẩm phù hợp.</p>
        )}
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product, index) => (
            <Reveal key={product.id} delay={(index % 3) * 60}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  )
}
