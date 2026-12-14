import { Link, useNavigate } from 'react-router-dom'
import {
  Leaf,
  LayoutDashboard,
  Camera,
  FileText,
  Truck,
  MapPin,
  Award,
  Building2,
  Users,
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
    { label: 'AI Classification', to: '/classification', icon: Camera },
    { label: 'Waste Reports', to: '/waste-reports', icon: FileText },
    { label: 'Waste Pickup', to: '/pickups', icon: Truck },
    { label: 'Recycling Map', to: '/facilities', icon: MapPin },
    { label: 'Green Points', to: '/rewards', icon: Award },
  ],
  COLLECTOR: [
    { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { label: 'My Tasks', to: '/pickups', icon: Truck },
    { label: 'Recycling Map', to: '/facilities', icon: MapPin },
  ],
  WASTE_BANK: [
    { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { label: 'Facility Profile', to: '/dashboard', icon: Building2 },
    { label: 'Waste Deposits', to: '/deposits', icon: FileText },
    { label: 'Analytics', to: '/dashboard', icon: BarChart3 },
  ],
  ADMIN: [
    { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { label: 'User Management', to: '/admin', icon: Users },
    { label: 'Waste Reports', to: '/waste-reports', icon: FileText },
    { label: 'Facilities', to: '/facilities', icon: MapPin },
    { label: 'Pickups', to: '/pickups', icon: Truck },
    { label: 'Analytics', to: '/admin', icon: BarChart3 },
  ],
}

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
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
          {navItems.map(({ label, to, icon: Icon }) => (
            <Link
              key={label}
              to={to}
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-white/85 hover:bg-white/10 hover:text-white transition"
            >
              <Icon className="w-4 h-4 text-[#A3E635]" />
              {label}
            </Link>
          ))}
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
              {navItems.map(({ label, to, icon: Icon }) => (
                <Link
                  key={label}
                  to={to}
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-white/85 hover:bg-white/10"
                >
                  <Icon className="w-4 h-4 text-[#A3E635]" />
                  {label}
                </Link>
              ))}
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
              Portal <strong className="text-[#14532D]">{user?.role}</strong>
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
