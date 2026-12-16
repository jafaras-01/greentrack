import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Leaf, AlertCircle, ShieldCheck, User } from 'lucide-react'
import { useAuth } from './AuthContext'
import { ApiError } from '../../lib/api'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({})
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  function validateForm(targetEmail: string, targetPass: string): boolean {
    const nextErrors: { email?: string; password?: string } = {}
    if (!targetEmail.trim()) {
      nextErrors.email = 'Email wajib diisi.'
    } else if (!EMAIL_RE.test(targetEmail.trim())) {
      nextErrors.email = 'Format email tidak valid (contoh: nama@email.com).'
    }
    if (!targetPass) {
      nextErrors.password = 'Password wajib diisi.'
    } else if (targetPass.length < 6) {
      nextErrors.password = 'Password minimal 6 karakter.'
    }
    setFieldErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function performLogin(targetEmail: string, targetPass: string) {
    if (!validateForm(targetEmail, targetPass)) return
    setError(null)
    setSubmitting(true)
    try {
      const loggedIn = await login(targetEmail.trim(), targetPass)
      navigate(loggedIn.role === 'ADMIN' ? '/admin' : '/dashboard', { replace: true })
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Gagal terhubung ke server. Periksa koneksi Anda.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    await performLogin(email, password)
  }

  function fillDemo(demoEmail: string, demoPass: string) {
    setEmail(demoEmail)
    setPassword(demoPass)
    setFieldErrors({})
    setError(null)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2">
            <span className="w-9 h-9 rounded-lg bg-[#16A34A] text-white flex items-center justify-center">
              <Leaf className="w-5 h-5" />
            </span>
            <span className="font-bold text-xl text-[#14532D]">GreenTrack</span>
          </Link>
          <h1 className="text-2xl font-bold text-[#0F172A]">Masuk ke Akun</h1>
          <p className="text-sm text-[#64748B]">
            Lanjutkan kontribusi pengelolaan sampah Anda
          </p>
        </div>

        {/* Multi-Role Quick Fill Box */}
        <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-2">
          <p className="text-xs font-semibold text-[#14532D]">
            Akun Demo Pengujian Multi-Role (Klik untuk isi otomatis):
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('admin@greentrack.id', 'Admin123!')}
              className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#16A34A] text-xs font-medium text-[#0F172A] transition"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#16A34A]" />
              Role ADMIN
            </button>
            <button
              type="button"
              onClick={() => fillDemo('user@greentrack.id', 'User1234!')}
              className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#16A34A] text-xs font-medium text-[#0F172A] transition"
            >
              <User className="w-3.5 h-3.5 text-[#16A34A]" />
              Role USER
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-[#DC2626]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-[#0F172A] mb-1.5">
              Email <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }))
              }}
              placeholder="nama@email.com"
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
                fieldErrors.email
                  ? 'border-[#DC2626] focus:ring-red-200'
                  : 'border-slate-200 focus:ring-[#16A34A]/30 focus:border-[#16A34A]'
              }`}
            />
            {fieldErrors.email && (
              <p className="text-xs text-[#DC2626] mt-1">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-[#0F172A] mb-1.5">
              Password <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                if (fieldErrors.password)
                  setFieldErrors((prev) => ({ ...prev, password: undefined }))
              }}
              placeholder="••••••••"
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
                fieldErrors.password
                  ? 'border-[#DC2626] focus:ring-red-200'
                  : 'border-slate-200 focus:ring-[#16A34A]/30 focus:border-[#16A34A]'
              }`}
            />
            {fieldErrors.password && (
              <p className="text-xs text-[#DC2626] mt-1">{fieldErrors.password}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 text-white font-medium text-sm transition"
          >
            {submitting ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <p className="text-center text-sm text-[#64748B]">
          Belum punya akun?{' '}
          <Link to="/register" className="font-medium text-[#16A34A] hover:underline">
            Daftar sekarang
          </Link>
        </p>
      </div>
    </div>
  )
}
