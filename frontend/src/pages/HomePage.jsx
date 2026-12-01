import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import { useRooms } from '../context/CatalogContext'
import ProductCard from '../components/product/ProductCard'
import Reveal from '../components/ui/Reveal'
import { ImageFallback } from '../components/ui/ProductVisual'
import { ProductCardSkeleton, RoomCardSkeleton } from '../components/ui/Skeleton'
import { mediaUrl } from '../utils/media'

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=2000&q=80'

const ROOM_WASH = ['#E6DDD2', '#DDD2C6', '#E9E1D6', '#D8CFC4', '#E3D8CC']

export default function HomePage() {
  const { rooms, roomsStatus } = useRooms()
  const [products, setProducts] = useState([])
  const [productStatus, setProductStatus] = useState('loading')
  const [heroFailed, setHeroFailed] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const featured = await api.get('/api/v1/products/', {
          params: { is_featured: true, page_size: 8 },
        })
        let items = featured.data?.items || []
        if (items.length === 0) {
          const latest = await api.get('/api/v1/products/', { params: { page_size: 8 } })
          items = latest.data?.items || []
        }
        if (active) {
          setProducts(items)
          setProductStatus('ready')
        }
      } catch {
        if (active) setProductStatus('error')
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  return (
    <div>
      <section className="grid min-h-[calc(100vh-118px)] lg:grid-cols-12">
        <div className="flex flex-col justify-end bg-ivory px-5 py-14 sm:px-10 lg:col-span-5 lg:px-12 lg:py-16">
          <p className="text-[11px] tracking-[0.28em] text-wood uppercase">Bộ sưu tập 2026</p>
          <h1 className="mt-5 max-w-md font-serif text-5xl leading-[0.95] font-medium sm:text-6xl lg:text-[4.6rem]">
            Không gian sống, được chăm chút từng đường nét.
          </h1>
          <p className="mt-6 max-w-sm text-base leading-relaxed text-muted">
            Bộ sưu tập nội thất Bắc Âu của Mộc An — vải lanh, gỗ sồi, óc chó và ánh sáng dịu.
          </p>
          <Link
            to="/shop"
            className="mt-10 inline-flex w-fit items-center border border-ink px-7 py-3.5 text-[12px] tracking-[0.22em] uppercase transition hover:bg-ink hover:text-ivory"
          >
            Khám phá bộ sưu tập
          </Link>
        </div>
        <div className="relative min-h-[62vw] bg-cream lg:col-span-7 lg:min-h-0">
          {heroFailed ? (
            <ImageFallback label="Mộc An" className="absolute inset-0" />
          ) : (
            <img
              src={HERO_IMAGE}
              alt="Phòng khách tông kem, gỗ sáng và vải linen"
              className="absolute inset-0 h-full w-full object-cover"
              onError={() => setHeroFailed(true)}
            />
          )}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-20 lg:px-10 lg:py-28">
        <Reveal>
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="text-[11px] tracking-[0.24em] text-muted uppercase">Theo không gian</p>
              <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Chọn theo không gian</h2>
            </div>
            <Link to="/shop" className="hidden text-[11px] tracking-[0.2em] text-wood uppercase sm:inline">
              Xem tất cả
            </Link>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5 lg:gap-5">
          {roomsStatus === 'loading' &&
            Array.from({ length: 5 }).map((_, index) => <RoomCardSkeleton key={index} />)}
          {roomsStatus === 'error' && (
            <p className="col-span-full text-muted">Không tải được danh sách phòng. Hãy kiểm tra API.</p>
          )}
          {roomsStatus === 'ready' && rooms.length === 0 && (
            <p className="col-span-full text-muted">Chưa có phòng nào được công bố.</p>
          )}
          {rooms.map((room, index) => {
            const banner = mediaUrl(room.banner_image)
            return (
              <Reveal key={room.id} delay={index * 70}>
                <Link to={`/rooms/${room.slug}`} className="group block">
                  <div className="relative aspect-[3/4] overflow-hidden" style={{ background: ROOM_WASH[index % ROOM_WASH.length] }}>
                    {banner ? (
                      <img
                        src={banner}
                        alt={room.name}
                        className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <span className="absolute top-4 left-4 font-serif text-5xl text-ink/15">{String(index + 1).padStart(2, '0')}</span>
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/45 to-transparent p-4">
                      <h3 className="font-serif text-2xl text-ivory">{room.name}</h3>
                    </div>
                  </div>
                </Link>
              </Reveal>
            )
          })}
        </div>
      </section>

      <section className="bg-cream">
        <div className="mx-auto max-w-[1440px] px-5 py-20 lg:px-10 lg:py-28">
          <Reveal>
            <div className="flex items-end justify-between gap-6">
              <div className="max-w-xl">
                <p className="text-[11px] tracking-[0.24em] text-muted uppercase">Sản phẩm chọn lọc</p>
                <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Sản phẩm nổi bật</h2>
              </div>
              <Link to="/shop?sort=featured" className="hidden text-[11px] tracking-[0.2em] text-wood uppercase sm:inline">
                Xem thêm
              </Link>
            </div>
          </Reveal>
          <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {productStatus === 'loading' &&
              Array.from({ length: 4 }).map((_, index) => <ProductCardSkeleton key={index} />)}
            {productStatus === 'error' && (
              <p className="text-muted sm:col-span-2 lg:col-span-4">Không tải được sản phẩm. Hãy kiểm tra API.</p>
            )}
            {productStatus === 'ready' && products.length === 0 && (
              <p className="text-muted sm:col-span-2 lg:col-span-4">Bộ sưu tập đang được chuẩn bị.</p>
            )}
            {products.map((product, index) => (
              <Reveal key={product.id} delay={(index % 4) * 70}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
          {productStatus === 'ready' && products.length > 0 && (
            <div className="mt-12 text-center">
              <Link
                to="/shop?sort=featured"
                className="inline-flex border border-ink px-7 py-3.5 text-[12px] tracking-[0.22em] uppercase transition hover:bg-ink hover:text-ivory"
              >
                Xem thêm sản phẩm nổi bật
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 py-20 lg:grid-cols-2 lg:px-10 lg:py-28">
        <Reveal>
          <div className="relative aspect-[5/4] overflow-hidden bg-[#E7DDD2]">
            <img
              src="/images/atelier.jpg"
              alt="Xưởng thiết kế Mộc An — mẫu gỗ sồi, vải linen và gốm thủ công"
              className="absolute inset-0 h-full w-full object-cover transition duration-700 hover:scale-[1.03]"
            />
            <div className="relative flex h-full flex-col justify-end bg-gradient-to-t from-ink/80 via-ink/30 to-transparent p-8 sm:p-12">
              <p className="font-serif text-5xl leading-none text-ivory sm:text-6xl">Xưởng Mộc An</p>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-ivory/90">
                Một buổi trao đổi ngắn để hiểu ánh sáng, vật liệu và cách bạn thực sự sống trong nhà.
              </p>
            </div>
          </div>
        </Reveal>
        <Reveal delay={120}>
          <div className="lg:pl-8">
            <p className="text-[11px] tracking-[0.24em] text-wood uppercase">Tư vấn không gian</p>
            <h2 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">
              Đặt lịch tư vấn thiết kế không gian.
            </h2>
            <p className="mt-5 max-w-md leading-relaxed text-muted">
              Chia sẻ phòng bạn muốn làm mới, ngân sách và ngày thuận tiện. Đội ngũ Mộc An sẽ phản hồi để sắp xếp buổi gặp.
            </p>
            <Link
              to="/consultation"
              className="mt-8 inline-flex border border-ink px-7 py-3.5 text-[12px] tracking-[0.22em] uppercase transition hover:bg-ink hover:text-ivory"
            >
              Đặt lịch tư vấn
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
