import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react'
import api from '../services/api'
import { formatPrice, apiError } from '../utils/format'
import { useCart } from '../context/CartContext'
import ProductCard from '../components/product/ProductCard'
import ProductVisual from '../components/ui/ProductVisual'
import { Bone } from '../components/ui/Skeleton'

export default function ProductPage() {
  const { slug } = useParams()
  const { addItem } = useCart()
  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [status, setStatus] = useState('loading')
  const [message, setMessage] = useState('')
  const [active, setActive] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  useEffect(() => {
    let activeRequest = true
    setStatus('loading')
    setRelated([])
    setQuantity(1)
    setLightboxOpen(false)

    api
      .get(`/api/v1/products/by-slug/${slug}`)
      .then((res) => {
        if (!activeRequest) return
        const prod = res.data
        setProduct(prod)
        setActive(0)
        setStatus('ready')

        if (prod.room_id) {
          api
            .get('/api/v1/products/', { params: { room_id: prod.room_id, page_size: 5 } })
            .then((relRes) => {
              if (!activeRequest) return
              const items = (relRes.data?.items || []).filter((p) => p.id !== prod.id).slice(0, 4)
              setRelated(items)
            })
            .catch(() => {})
        }
      })
      .catch((err) => {
        if (!activeRequest) return
        setMessage(apiError(err, 'Không tìm thấy sản phẩm.'))
        setStatus('error')
      })

    return () => {
      activeRequest = false
    }
  }, [slug])

  useEffect(() => {
    if (!lightboxOpen) return
    function onKey(e) {
      if (e.key === 'Escape') setLightboxOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightboxOpen])

  if (status === 'loading') {
    return (
      <section className="mx-auto grid max-w-[1440px] gap-10 px-5 py-14 lg:grid-cols-2 lg:px-10">
        <Bone className="aspect-[4/5]" />
        <div>
          <Bone className="h-10 w-2/3" />
          <Bone className="mt-4 h-5 w-1/2" />
          <Bone className="mt-8 h-24 w-full" />
        </div>
      </section>
    )
  }

  if (status === 'error' || !product) {
    return (
      <section className="px-5 py-24 text-center">
        <h1 className="font-serif text-5xl">Sản phẩm không có sẵn</h1>
        <p className="mt-4 text-muted">{message}</p>
        <Link to="/shop" className="mt-6 inline-block text-[12px] tracking-[0.2em] text-wood uppercase">
          Về shop
        </Link>
      </section>
    )
  }

  const images = [...(product.images || [])].sort((a, b) => a.sort_order - b.sort_order)
  const current = images[active] || null
  const outOfStock = product.stock_quantity <= 0

  function prevImage() {
    if (images.length <= 1) return
    setActive((i) => (i - 1 + images.length) % images.length)
  }

  function nextImage() {
    if (images.length <= 1) return
    setActive((i) => (i + 1) % images.length)
  }

  function handleAdd() {
    if (outOfStock) return
    const ok = addItem({ ...product, primary_image: current || images[0] || null }, quantity)
    if (!ok) return
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1600)
  }

  return (
    <div>
      <section className="mx-auto grid max-w-[1440px] gap-10 px-5 py-12 lg:grid-cols-12 lg:px-10 lg:py-16">
        {/* Left: High-Res Gallery */}
        <div className="lg:col-span-7">
          <div className="group relative aspect-[4/5] overflow-hidden bg-cream sm:aspect-[5/4]">
            <button
              type="button"
              onClick={() => current && setLightboxOpen(true)}
              className="block h-full w-full cursor-zoom-in text-left"
              aria-label="Phóng to ảnh sản phẩm"
            >
              <ProductVisual
                image={current}
                alt={current?.alt_text || product.name}
                className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.02]"
              />
            </button>

            {current && (
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Phóng to"
                className="absolute right-4 bottom-4 flex h-10 w-10 items-center justify-center bg-ivory/90 text-ink transition hover:bg-ink hover:text-ivory"
              >
                <Maximize2 strokeWidth={1.5} className="h-4 w-4" />
              </button>
            )}

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prevImage}
                  aria-label="Ảnh trước"
                  className="absolute top-1/2 left-4 flex h-10 w-10 -translate-y-1/2 items-center justify-center bg-ivory/85 text-ink transition hover:bg-ivory"
                >
                  <ChevronLeft strokeWidth={1.5} className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={nextImage}
                  aria-label="Ảnh tiếp theo"
                  className="absolute top-1/2 right-4 flex h-10 w-10 -translate-y-1/2 items-center justify-center bg-ivory/85 text-ink transition hover:bg-ivory"
                >
                  <ChevronRight strokeWidth={1.5} className="h-5 w-5" />
                </button>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="mt-4 flex flex-wrap gap-3">
              {images.map((image, index) => (
                <button
                  key={image.id}
                  type="button"
                  onClick={() => setActive(index)}
                  className={`h-20 w-16 overflow-hidden border transition ${
                    index === active ? 'border-ink' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <ProductVisual image={image} thumb alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Info */}
        <div className="lg:col-span-5 lg:pt-4">
          <p className="text-[11px] tracking-[0.22em] text-muted uppercase">{product.sku || 'HTTT05'}</p>
          <h1 className="mt-3 font-serif text-5xl leading-tight">{product.name}</h1>
          <div className="mt-5 flex items-center justify-between gap-4">
            <p className="text-xl">{formatPrice(product.price)}</p>
            <span
              className={`text-[11px] tracking-[0.18em] uppercase ${
                outOfStock ? 'text-wood' : 'text-muted'
              }`}
            >
              {outOfStock ? 'Hết hàng' : `Còn ${product.stock_quantity} sản phẩm`}
            </span>
          </div>

          <dl className="mt-8 space-y-4 border-t border-line pt-6 text-sm">
            <div>
              <dt className="text-[11px] tracking-[0.18em] text-muted uppercase">Chất liệu</dt>
              <dd className="mt-1">{product.material || 'Đang cập nhật'}</dd>
            </div>
            {product.dimensions && (
              <div>
                <dt className="text-[11px] tracking-[0.18em] text-muted uppercase">Kích thước</dt>
                <dd className="mt-1">{product.dimensions}</dd>
              </div>
            )}
          </dl>

          {product.description && (
            <p className="mt-6 leading-relaxed text-muted">{product.description}</p>
          )}

          {/* Quantity & Add to Cart */}
          <div className="mt-10 flex items-stretch gap-4">
            <div className="flex items-center border border-line">
              <button
                type="button"
                disabled={outOfStock || quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="h-12 w-11 text-lg disabled:opacity-30"
                aria-label="Giảm số lượng"
              >
                −
              </button>
              <span className="min-w-10 text-center text-sm">{outOfStock ? 0 : quantity}</span>
              <button
                type="button"
                disabled={outOfStock || quantity >= product.stock_quantity}
                onClick={() => setQuantity((q) => Math.min(product.stock_quantity, q + 1))}
                className="h-12 w-11 text-lg disabled:opacity-30"
                aria-label="Tăng số lượng"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={handleAdd}
              className="flex-1 bg-ink py-4 text-[12px] tracking-[0.22em] text-ivory uppercase transition hover:bg-wood disabled:cursor-not-allowed disabled:bg-muted/50"
            >
              {outOfStock ? 'Hết hàng' : added ? 'Đã thêm vào giỏ' : 'Thêm vào giỏ hàng'}
            </button>
          </div>
        </div>
      </section>

      {/* Related products in same room */}
      {related.length > 0 && (
        <section className="border-t border-line bg-cream">
          <div className="mx-auto max-w-[1440px] px-5 py-16 lg:px-10 lg:py-24">
            <p className="text-[11px] tracking-[0.24em] text-muted uppercase">Complete the Room</p>
            <h2 className="mt-3 font-serif text-4xl">Gợi ý cùng không gian</h2>
            <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && current && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/90 p-4 sm:p-10"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Đóng phóng to"
            className="absolute top-6 right-6 text-ivory/80 transition hover:text-ivory"
          >
            <X strokeWidth={1.5} className="h-7 w-7" />
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={prevImage}
                aria-label="Ảnh trước"
                className="absolute left-4 text-ivory/80 transition hover:text-ivory sm:left-8"
              >
                <ChevronLeft strokeWidth={1.5} className="h-9 w-9" />
              </button>
              <button
                type="button"
                onClick={nextImage}
                aria-label="Ảnh tiếp theo"
                className="absolute right-4 text-ivory/80 transition hover:text-ivory sm:right-8"
              >
                <ChevronRight strokeWidth={1.5} className="h-9 w-9" />
              </button>
            </>
          )}

          <div className="max-h-[85vh] max-w-5xl overflow-hidden">
            <ProductVisual
              image={current}
              alt={current?.alt_text || product.name}
              className="max-h-[85vh] w-auto object-contain"
            />
          </div>
        </div>
      )}
    </div>
  )
}
