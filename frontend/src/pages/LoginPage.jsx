import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { apiError } from '../utils/format'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { user, loading, login } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!loading && user) navigate(params.get('next') || '/account', { replace: true })
  }, [loading, user, navigate, params])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const me = await login(email.trim(), password)
      navigate(me.role === 'admin' ? '/admin' : params.get('next') || '/account', { replace: true })
    } catch (err) {
      setError(apiError(err, 'Email hoặc mật khẩu chưa đúng.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="mx-auto grid min-h-[70vh] max-w-[1440px] lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-cream px-12 py-16 lg:flex">
        <p className="text-[11px] tracking-[0.24em] uppercase text-muted">Tài khoản</p>
        <h1 className="max-w-sm font-serif text-6xl leading-[0.95]">
          Chào mừng trở lại atelier.
        </h1>
        <p className="max-w-xs text-sm text-muted">Đơn hàng, lịch tư vấn và những món đồ bạn đang cân nhắc.</p>
      </div>
      <div className="px-5 py-16 sm:px-12 lg:py-24">
        <h1 className="font-serif text-5xl lg:hidden">Đăng nhập</h1>
        <p className="mt-3 hidden text-muted lg:block">Đăng nhập để tiếp tục.</p>
        <form onSubmit={handleSubmit} className="mt-10 max-w-md space-y-7">
          {error && <p className="border border-wood/30 bg-cream px-4 py-3 text-sm text-wood">{error}</p>}
          <label className="block">
            <span className="text-[11px] tracking-[0.18em] text-muted uppercase">Email</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 w-full border-b border-line bg-transparent py-3 outline-none focus:border-ink"
            />
          </label>
          <label className="block">
            <span className="text-[11px] tracking-[0.18em] text-muted uppercase">Mật khẩu</span>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 w-full border-b border-line bg-transparent py-3 outline-none focus:border-ink"
            />
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-ink py-3.5 text-[12px] tracking-[0.2em] text-ivory uppercase transition hover:bg-wood disabled:opacity-60"
          >
            {submitting ? 'Đang đăng nhập…' : 'Đăng nhập'}
          </button>
          <p className="text-sm text-muted">
            Chưa có tài khoản?{' '}
            <Link to="/register" className="text-ink underline underline-offset-4">Đăng ký</Link>
          </p>
        </form>
      </div>
    </section>
  )
}
