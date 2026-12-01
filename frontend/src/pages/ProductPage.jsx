import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react'
import api from '../services/api'
import { formatPrice, apiError } from '../utils/format'
import { useCart } from '../context/CartContext'
import ProductCard from '../components/product/ProductCard'
import ProductVisual from '../components/ui/ProductVisual'
import { Bone } from '../components/ui/Skeleton'

const COLOR_OPTIONS = [
  { id: 'linen-cream', label: 'Kem Linen', hex: '#E8DFD3' },
  { id: 'natural-oak', label: 'Gỗ Sồi Tự Nhiên', hex: '#C8A97E' },
  { id: 'walnut-brown', label: 'Óc Chó Nâu Trầm', hex: '#5C4033' },
  { id: 'stone-grey', label: 'Xám Đá', hex: '#7A7872' },
  { id: 'charcoal', label: 'Đen Than', hex: '#2B2927' },
]

function getCapacityOptions(product) {
  if (!product) return []
  const text = `${product.slug || ''} ${product.name || ''} ${product.category?.slug || ''}`.toLowerCase()

  if (text.includes('ban-an') || text.includes('bàn ăn')) {
    return [
      { id: '2-4', label: '2–4 người', hint: 'Ø100 cm · Gia đình nhỏ' },
      { id: '4-6', label: '4–6 người', hint: 'Ø120 cm · Tiêu chuẩn' },
      { id: '6-8', label: '6–8 người', hint: 'Ø150 cm · Tiếp khách' },
    ]
  }

  if (text.includes('sofa')) {
    return [
      { id: '2', label: '2 người', hint: 'Băng 2 chỗ · Gọn nhẹ' },
      { id: '3', label: '3 người', hint: 'Băng 3 chỗ · Tiêu chuẩn' },
      { id: '4-5', label: '4–5 người', hint: 'Băng rộng / Chữ L' },
    ]
  }

  if (text.includes('giuong') || text.includes('giường')) {
    return [
      { id: '1', label: '1 người', hint: 'Single · 120 × 200 cm' },
      { id: '2-queen', label: '2 người (Queen)', hint: '160 × 200 cm' },
      { id: '2-king', label: '2+ người (King)', hint: '180 × 200 cm' },
    ]
  }

  return []
}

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
  const [selectedColor, setSelectedColor] = useState(COLOR_OPTIONS[0])
  const [selectedSize, setSelectedSize] = useState(null)
  const [zoom, setZoom] = useState({ active: false, x: 50, y: 50 })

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
        const capOpts = getCapacityOptions(prod)
        setSelectedSize(capOpts[1] || capOpts[0] || null)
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
  const capacityOptions = getCapacityOptions(product)
  const activeSize = selectedSize || capacityOptions[0] || null

  function prevImage() {
    if (images.length <= 1) return
    setActive((i) => (i - 1 + images.length) % images.length)
  }

  function nextImage() {
    if (images.length <= 1) return
    setActive((i) => (i + 1) % images.length)
  }

  function handleZoomMove(e) {
    if (!current) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100))
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100))
    setZoom({ active: true, x, y })
  }

  function handleZoomLeave() {
    setZoom((prev) => ({ ...prev, active: false }))
  }

  function handleAdd() {
    if (outOfStock) return
    const ok = addItem(
      { ...product, primary_image: current || images[0] || null },
      quantity,
      { color: selectedColor.label, size: activeSize ? activeSize.label : '' },
    )
    if (!ok) return
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1600)
  }

  return (
    <div>
      <section className="mx-auto grid max-w-[1440px] gap-10 px-5 py-12 lg:grid-cols-12 lg:px-10 lg:py-16">
        {/* Left: High-Res Gallery */}
        <div className="lg:col-span-7">
          <div
            className="group relative aspect-[4/5] overflow-hidden bg-cream sm:aspect-[5/4]"
            onMouseEnter={() => current && setZoom((prev) => ({ ...prev, active: true }))}
            onMouseMove={handleZoomMove}
            onMouseLeave={handleZoomLeave}
          >
            <button
              type="button"
              onClick={() => current && setLightboxOpen(true)}
              className="block h-full w-full cursor-zoom-in text-left"
              aria-label="Phóng to ảnh sản phẩm"
            >
              <div
                className="h-full w-full transition-transform duration-200 ease-out will-change-transform"
                style={{
                  transformOrigin: `${zoom.x}% ${zoom.y}%`,
                  transform: zoom.active && current ? 'scale(2.1)' : 'scale(1)',
                }}
              >
                <ProductVisual
                  image={current}
                  alt={current?.alt_text || product.name}
                  className="h-full w-full object-cover"
                />
              </div>
            </button>

            {current && (
              <span className="pointer-events-none absolute bottom-4 left-4 bg-ivory/90 px-3 py-1.5 text-[10px] tracking-[0.18em] text-ink uppercase transition-opacity duration-200">
                {zoom.active ? 'Đang phóng to chi tiết' : 'Di chuột để soi chi tiết'}
              </span>
            )}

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
          <p className="text-[11px] tracking-[0.22em] text-muted uppercase">{product.sku || 'MỘC AN'}</p>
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

          {/* Color Selection */}
          <div className="mt-8 border-t border-line pt-6">
            <div className="flex items-center justify-between text-xs">
              <span className="tracking-[0.18em] text-muted uppercase">Màu sắc</span>
              <span className="font-medium text-ink">{selectedColor.label}</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-3">
              {COLOR_OPTIONS.map((color) => {
                const isSelected = selectedColor.id === color.id
                return (
                  <button
                    key={color.id}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    title={color.label}
                    aria-label={`Chọn màu ${color.label}`}
                    aria-pressed={isSelected}
                    className={`flex items-center gap-2 border px-3 py-1.5 text-xs transition ${
                      isSelected
                        ? 'border-ink bg-cream text-ink'
                        : 'border-line text-muted hover:border-ink/50 hover:text-ink'
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-ink/20"
                      style={{ backgroundColor: color.hex }}
                    />
                    <span>{color.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Size by Capacity (chỉ hiển thị cho sản phẩm tính theo đầu người) */}
          {capacityOptions.length > 0 && (
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs">
                <span className="tracking-[0.18em] text-muted uppercase">Kích cỡ (theo đầu người)</span>
                <span className="font-medium text-ink">{activeSize?.label}</span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2.5">
                {capacityOptions.map((size) => {
                  const isSelected = activeSize?.id === size.id
                  return (
                    <button
                      key={size.id}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      aria-pressed={isSelected}
                      className={`border px-3 py-2.5 text-left transition ${
                        isSelected
                          ? 'border-ink bg-ink text-ivory'
                          : 'border-line text-ink hover:border-ink/60'
                      }`}
                    >
                      <span className="block text-sm font-medium">{size.label}</span>
                      <span
                        className={`mt-0.5 block text-[11px] ${
                          isSelected ? 'text-ivory/75' : 'text-muted'
                        }`}
                      >
                        {size.hint}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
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
            <p className="text-[11px] tracking-[0.24em] text-muted uppercase">Gợi ý phối hợp</p>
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
