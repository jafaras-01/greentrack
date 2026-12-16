import { useEffect, useMemo, useState } from 'react'
import {
  Users,
  Truck,
  Building2,
  Scale,
  Award,
  AlertCircle,
  Download,
  Search,
  CheckCircle2,
  FileText,
} from 'lucide-react'
import { apiRequest, ApiError } from '../../lib/api'
import type { UserRole } from '../../types/auth'
import type { WasteReport } from '../../types/waste'
import { generateGreenTrackPdf } from '../../utils/pdfReport'
import { useAuth } from '../auth/AuthContext'
import { DashboardLayout } from '../dashboard/DashboardLayout'

interface AdminSummary {
  total_users: number
  active_users: number
  total_collectors: number
  total_waste_banks: number
  total_facilities?: number
  total_reports?: number
  verified_reports?: number
  total_pickups: number
  completed_pickups: number
  total_deposits: number
  total_verified_waste_weight: number
  total_points_distributed: number
}

interface ManagedUser {
  id: number
  name: string
  email: string
  role: UserRole
  is_active: boolean
  created_at: string
}

interface PickupRow {
  id: number
  estimated_weight: string | number
  actual_weight?: string | number | null
  pickup_address: string
  scheduled_at: string
  status: string
  category?: { name: string }
  user?: { name: string }
}

const ROLES: UserRole[] = ['USER', 'COLLECTOR', 'WASTE_BANK', 'ADMIN']

