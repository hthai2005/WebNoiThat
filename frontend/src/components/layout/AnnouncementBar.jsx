import { Link } from 'react-router-dom'

export default function AnnouncementBar() {
  return (
    <div className="bg-ink text-ivory">
      <p className="mx-auto max-w-[1440px] px-4 py-2.5 text-center text-[11px] font-medium tracking-[0.22em] uppercase">
        Miễn phí tư vấn không gian
        <span className="mx-3 text-ivory/40">·</span>
        <Link to="/consultation" className="underline decoration-ivory/30 underline-offset-4 transition hover:decoration-ivory">
          Đặt lịch
        </Link>
      </p>
    </div>
  )
}
