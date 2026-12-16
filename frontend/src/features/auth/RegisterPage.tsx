import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Leaf, AlertCircle } from 'lucide-react'
import { useAuth } from './AuthContext'
import { ApiError } from '../../lib/api'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  function validate(): boolean {
    const errs: Record<string, string> = {}
    if (name.trim().length < 2) {
      errs.name = 'Nama lengkap minimal 2 karakter.'
    } else if (name.trim().length > 150) {
      errs.name = 'Nama lengkap maksimal 150 karakter.'
    }
    if (!EMAIL_RE.test(email.trim())) {
      errs.email = 'Masukkan alamat email yang valid.'
    }
    if (password.length < 8) {
      errs.password = 'Password minimal 8 karakter.'
    }
    if (passwordConfirmation !== password) {
      errs.password_confirmation = 'Konfirmasi password tidak cocok.'
    }
    setFieldErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setError(null)
    setSubmitting(true)
    try {
      await register(name.trim(), email.trim(), password, passwordConfirmation)
      navigate('/dashboard', { replace: true })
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
          <h1 className="text-2xl font-bold text-[#0F172A]">Buat Akun Baru</h1>
          <p className="text-sm text-[#64748B]">
            Bergabung bersama komunitas pilah sampah Surabaya
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-[#DC2626]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-[#0F172A] mb-1.5">
              Nama Lengkap <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Budi Santoso"
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
                fieldErrors.name
                  ? 'border-[#DC2626] focus:ring-red-200'
                  : 'border-slate-200 focus:ring-[#16A34A]/30 focus:border-[#16A34A]'
              }`}
            />
            {fieldErrors.name && (
              <p className="text-xs text-[#DC2626] mt-1">{fieldErrors.name}</p>
            )}
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-[#0F172A] mb-1.5">
              Email <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
              Password (minimal 8 karakter) <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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

          <div>
            <label
              htmlFor="password_confirmation"
              className="block text-sm font-medium text-[#0F172A] mb-1.5"
            >
              Konfirmasi Password <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="password_confirmation"
              type="password"
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              placeholder="••••••••"
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
                fieldErrors.password_confirmation
                  ? 'border-[#DC2626] focus:ring-red-200'
                  : 'border-slate-200 focus:ring-[#16A34A]/30 focus:border-[#16A34A]'
              }`}
            />
            {fieldErrors.password_confirmation && (
              <p className="text-xs text-[#DC2626] mt-1">
                {fieldErrors.password_confirmation}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 text-white font-medium text-sm transition"
          >
            {submitting ? 'Mendaftarkan...' : 'Daftar'}
          </button>
        </form>

        <p className="text-center text-sm text-[#64748B]">
          Sudah punya akun?{' '}
          <Link to="/login" className="font-medium text-[#16A34A] hover:underline">
            Masuk
          </Link>
        </p>
      </div>
    </div>
  )
}