export function AdminAnalyticsPage() {
  const { user: currentUser } = useAuth()
  const [summary, setSummary] = useState<AdminSummary | null>(null)
  const [users, setUsers] = useState<ManagedUser[]>([])
  const [loading, setLoading] = useState(true)
  const [exportingType, setExportingType] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('')

  async function loadAdminData() {
    setLoading(true)
    setError(null)
    try {
      const [sumRes, usrRes] = await Promise.all([
        apiRequest<AdminSummary>('/admin/analytics'),
        apiRequest<ManagedUser[]>('/admin/users'),
      ])
      setSummary(sumRes.data)
      setUsers(usrRes.data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal memuat data analitik.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAdminData()
  }, [])

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesRole = !roleFilter || u.role === roleFilter
      const q = searchQuery.trim().toLowerCase()
      const matchesSearch =
        !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
      return matchesRole && matchesSearch
    })
  }, [users, roleFilter, searchQuery])

  async function handleRoleChange(userId: number, newRole: UserRole) {
    setError(null)
    setMessage(null)
    try {
      await apiRequest(`/admin/users/${userId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role: newRole }),
      })
      setMessage(`Hak akses akun berhasil diperbarui menjadi ${newRole}.`)
      await loadAdminData()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal mengubah hak akses akun.')
    }
  }

  function handleExportExecutivePdf() {
    if (!summary) return
    generateGreenTrackPdf({
      filename: `Laporan-Eksekutif-GreenTrack-${new Date().toISOString().slice(0, 10)}.pdf`,
      title: 'Laporan Eksekutif Operasional GreenTrack Surabaya',
      subtitle: 'Ringkasan Statistik Pengelolaan Sampah & Daftar Akun Terdaftar',
      printedBy: `${currentUser?.name ?? 'Administrator'} (${currentUser?.email ?? '-'})`,
      summary: [
        { label: 'Total Pengguna Terdaftar', value: `${summary.total_users} akun (${summary.active_users} aktif)` },
        { label: 'Total Sampah Terverifikasi', value: `${summary.total_verified_waste_weight} kg` },
        { label: 'Total Laporan Sampah Warga', value: `${summary.total_reports ?? 0} (${summary.verified_reports ?? 0} terverifikasi)` },
        { label: 'Total Penjemputan Sampah', value: `${summary.total_pickups} (${summary.completed_pickups} selesai)` },
        { label: 'Total Fasilitas Daur Ulang', value: `${summary.total_facilities ?? summary.total_waste_banks} lokasi` },
        { label: 'Total Green Points Terdistribusi', value: `${summary.total_points_distributed} pts` },
      ],
      columns: ['ID', 'Nama Lengkap', 'Email', 'Hak Akses', 'Status', 'Terdaftar'],
      rows: users.map((u) => [
        u.id,
        u.name,
        u.email,
        u.role,
        u.is_active ? 'Aktif' : 'Nonaktif',
        new Date(u.created_at).toLocaleDateString('id-ID'),
      ]),
    })
  }

  async function handleExportWasteReportsPdf() {
    setExportingType('reports')
    try {
      const res = await apiRequest<WasteReport[]>('/waste-reports')
      const list = res.data
      const totalWeight = list.reduce((s, r) => s + Number(r.estimated_weight || 0), 0)
      const verified = list.filter((r) => r.verification_status === 'VERIFIED').length

      generateGreenTrackPdf({
        filename: `Laporan-Sampah-Warga-${new Date().toISOString().slice(0, 10)}.pdf`,
        title: 'Laporan Rekapitulasi Sampah Warga Surabaya',
        subtitle: 'Data Pelaporan & Verifikasi Pemilahan Sampah Masyarakat',
        printedBy: `${currentUser?.name ?? 'Administrator'} (${currentUser?.email ?? '-'})`,
        summary: [
          { label: 'Total Laporan Masuk', value: `${list.length} laporan` },
          { label: 'Laporan Terverifikasi', value: `${verified} laporan` },
          { label: 'Total Volume Sampah', value: `${totalWeight.toFixed(2)} kg` },
        ],
        columns: ['ID', 'Pelapor', 'Kategori', 'Berat (kg)', 'Status', 'Tanggal'],
        rows: list.map((r) => [
          `#${r.id}`,
          r.user?.name ?? `User #${r.user_id}`,
          r.category?.name ?? '-',
          `${r.estimated_weight} kg`,
          r.verification_status,
          new Date(r.created_at).toLocaleDateString('id-ID'),
        ]),
      })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal mengunduh PDF laporan sampah.')
    } finally {
      setExportingType(null)
    }
  }

  async function handleExportPickupsPdf() {
    setExportingType('pickups')
    try {
      const res = await apiRequest<PickupRow[]>('/pickups')
      const list = res.data
      const totalWeight = list.reduce(
        (s, p) => s + Number(p.actual_weight ?? p.estimated_weight ?? 0),
        0
      )
      const completed = list.filter((p) => p.status === 'COMPLETED').length

      generateGreenTrackPdf({
        filename: `Laporan-Penjemputan-Sampah-${new Date().toISOString().slice(0, 10)}.pdf`,
        title: 'Laporan Rekapitulasi Penjemputan Sampah Surabaya',
        subtitle: 'Data Permintaan & Penyelesaian Penjemputan Sampah Warga',
        printedBy: `${currentUser?.name ?? 'Administrator'} (${currentUser?.email ?? '-'})`,
        summary: [
          { label: 'Total Permintaan Penjemputan', value: `${list.length} jadwal` },
          { label: 'Penjemputan Selesai', value: `${completed} jadwal` },
          { label: 'Total Berat Sampah Terangkut', value: `${totalWeight.toFixed(2)} kg` },
        ],
        columns: ['ID', 'Pemohon', 'Kategori', 'Berat (kg)', 'Alamat', 'Status'],
        rows: list.map((p) => [
          `#${p.id}`,
          p.user?.name ?? '-',
          p.category?.name ?? '-',
          `${p.actual_weight ?? p.estimated_weight} kg`,
          p.pickup_address,
          p.status,
        ]),
      })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal mengunduh PDF penjemputan.')
    } finally {
      setExportingType(null)
    }
  }

  const cards = summary
    ? [
        { label: 'Total Pengguna', value: summary.total_users, sub: `${summary.active_users} akun aktif`, icon: Users },
        { label: 'Sampah Terverifikasi', value: `${summary.total_verified_waste_weight} kg`, sub: 'Akumulasi kota Surabaya', icon: Scale },
        { label: 'Laporan Warga', value: summary.total_reports ?? 0, sub: `${summary.verified_reports ?? 0} terverifikasi`, icon: FileText },
        { label: 'Penjemputan', value: summary.total_pickups, sub: `${summary.completed_pickups} selesai`, icon: Truck },
        { label: 'Fasilitas Daur Ulang', value: summary.total_facilities ?? summary.total_waste_banks, sub: `${summary.total_collectors} petugas aktif`, icon: Building2 },
        { label: 'Green Points', value: summary.total_points_distributed.toLocaleString('id-ID'), sub: 'Poin terdistribusi', icon: Award },
      ]
    : []

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">
            Analytics & Pusat Laporan
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Ringkasan statistik pengelolaan sampah Surabaya, unduh laporan resmi PDF, dan kelola akun pengguna.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-[#DC2626]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {message && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#DCFCE7] border border-[#16A34A]/30 text-sm text-[#14532D]">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#16A34A]" />
            <span>{message}</span>
          </div>
        )}

        {/* KPI Cards */}
        {loading ? (
          <div className="p-8 text-center text-sm text-[#64748B]">Memuat analitik...</div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {cards.map(({ label, value, sub, icon: Icon }) => (
              <div
                key={label}
                className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start justify-between"
              >
                <div>
                  <p className="text-xs font-medium text-[#64748B]">{label}</p>
                  <p className="text-2xl font-bold text-[#0F172A] mt-2">{value}</p>
                  <p className="text-xs text-[#64748B] mt-1">{sub}</p>
                </div>
                <span className="w-10 h-10 rounded-xl bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Centralized PDF Report Center */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div>
            <h2 className="font-semibold text-base text-[#0F172A]">
              Pusat Cetak Laporan Resmi (PDF)
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Unduh dokumen rekapitulasi operasional GreenTrack dalam format PDF siap cetak.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <button
              onClick={handleExportExecutivePdf}
              disabled={!summary || loading}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#14532D] hover:bg-[#16A34A] disabled:opacity-50 text-white text-sm font-medium transition"
            >
              <Download className="w-4 h-4" />
              Laporan Eksekutif (PDF)
            </button>

            <button
              onClick={handleExportWasteReportsPdf}
              disabled={exportingType === 'reports' || loading}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white border border-slate-200 hover:border-[#16A34A] text-[#0F172A] disabled:opacity-50 text-sm font-medium transition"
            >
              <Download className="w-4 h-4 text-[#16A34A]" />
              {exportingType === 'reports' ? 'Menyiapkan...' : 'Rekap Laporan Sampah (PDF)'}
            </button>

            <button
              onClick={handleExportPickupsPdf}
              disabled={exportingType === 'pickups' || loading}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white border border-slate-200 hover:border-[#16A34A] text-[#0F172A] disabled:opacity-50 text-sm font-medium transition"
            >
              <Download className="w-4 h-4 text-[#16A34A]" />
              {exportingType === 'pickups' ? 'Menyiapkan...' : 'Rekap Penjemputan (PDF)'}
            </button>
          </div>
        </div>

        {/* User & Role Management Table */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-base text-[#0F172A]">
                Manajemen Akun & Hak Akses
              </h2>
              <p className="text-xs text-[#64748B]">
                Kelola daftar pengguna terdaftar serta atur penugasan petugas atau pengelola fasilitas.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama atau email..."
                  className="pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs w-full sm:w-52"
                />
              </div>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              >
                <option value="">Semua Peran</option>
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F8FAFC] text-xs uppercase text-[#64748B] border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Nama</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Peran</th>
                  <th className="px-5 py-3 text-right">Atur Peran</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-medium text-[#0F172A]">{u.name}</td>
                    <td className="px-5 py-3.5 text-[#64748B]">{u.email}</td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#DCFCE7] text-[#14532D]">
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <select
                        value={u.role}
                        disabled={u.id === currentUser?.id}
                        onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white disabled:opacity-50"
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
