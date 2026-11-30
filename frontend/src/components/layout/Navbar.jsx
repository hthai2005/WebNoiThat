import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom'
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { useRooms } from '../../context/CatalogContext'

const linkClass = ({ isActive }) =>
  `text-[13px] tracking-[0.16em] uppercase transition ${isActive ? 'text-wood' : 'text-ink hover:text-wood'}`

export default function Navbar() {
  const { user, isStaff, canAccessPortal, logout } = useAuth()
  const { count } = useCart()
  const { rooms, roomsStatus } = useRooms()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') || '')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [roomsOpen, setRoomsOpen] = useState(false)
  const [mobileRoomsOpen, setMobileRoomsOpen] = useState(false)
  const portalPath = isStaff ? '/admin/orders' : '/admin'

  useEffect(() => {
    setQuery(params.get('q') || '')
  }, [params])

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [drawerOpen])

  useEffect(() => {
    function onKey(event) {
      if (event.key === 'Escape') setDrawerOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function submitSearch(event) {
    event.preventDefault()
    const q = query.trim()
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop')
    setDrawerOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ivory shadow-xs">
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center gap-6 px-5 lg:px-10">
        <button
          type="button"
          className="lg:hidden"
          aria-label="Mở menu"
          onClick={() => setDrawerOpen(true)}
        >
          <Menu strokeWidth={1.4} className="h-5 w-5" />
        </button>

        <Link to="/" className="leading-none" aria-label="Mộc An trang chủ">
          <span className="block font-serif text-[1.7rem] tracking-[0.2em]">MỘC AN</span>
          <span className="mt-1 block text-[10px] tracking-[0.34em] text-muted uppercase">Nội thất</span>
        </Link>

        <nav className="ml-6 hidden items-center gap-8 lg:flex">
          <NavLink to="/shop" className={linkClass}>
            Cửa hàng
          </NavLink>
          <div
            className="relative"
            onMouseEnter={() => setRoomsOpen(true)}
            onMouseLeave={() => setRoomsOpen(false)}
          >
            <button
              type="button"
              className="text-[13px] tracking-[0.16em] text-ink uppercase transition hover:text-wood"
              aria-expanded={roomsOpen}
              onClick={() => setRoomsOpen((open) => !open)}
            >
              Không gian
            </button>
            {roomsOpen && (
              <div className="absolute top-full left-0 z-50 w-64 pt-4">
                <div className="border border-line bg-ivory py-3 shadow-[0_18px_40px_rgba(30,29,27,0.06)]">
                  {roomsStatus === 'loading' && <p className="px-5 py-2 text-sm text-muted">Đang tải phòng…</p>}
                  {roomsStatus === 'error' && (
                    <p className="px-5 py-2 text-sm text-muted">Không tải được danh sách phòng.</p>
                  )}
                  {roomsStatus === 'ready' && rooms.length === 0 && (
                    <p className="px-5 py-2 text-sm text-muted">Chưa có phòng.</p>
                  )}
                  {rooms.map((room) => (
                    <Link
                      key={room.id}
                      to={`/rooms/${room.slug}`}
                      className="block px-5 py-2.5 font-serif text-lg text-ink transition hover:bg-cream hover:text-wood"
                      onClick={() => setRoomsOpen(false)}
                    >
                      {room.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
          <NavLink to="/inspiration" className={linkClass}>
            Cảm hứng
          </NavLink>
          <NavLink to="/consultation" className={linkClass}>
            Tư vấn
          </NavLink>
          {canAccessPortal && (
            <NavLink to={portalPath} className={linkClass}>
              Quản trị
            </NavLink>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-5">
          <form onSubmit={submitSearch} className="hidden md:block">
            <label className="relative block">
              <span className="sr-only">Tìm kiếm</span>
              <Search strokeWidth={1.5} className="pointer-events-none absolute top-1/2 left-0 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Tìm kiếm"
                className="w-36 border-b border-line bg-transparent py-1.5 pr-2 pl-6 text-sm outline-none transition placeholder:text-muted/80 focus:w-52 focus:border-ink"
              />
            </label>
          </form>

          <Link
            to={user ? '/account' : '/login'}
            aria-label={user ? 'Tài khoản' : 'Đăng nhập'}
            className="transition hover:text-wood"
          >
            <User strokeWidth={1.5} className="h-[18px] w-[18px]" />
          </Link>
          <Link to="/cart" aria-label={`Giỏ hàng, ${count} sản phẩm`} className="relative transition hover:text-wood">
            <ShoppingBag strokeWidth={1.5} className="h-[18px] w-[18px]" />
            {count > 0 && (
              <span className="absolute -top-2 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-wood px-1 text-[10px] leading-none text-ivory">
                {count > 99 ? '99+' : count}
              </span>
            )}
          </Link>
        </div>
      </div>

      <div
        className={`fixed inset-0 z-50 lg:hidden ${drawerOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}
        aria-hidden={!drawerOpen}
      >
        <button
          type="button"
          className={`absolute inset-0 bg-ink/30 transition-opacity duration-300 ${drawerOpen ? 'opacity-100' : 'opacity-0'}`}
          aria-label="Đóng menu"
          onClick={() => setDrawerOpen(false)}
        />
        <aside
          className={`absolute top-0 left-0 flex h-full w-[min(88vw,380px)] flex-col bg-ivory transition-transform duration-300 ease-out ${drawerOpen ? 'translate-x-0' : '-translate-x-full'}`}
        >
          <div className="flex items-center justify-between border-b border-line px-5 py-5">
            <p className="font-serif text-2xl tracking-[0.16em]">MỘC AN</p>
            <button type="button" aria-label="Đóng" onClick={() => setDrawerOpen(false)}>
              <X strokeWidth={1.4} className="h-5 w-5" />
            </button>
          </div>
          <form onSubmit={submitSearch} className="border-b border-line px-5 py-4">
            <label className="relative block">
              <span className="sr-only">Tìm kiếm</span>
              <Search strokeWidth={1.5} className="pointer-events-none absolute top-1/2 left-0 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Tìm kiếm sản phẩm"
                className="w-full border-b border-line bg-transparent py-2 pr-2 pl-6 text-sm outline-none"
              />
            </label>
          </form>
          <nav className="flex-1 overflow-y-auto px-5 py-4">
            <NavLink to="/shop" className="block py-3 font-serif text-3xl" onClick={() => setDrawerOpen(false)}>
              Cửa hàng
            </NavLink>
            <button
              type="button"
              className="flex w-full items-center justify-between py-3 text-left font-serif text-3xl"
              onClick={() => setMobileRoomsOpen((open) => !open)}
            >
              Không gian
              <span className="text-sm tracking-[0.18em] text-muted uppercase">{mobileRoomsOpen ? 'Ẩn' : 'Mở'}</span>
            </button>
            {mobileRoomsOpen && (
              <div className="mb-2 border-l border-line pl-4">
                {rooms.map((room) => (
                  <Link
                    key={room.id}
                    to={`/rooms/${room.slug}`}
                    className="block py-2 text-muted"
                    onClick={() => setDrawerOpen(false)}
                  >
                    {room.name}
                  </Link>
                ))}
                {roomsStatus === 'loading' && <p className="py-2 text-sm text-muted">Đang tải phòng…</p>}
                {roomsStatus === 'error' && <p className="py-2 text-sm text-muted">Không tải được danh sách phòng.</p>}
                {roomsStatus === 'ready' && rooms.length === 0 && <p className="py-2 text-sm text-muted">Chưa có phòng.</p>}
              </div>
            )}
            <NavLink to="/inspiration" className="block py-3 font-serif text-3xl" onClick={() => setDrawerOpen(false)}>
              Cảm hứng
            </NavLink>
            <NavLink to="/consultation" className="block py-3 font-serif text-3xl" onClick={() => setDrawerOpen(false)}>
              Tư vấn
            </NavLink>
            {canAccessPortal && (
              <NavLink to={portalPath} className="block py-3 font-serif text-3xl" onClick={() => setDrawerOpen(false)}>
                Quản trị
              </NavLink>
            )}
          </nav>
          <div className="border-t border-line px-5 py-5 text-sm">
            {user ? (
              <div className="flex items-center justify-between gap-3">
                <Link to="/account" onClick={() => setDrawerOpen(false)} className="text-ink">
                  {user.full_name}
                </Link>
                <button type="button" className="tracking-[0.16em] text-muted uppercase" onClick={() => { logout(); setDrawerOpen(false) }}>
                  Đăng xuất
                </button>
              </div>
            ) : (
              <Link to="/login" className="tracking-[0.16em] uppercase" onClick={() => setDrawerOpen(false)}>
                Đăng nhập
              </Link>
            )}
          </div>
        </aside>
      </div>
    </header>
  )
}
