import { Link } from 'react-router-dom'
import { useRooms } from '../../context/CatalogContext'

export default function Footer() {
  const { rooms } = useRooms()

  return (
    <footer className="mt-20 border-t border-line bg-cream">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-16 md:grid-cols-3 lg:px-10">
        <div>
          <p className="text-[11px] tracking-[0.22em] text-muted uppercase">Chăm sóc khách hàng</p>
          <ul className="mt-5 space-y-3 text-sm">
            <li><Link to="/consultation" className="transition hover:text-wood">Đặt lịch tư vấn</Link></li>
            <li><Link to="/account" className="transition hover:text-wood">Tài khoản</Link></li>
            <li><Link to="/cart" className="transition hover:text-wood">Giỏ hàng</Link></li>
            <li><a href="mailto:hello@mocan.vn" className="transition hover:text-wood">hello@mocan.vn</a></li>
          </ul>
        </div>
        <div>
          <p className="text-[11px] tracking-[0.22em] text-muted uppercase">Không gian</p>
          <ul className="mt-5 space-y-3 text-sm">
            {rooms.map((room) => (
              <li key={room.id}>
                <Link to={`/rooms/${room.slug}`} className="transition hover:text-wood">{room.name}</Link>
              </li>
            ))}
            {rooms.length === 0 && <li className="text-muted">Các không gian sẽ sớm hiện ở đây.</li>}
          </ul>
        </div>
        <div>
          <p className="text-[11px] tracking-[0.22em] text-muted uppercase">Về Mộc An</p>
          <p className="mt-5 max-w-sm font-serif text-2xl leading-snug">
            Vật liệu thật, khoảng thở rộng, và những món đồ ở lại lâu với ngôi nhà.
          </p>
          <Link to="/inspiration" className="mt-5 inline-block text-[11px] tracking-[0.2em] text-wood uppercase">
            Đọc cảm hứng
          </Link>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-5 py-5 text-xs tracking-[0.14em] text-muted uppercase sm:flex-row sm:justify-between lg:px-10">
          <span>© {new Date().getFullYear()} MỘC AN</span>
          <span>Thiết kế tối giản Bắc Âu</span>
        </div>
      </div>
    </footer>
  )
}
