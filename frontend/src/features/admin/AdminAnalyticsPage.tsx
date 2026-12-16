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

const ROLES: UserRole[] = ['USER', 'COLLECTOR', 'WASTE_BANK', 'ADMIN']

export function AdminAnalyticsPage() {
  const { user: currentUser } = useAuth()
  const [summary, setSummary] = useState<AdminSummary | null>(null)
  const [users, setUsers] = useState<ManagedUser[]>([])
  const [loading, setLoading] = useState(true)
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
      setError(err instanceof ApiError ? err.message : 'Gagal memuat data admin.')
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
      setMessage(`Role pengguna #${userId} berhasil diubah menjadi ${newRole}.`)
      await loadAdminData()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal mengubah role pengguna.')
    }
  }

  function handleExportAdminPdf() {
    if (!summary) return
    generateGreenTrackPdf({
      filename: `Laporan-Admin-GreenTrack-${new Date().toISOString().slice(0, 10)}.pdf`,
      title: 'Laporan Eksekutif & Daftar Pengguna GreenTrack Surabaya',
      subtitle: 'Rekapitulasi Statistik Operasional dan Multi-Role Access Control',
      printedBy: `${currentUser?.name ?? 'Administrator'} (${currentUser?.email ?? '-'})`,
      summary: [
        { label: 'Total Pengguna Terdaftar', value: `${summary.total_users} akun (${summary.active_users} aktif)` },
        { label: 'Total Sampah Terverifikasi', value: `${summary.total_verified_waste_weight} kg` },
        { label: 'Total Laporan Sampah', value: `${summary.total_reports ?? 0} (${summary.verified_reports ?? 0} verified)` },
        { label: 'Total Penjemputan (Pickup)', value: `${summary.total_pickups} (${summary.completed_pickups} selesai)` },
        { label: 'Total Fasilitas & Bank Sampah', value: `${summary.total_facilities ?? summary.total_waste_banks} lokasi` },
        { label: 'Total Green Points Terdistribusi', value: `${summary.total_points_distributed} pts` },
      ],
      columns: ['ID', 'Nama Lengkap', 'Email', 'Role', 'Status', 'Terdaftar'],
      rows: filteredUsers.map((u) => [
        u.id,
        u.name,
        u.email,
        u.role,
        u.is_active ? 'Aktif' : 'Nonaktif',
        new Date(u.created_at).toLocaleDateString('id-ID'),
      ]),
    })
  }

  const cards = summary
    ? [
        { label: 'Total Pengguna', value: summary.total_users, sub: `${summary.active_users} akun aktif`, icon: Users },
        { label: 'Total Sampah Terverifikasi', value: `${summary.total_verified_waste_weight} kg`, sub: `${summary.total_deposits} transaksi setoran`, icon: Scale },
        { label: 'Total Laporan Sampah', value: summary.total_reports ?? 0, sub: `${summary.verified_reports ?? 0} terverifikasi`, icon: FileText },
        { label: 'Total Pickup', value: summary.total_pickups, sub: `${summary.completed_pickups} selesai`, icon: Truck },
        { label: 'Fasilitas & Bank Sampah', value: summary.total_facilities ?? summary.total_waste_banks, sub: `${summary.total_collectors} petugas collector`, icon: Building2 },
        { label: 'Total Green Points', value: summary.total_points_distributed.toLocaleString('id-ID'), sub: 'Poin terdistribusi', icon: Award },
      ]
    : []

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A]">
              Admin Analytics & Manajemen Role
            </h1>
            <p className="text-sm text-[#64748B] mt-1">
              Statistik global GreenTrack Surabaya, cetak laporan PDF eksekutif, dan kelola multi-role pengguna.
            </p>
          </div>

          <button
            onClick={handleExportAdminPdf}
            disabled={!summary || loading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#16A34A] disabled:opacity-50 text-white text-sm font-medium transition shadow-sm"
          >
            <Download className="w-4 h-4" />
            Download Laporan PDF Admin
          </button>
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

        {/* Multi-Role User Management Table */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-base text-[#0F172A]">
                Manajemen Pengguna & Multi-Role (RBAC)
              </h2>
              <p className="text-xs text-[#64748B]">
                Ubah hak akses role pengguna antara USER, COLLECTOR, WASTE_BANK, dan ADMIN.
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
                <option value="">Semua Role</option>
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
                  <th className="px-5 py-3">Role Aktif</th>
                  <th className="px-5 py-3 text-right">Ubah Role</th>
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
