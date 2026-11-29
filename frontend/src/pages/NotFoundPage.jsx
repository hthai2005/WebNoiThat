import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <section className="px-5 py-28 text-center">
      <p className="text-[11px] tracking-[0.24em] text-muted uppercase">404</p>
      <h1 className="mt-4 font-serif text-5xl">Trang này không có trong lookbook.</h1>
      <Link to="/" className="mt-8 inline-block text-[12px] tracking-[0.2em] text-wood uppercase">Về trang chủ</Link>
    </section>
  )
}
