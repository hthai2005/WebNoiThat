import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Bone } from '../components/ui/Skeleton'

export default function AdminPage() {
  const { user, loading, isAdmin } = useAuth()
  const [stats, setStats] = useState(null)
  const [status, setStatus] = useState('idle')

  useEffect(() => {
    if (!isAdmin) return
    let active = true
    setStatus('loading')
    Promise.all([
      api.get('/api/v1/products/', { params: { page_size: 1 } }),
      api.get('/api/v1/rooms/'),
      api.get('/api/v1/categories/'),
    ])
      .then(([products, rooms, categories]) => {
        if (!active) return
        setStats({
          products: products.data.total,
          rooms: rooms.data.length,
          categories: categories.data.length,
        })
        setStatus('ready')
      })
      .catch(() => {
        if (active) setStatus('error')
      })
    return () => {
      active = false
    }
  }, [isAdmin])

  if (loading) return <section className="px-5 py-24 text-center text-muted">Đang kiểm tra quyền…</section>

  if (!user) {
    return (
      <section className="px-5 py-24 text-center">
        <h1 className="font-serif text-5xl">Khu vực quản trị</h1>
        <Link to="/login?next=/admin" className="mt-6 inline-block text-[12px] tracking-[0.2em] text-wood uppercase">Đăng nhập admin</Link>
      </section>
    )
  }

  if (!isAdmin) {
    return (
      <section className="px-5 py-24 text-center">
        <h1 className="font-serif text-5xl">Dành cho quản trị</h1>
        <p className="mt-4 text-muted">Tài khoản hiện tại không có quyền admin.</p>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-[1100px] px-5 py-16 lg:py-24">
      <p className="text-[11px] tracking-[0.24em] text-wood uppercase">Admin</p>
      <h1 className="mt-3 font-serif text-5xl">Xưởng nội thất</h1>
      <p className="mt-4 max-w-lg text-muted">Bảng điều khiển đầy đủ sẽ đến ở giai đoạn sau. Dưới đây là số liệu đang có trên API.</p>
      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        {status === 'loading' && Array.from({ length: 3 }).map((_, index) => <Bone key={index} className="h-32" />)}
        {status === 'error' && <p className="text-muted">Không đọc được số liệu.</p>}
        {status === 'ready' && (
          <>
            <Stat label="Sản phẩm" value={stats.products} />
            <Stat label="Phòng" value={stats.rooms} />
            <Stat label="Danh mục" value={stats.categories} />
          </>
        )}
      </div>
      <a href="http://localhost:8000/docs" className="mt-10 inline-block text-[12px] tracking-[0.18em] text-wood uppercase">
        Mở tài liệu API
      </a>
    </section>
  )
}

function Stat({ label, value }) {
  return (
    <div className="border border-line bg-cream px-6 py-8">
      <p className="text-[11px] tracking-[0.2em] text-muted uppercase">{label}</p>
      <p className="mt-3 font-serif text-5xl">{value}</p>
    </div>
  )
}
