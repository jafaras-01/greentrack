import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../features/auth/AuthContext'
import type { UserRole } from '../types/auth'

interface ProtectedRouteProps {
  allowedRoles?: UserRole[]
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { user, isLoading, isAuthenticated } = useAuth()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="flex items-center gap-3 text-[#64748B] text-sm">
          <span className="w-5 h-5 border-2 border-[#16A34A] border-t-transparent rounded-full animate-spin" />
          Memuat sesi...
        </div>
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-[#DC2626]">403 Forbidden</p>
          <h1 className="text-xl font-bold text-[#0F172A]">Akses Ditolak</h1>
          <p className="text-sm text-[#64748B]">
            Role akun Anda ({user.role}) tidak memiliki izin untuk membuka halaman ini.
          </p>
        </div>
      </div>
    )
  }

  return <Outlet />
}
