import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Leaf,
  LayoutDashboard,
  Camera,
  FileText,
  Truck,
  MapPin,
  Award,
  Building2,
  BarChart3,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useAuth } from '../auth/AuthContext'
import type { UserRole } from '../../types/auth'

interface NavItem {
  label: string
  to: string
  icon: typeof LayoutDashboard
}

const ROLE_NAV: Record<UserRole, NavItem[]> = {
  USER: [
    { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { label: 'Klasifikasi AI', to: '/classification', icon: Camera },
    { label: 'Laporan Sampah', to: '/waste-reports', icon: FileText },
    { label: 'Penjemputan', to: '/pickups', icon: Truck },
    { label: 'Peta Fasilitas', to: '/facilities', icon: MapPin },
    { label: 'Green Points', to: '/rewards', icon: Award },
  ],
  COLLECTOR: [
    { label: 'Ringkasan Tugas', to: '/dashboard', icon: LayoutDashboard },
    { label: 'Tugas Penjemputan', to: '/pickups', icon: Truck },
    { label: 'Peta Fasilitas', to: '/facilities', icon: MapPin },
  ],
  WASTE_BANK: [
    { label: 'Dashboard Fasilitas', to: '/dashboard', icon: LayoutDashboard },
    { label: 'Kelola Fasilitas', to: '/facilities', icon: Building2 },
    { label: 'Setoran Sampah', to: '/deposits', icon: FileText },
  ],
  ADMIN: [
    { label: 'Analytics & Laporan', to: '/admin', icon: BarChart3 },
    { label: 'Verifikasi Laporan', to: '/waste-reports', icon: FileText },
    { label: 'Kelola Penjemputan', to: '/pickups', icon: Truck },
    { label: 'Kelola Fasilitas', to: '/facilities', icon: MapPin },
  ],
}

const ROLE_LABELS: Record<UserRole, string> = {
  USER: 'Warga',
  COLLECTOR: 'Petugas Penjemputan',
  WASTE_BANK: 'Bank Sampah',
  ADMIN: 'Administrator',
}

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const navItems = user ? ROLE_NAV[user.role] : []

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-[#0F172A]">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-[#14532D] text-white shrink-0">
        <div className="h-16 px-6 flex items-center gap-2.5 border-b border-white/10">
          <span className="w-8 h-8 rounded-lg bg-[#16A34A] flex items-center justify-center">
            <Leaf className="w-4 h-4 text-white" />
          </span>
          <span className="font-bold text-lg tracking-tight">GreenTrack</span>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ label, to, icon: Icon }) => {
            const active = location.pathname === to
            return (
              <Link
                key={label}
                to={to}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? 'bg-white/15 text-white'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 text-[#A3E635]" />
                {label}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white transition"
          >
            <LogOut className="w-4 h-4" />
            Keluar
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="w-64 bg-[#14532D] text-white flex flex-col">
            <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
              <span className="font-bold text-lg">GreenTrack</span>
              <button onClick={() => setSidebarOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-4 space-y-1">
              {navItems.map(({ label, to, icon: Icon }) => {
                const active = location.pathname === to
                return (
                  <Link
                    key={label}
                    to={to}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                      active ? 'bg-white/15 text-white' : 'text-white/80 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-[#A3E635]" />
                    {label}
                  </Link>
                )
              })}
            </nav>
            <div className="p-4 border-t border-white/10">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-white/80 hover:bg-white/10"
              >
                <LogOut className="w-4 h-4" />
                Keluar
              </button>
            </div>
          </div>
          <div
            className="flex-1 bg-black/40"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-slate-100"
              aria-label="Buka menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-sm font-medium text-[#64748B]">
              Portal{' '}
              <strong className="text-[#14532D]">
                {user ? ROLE_LABELS[user.role] : ''}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-[#0F172A]">{user?.name}</p>
              <p className="text-xs text-[#64748B]">{user?.email}</p>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  )
}
