import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import {
  Camera,
  MapPin,
  Truck,
  Building2,
  Award,
  BarChart3,
  Leaf,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react'
import { AuthProvider } from './features/auth/AuthContext'
import { LoginPage } from './features/auth/LoginPage'
import { RegisterPage } from './features/auth/RegisterPage'
import { DashboardPage } from './features/dashboard/DashboardPage'
import { AdminAnalyticsPage } from './features/admin/AdminAnalyticsPage'
import { ClassificationPage } from './features/classification/ClassificationPage'
import { FacilitiesPage } from './features/facilities/FacilitiesPage'
import { PickupPage } from './features/pickups/PickupPage'
import { RewardsPage } from './features/rewards/RewardsPage'
import { DepositsPage } from './features/waste-bank/DepositsPage'
import { WasteReportsPage } from './features/waste-reports/WasteReportsPage'
import { ProtectedRoute } from './routes/ProtectedRoute'

const modules = [
  {
    icon: Camera,
    title: 'AI Waste Classification',
    desc: 'Kenali 8 kategori sampah secara instan dari foto lengkap dengan confidence score dan panduan pemilahan.',
  },
  {
    icon: Truck,
    title: 'Pickup & Tracking',
    desc: 'Ajukan penjemputan sampah terjadwal dan pantau status petugas dari PENDING hingga COMPLETED.',
  },
  {
    icon: MapPin,
    title: 'Recycling Center Locator',
    desc: 'Temukan bank sampah, TPS 3R, dan rumah kompos terverifikasi di Surabaya melalui peta interaktif.',
  },
  {
    icon: Building2,
    title: 'Waste Bank Management',
    desc: 'Pencatatan setoran digital, berat aktual, dan laporan operasional terstruktur untuk pengelola bank sampah.',
  },
  {
    icon: Award,
    title: 'Green Points & Rewards',
    desc: 'Dapatkan poin dari setiap aktivitas terverifikasi, buka achievement, dan naik di leaderboard.',
  },
  {
    icon: BarChart3,
    title: 'Data Analytics',
    desc: 'Dashboard pemantauan global dan analitik volume sampah untuk mendukung pengambilan keputusan.',
  },
]

function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#16A34A] flex items-center justify-center text-white">
              <Leaf className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight text-[#14532D]">
              GreenTrack
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#64748B]">
            <a href="#features" className="hover:text-[#14532D] transition">
              Fitur
            </a>
            <a href="#impact" className="hover:text-[#14532D] transition">
              Dampak Surabaya
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-medium text-[#14532D] hover:bg-[#DCFCE7] rounded-lg transition"
            >
              Masuk
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 text-sm font-medium text-white bg-[#16A34A] hover:bg-[#15803D] rounded-lg transition"
            >
              Daftar
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden bg-gradient-to-b from-[#DCFCE7]/60 to-[#F8FAFC] py-16 lg:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#DCFCE7] text-[#14532D]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
                Implementasi Awal • Kota Surabaya
              </span>
              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#0F172A] leading-tight">
                Track Waste.{' '}
                <span className="text-[#16A34A]">Build a Greener Future.</span>
              </h1>
              <p className="text-lg text-[#64748B] max-w-2xl">
                Platform pengelolaan sampah digital yang menghubungkan masyarakat,
                petugas penjemputan, dan bank sampah melalui AI klasifikasi gambar,
                peta fasilitas interaktif, dan sistem Green Points yang transparan.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-medium transition shadow-sm"
                >
                  Mulai Pilah Sampah
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white border border-slate-200 hover:border-[#16A34A] text-[#0F172A] font-medium transition"
                >
                  Masuk Dashboard
                </Link>
              </div>
            </div>

            <div
              id="impact"
              className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-[#14532D]">
                  Ekosistem Surabaya (LKPJ 2025)
                </h2>
                <span className="text-xs px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#14532D] font-medium">
                  Verified Data
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-100">
                  <p className="text-2xl font-bold text-[#14532D]">670</p>
                  <p className="text-xs text-[#64748B] mt-1">Bank Sampah RW</p>
                </div>
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-100">
                  <p className="text-2xl font-bold text-[#16A34A]">1.935 ton</p>
                  <p className="text-xs text-[#64748B] mt-1">Reduksi Sampah / Thn</p>
                </div>
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-100">
                  <p className="text-2xl font-bold text-[#0F172A]">190</p>
                  <p className="text-xs text-[#64748B] mt-1">TPS Melayani 154 Kel.</p>
                </div>
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-100">
                  <p className="text-2xl font-bold text-[#0F172A]">39</p>
                  <p className="text-xs text-[#64748B] mt-1">Rumah Kompos & TPS 3R</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-[#0F172A]">
              6 Modul Utama GreenTrack
            </h2>
            <p className="text-[#64748B] mt-2">
              Satu platform terintegrasi untuk masyarakat, collector, bank sampah, dan administrator.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {modules.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="bg-white rounded-2xl border border-slate-200 p-6 hover:border-[#16A34A]/60 hover:shadow-sm transition"
              >
                <div className="w-11 h-11 rounded-xl bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-lg text-[#0F172A]">{title}</h3>
                <p className="text-sm text-[#64748B] mt-2 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="bg-[#14532D] text-white/80 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <div className="flex items-center gap-2 font-semibold text-white">
            <Leaf className="w-4 h-4 text-[#A3E635]" />
            GreenTrack — Smart Waste Management Platform
          </div>
          <p>© 2026 GreenTrack Surabaya. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/classification" element={<ClassificationPage />} />
            <Route path="/waste-reports" element={<WasteReportsPage />} />
            <Route path="/pickups" element={<PickupPage />} />
            <Route path="/facilities" element={<FacilitiesPage />} />
            <Route path="/deposits" element={<DepositsPage />} />
            <Route path="/rewards" element={<RewardsPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
            <Route path="/admin" element={<AdminAnalyticsPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
