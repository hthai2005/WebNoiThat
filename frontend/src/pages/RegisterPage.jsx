import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiError } from '../utils/format'
import { useAuth } from '../context/AuthContext'

const initial = {
  full_name: '',
  email: '',
  phone: '',
  password: '',
  confirm: '',
}

export default function RegisterPage() {
  const { user, loading, register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(initial)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!loading && user) navigate('/account', { replace: true })
  }, [loading, user, navigate])

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (form.full_name.trim().length < 2) {
      setError('Họ tên cần ít nhất 2 ký tự.')
      return
    }
    if (form.password.length < 8) {
      setError('Mật khẩu cần ít nhất 8 ký tự.')
      return
    }
    if (form.password !== form.confirm) {
      setError('Mật khẩu nhập lại chưa khớp.')
      return
    }
    setSubmitting(true)
    try {
      await register({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        password: form.password,
      })
      navigate('/account', { replace: true })
    } catch (err) {
      setError(apiError(err, 'Không tạo được tài khoản.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="mx-auto grid min-h-[70vh] max-w-[1440px] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-cream lg:block">
        <img
          src="/images/register-bg.jpg"
          alt="Không gian sống Mộc An"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="relative flex h-full flex-col justify-between bg-gradient-to-t from-ink/80 via-ink/35 to-ink/35 px-12 py-16 text-ivory">
          <p className="text-[11px] tracking-[0.24em] text-ivory/85 uppercase">Thành viên mới</p>
          <h1 className="max-w-sm font-serif text-6xl leading-[0.95]">
            Một tài khoản cho ngôi nhà của bạn.
          </h1>
          <p className="max-w-xs text-sm text-ivory/90">Đăng ký với vai trò khách hàng. Quản trị được cấp riêng.</p>
        </div>
      </div>
      <div className="px-5 py-16 sm:px-12 lg:py-20">
        <h1 className="font-serif text-5xl lg:hidden">Đăng ký</h1>
        <form onSubmit={handleSubmit} className="mt-10 max-w-md space-y-7">
          {error && <p className="border border-wood/30 bg-cream px-4 py-3 text-sm text-wood">{error}</p>}
          <Field label="Họ tên" value={form.full_name} onChange={(value) => update('full_name', value)} required autoComplete="name" />
          <Field label="Email" type="email" value={form.email} onChange={(value) => update('email', value)} required autoComplete="email" />
          <Field label="Số điện thoại" value={form.phone} onChange={(value) => update('phone', value)} autoComplete="tel" />
          <Field label="Mật khẩu" type="password" value={form.password} onChange={(value) => update('password', value)} required autoComplete="new-password" />
          <Field label="Nhập lại mật khẩu" type="password" value={form.confirm} onChange={(value) => update('confirm', value)} required autoComplete="new-password" />
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-ink py-3.5 text-[12px] tracking-[0.2em] text-ivory uppercase transition hover:bg-wood disabled:opacity-60"
          >
            {submitting ? 'Đang tạo tài khoản…' : 'Tạo tài khoản'}
          </button>
          <p className="text-sm text-muted">
            Đã có tài khoản?{' '}
            <Link to="/login" className="text-ink underline underline-offset-4">Đăng nhập</Link>
          </p>
        </form>
      </div>
    </section>
  )
}

function Field({ label, value, onChange, type = 'text', required = false, autoComplete }) {
  return (
    <label className="block">
      <span className="text-[11px] tracking-[0.18em] text-muted uppercase">{label}</span>
      <input
        type={type}
        required={required}
        autoComplete={autoComplete}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full border-b border-line bg-transparent py-3 outline-none focus:border-ink"
      />
    </label>
  )
}
