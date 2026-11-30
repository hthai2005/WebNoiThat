import { useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  BarChart3,
  FolderKanban,
  Menu,
  MessageSquare,
  Package,
  ShoppingCart,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import EditProfileModal from '../ui/EditProfileModal'

const NAV_ITEMS = [
  { to: '/admin', label: 'Tổng quan & Báo cáo', Icon: BarChart3, end: true, adminOnly: true },
  { to: '/admin/products', label: 'Sản phẩm & Hình ảnh', Icon: Package, adminOnly: true },
  { to: '/admin/rooms', label: 'Bộ sưu tập Phòng', Icon: FolderKanban, adminOnly: true },
  { to: '/admin/orders', label: 'Đơn hàng', Icon: ShoppingCart, adminOnly: false },
  { to: '/admin/consultations', label: 'Tư vấn khách hàng', Icon: MessageSquare, adminOnly: false },
  { to: '/admin/users', label: 'Tài khoản & Phân quyền', Icon: Users, adminOnly: true },
]

export default function AdminLayout() {
  const { user, loading, isAdmin, isStaff, canAccessPortal, logout } = useAuth()
  const { pathname } = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [editProfileOpen, setEditProfileOpen] = useState(false)

  if (loading) {
    return <section className="px-5 py-24 text-center text-muted">Đang kiểm tra quyền quản trị…</section>
  }

  if (!user) {
    return (
      <section className="mx-auto max-w-lg px-5 py-24 text-center">
        <p className="text-[11px] tracking-[0.24em] text-wood uppercase">Cổng quản trị</p>
        <h1 className="mt-3 font-serif text-5xl">Khu vực quản trị</h1>
        <p className="mt-4 text-muted">Vui lòng đăng nhập bằng tài khoản quản trị để tiếp tục.</p>
        <Link
          to="/login?next=/admin"
          className="mt-8 inline-flex bg-ink px-8 py-3.5 text-[12px] tracking-[0.2em] text-ivory uppercase transition hover:bg-wood"
        >
          Đăng nhập quản trị
        </Link>
      </section>
    )
  }

  if (!canAccessPortal) {
    return (
      <section className="mx-auto max-w-lg px-5 py-24 text-center">
        <p className="text-[11px] tracking-[0.24em] text-wood uppercase">Không có quyền truy cập</p>
        <h1 className="mt-3 font-serif text-5xl">Dành cho quản trị</h1>
        <p className="mt-4 text-muted">Tài khoản hiện tại ({user.email}) không có quyền quản trị hoặc nhân viên.</p>
        <Link
          to="/"
          className="mt-8 inline-flex border border-ink px-7 py-3 text-[12px] tracking-[0.2em] uppercase transition hover:bg-ink hover:text-ivory"
        >
          Về trang chủ
        </Link>
      </section>
    )
  }

  // Staff can only access /admin/orders and /admin/consultations
  const staffAllowed = pathname.startsWith('/admin/orders') || pathname.startsWith('/admin/consultations')
  if (isStaff && !staffAllowed) {
    return <Navigate to="/admin/orders" replace />
  }

  const visibleNavItems = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin)

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-6">
      <div>
        <div className="border-b border-line pb-5">
          <Link to="/" className="block leading-none">
            <span className="font-serif text-2xl tracking-[0.2em]">MỘC AN</span>
            <span className="mt-1 block text-[10px] tracking-[0.28em] text-wood uppercase">
              {isStaff ? 'Nhân viên cửa hàng' : 'Quản trị cửa hàng'}
            </span>
          </Link>
        </div>

        <nav className="mt-6 space-y-1.5">
          {visibleNavItems.map(({ to, label, Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 text-sm transition ${
                  isActive
                    ? 'bg-ink text-ivory'
                    : 'text-ink hover:bg-sand/60 hover:text-wood'
                }`
              }
            >
              <Icon strokeWidth={1.5} className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="space-y-4 border-t border-line pt-5 text-sm">
        <div>
          <p className="font-medium">{user.full_name}</p>
          <p className="text-xs text-muted">{user.email}</p>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false)
              setEditProfileOpen(true)
            }}
            className="mt-2 text-[11px] tracking-[0.16em] text-wood uppercase hover:text-ink"
          >
            Sửa thông tin cá nhân
          </button>
        </div>
        <Link
          to="/"
          className="flex items-center gap-2 text-[11px] tracking-[0.18em] text-wood uppercase hover:text-ink"
        >
          <ArrowLeft strokeWidth={1.5} className="h-3.5 w-3.5" />
          Về cửa hàng
        </Link>
        <button
          type="button"
          onClick={logout}
          className="block text-[11px] tracking-[0.18em] text-muted uppercase hover:text-ink"
        >
          Đăng xuất
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-ivory text-ink lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-line bg-cream lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Header */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-line bg-cream px-5 py-4 lg:hidden">
        <span className="font-serif text-xl tracking-[0.18em]">MỘC AN · Quản trị</span>
        <button type="button" onClick={() => setMobileOpen(true)} aria-label="Mở menu quản trị">
          <Menu strokeWidth={1.5} className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-ink/40"
            aria-label="Đóng menu"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative h-full w-72 bg-cream">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Đóng"
              className="absolute top-5 right-5 text-muted hover:text-ink"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
        <Outlet />
      </main>

      {editProfileOpen && <EditProfileModal onClose={() => setEditProfileOpen(false)} />}
    </div>
  )
}

