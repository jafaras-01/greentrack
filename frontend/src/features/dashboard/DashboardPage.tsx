import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Award,
  Scale,
  Truck,
  FileText,
  Download,
  BarChart3,
  Clock,
  ArrowRight,
  AlertCircle,
} from 'lucide-react'
import { apiRequest, ApiError } from '../../lib/api'
import { generateGreenTrackPdf } from '../../utils/pdfReport'
import { useAuth } from '../auth/AuthContext'
import { DashboardLayout } from './DashboardLayout'

interface CategoryStat {
  code: string
  name: string
  weight: number
  count: number
}

interface ActivityItem {
  id: string
  type: string
  category: string
  weight: number
  status: string
  detail: string
  created_at: string
}

interface DashboardStats {
  scope: 'PERSONAL' | 'GLOBAL'
  verified_waste_weight: number
  total_reports: number
  verified_reports: number
  pending_reports: number
  total_pickups: number
  completed_pickups: number
  pending_pickups: number
  green_points: number
  category_breakdown: CategoryStat[]
  recent_activities: ActivityItem[]
}

export function DashboardPage() {
  const { user } = useAuth()
  const [data, setData] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    apiRequest<DashboardStats>('/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : 'Gagal memuat statistik dashboard.')
      })
      .finally(() => setLoading(false))
  }, [])

  function handleDownloadPdf() {
    if (!data) return
    generateGreenTrackPdf({
      filename: `Laporan-Dashboard-GreenTrack-${new Date().toISOString().slice(0, 10)}.pdf`,
      title:
        data.scope === 'GLOBAL'
          ? 'Laporan Statistik Operasional Global GreenTrack'
          : 'Laporan Kontribusi Pengelolaan Sampah Pengguna',
      subtitle: `Periode cetak s/d ${new Date().toLocaleDateString('id-ID')} • Kota Surabaya`,
      printedBy: `${user?.name ?? '-'} (${user?.email ?? '-'} • Role: ${user?.role ?? '-'})`,
      summary: [
        { label: 'Total Berat Sampah Terverifikasi', value: `${data.verified_waste_weight} kg` },
        {
          label: 'Total Laporan Sampah',
          value: `${data.total_reports} laporan (${data.verified_reports} terverifikasi, ${data.pending_reports} pending)`,
        },
        {
          label: 'Total Penjemputan (Pickup)',
          value: `${data.total_pickups} permintaan (${data.completed_pickups} selesai)`,
        },
        { label: 'Total Green Points', value: `${data.green_points} pts` },
      ],
      columns: ['ID', 'Jenis Aktivitas', 'Kategori', 'Berat (kg)', 'Status', 'Tanggal'],
      rows: data.recent_activities.map((act) => [
        act.id,
        act.type,
        act.category,
        `${act.weight} kg`,
        act.status,
        new Date(act.created_at).toLocaleDateString('id-ID'),
      ]),
    })
  }

  const maxCatWeight = Math.max(
    1,
    ...(data?.category_breakdown.map((c) => c.weight) ?? [1])
  )

  const stats = [
    {
      label: 'Sampah Terverifikasi',
      value: `${data?.verified_waste_weight ?? 0} kg`,
      sub: data?.scope === 'GLOBAL' ? 'Akumulasi seluruh pengguna' : 'Kontribusi terverifikasi Anda',
      icon: Scale,
    },
    {
      label: 'Laporan Sampah',
      value: String(data?.total_reports ?? 0),
      sub: `${data?.verified_reports ?? 0} verified • ${data?.pending_reports ?? 0} pending`,
      icon: FileText,
    },
    {
      label: 'Penjemputan (Pickup)',
      value: String(data?.total_pickups ?? 0),
      sub: `${data?.completed_pickups ?? 0} selesai • ${data?.pending_pickups ?? 0} pending`,
      icon: Truck,
    },
    {
      label: 'Green Points',
      value: `${(data?.green_points ?? 0).toLocaleString('id-ID')} pts`,
      sub: data?.scope === 'GLOBAL' ? 'Total poin terdistribusi' : 'Saldo poin aktif',
      icon: Award,
    },
  ]

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header + Generate PDF */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A]">
              Halo, {user?.name}
            </h1>
            <p className="text-sm text-[#64748B] mt-1">
              Statistik real-time pengelolaan sampah GreenTrack Surabaya (Role:{' '}
              <span className="font-semibold text-[#14532D]">{user?.role}</span>).
            </p>
          </div>

          <button
            onClick={handleDownloadPdf}
            disabled={!data || loading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#16A34A] disabled:opacity-50 text-white text-sm font-medium transition shadow-sm"
          >
            <Download className="w-4 h-4" />
            Generate Laporan PDF
          </button>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-[#DC2626]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(({ label, value, sub, icon: Icon }) => (
            <div
              key={label}
              className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start justify-between shadow-2xs"
            >
              <div>
                <p className="text-xs font-medium text-[#64748B]">{label}</p>
                <p className="text-2xl font-bold text-[#0F172A] mt-2">
                  {loading ? '...' : value}
                </p>
                <p className="text-xs text-[#64748B] mt-1">{sub}</p>
              </div>
              <span className="w-10 h-10 rounded-xl bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </span>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid sm:grid-cols-3 gap-4">
          <Link
            to="/waste-reports"
            className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-[#16A34A] transition flex items-center justify-between"
          >
            <div>
              <p className="font-semibold text-sm text-[#0F172A]">Kelola Laporan Sampah</p>
              <p className="text-xs text-[#64748B] mt-0.5">Tambah, edit, filter & cetak PDF</p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#16A34A]" />
          </Link>
          <Link
            to="/pickups"
            className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-[#16A34A] transition flex items-center justify-between"
          >
            <div>
              <p className="font-semibold text-sm text-[#0F172A]">Jadwalkan Penjemputan</p>
              <p className="text-xs text-[#64748B] mt-0.5">Ajukan & pantau status pickup</p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#16A34A]" />
          </Link>
          <Link
            to="/facilities"
            className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-[#16A34A] transition flex items-center justify-between"
          >
            <div>
              <p className="font-semibold text-sm text-[#0F172A]">Peta Bank Sampah</p>
              <p className="text-xs text-[#64748B] mt-0.5">Cari fasilitas daur ulang Surabaya</p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#16A34A]" />
          </Link>
        </div>

        {/* Chart & Recent Activities */}
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Category Breakdown Chart */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-base text-[#0F172A] flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#16A34A]" />
                Statistik Kategori Sampah
              </h2>
              <span className="text-xs text-[#64748B]">Volume (kg)</span>
            </div>

            {loading ? (
              <p className="text-sm text-[#64748B] py-6 text-center">Memuat grafik...</p>
            ) : !data || data.category_breakdown.length === 0 ? (
              <p className="text-sm text-[#64748B] py-6 text-center">
                Belum ada distribusi kategori tercatat.
              </p>
            ) : (
              <div className="space-y-3.5">
                {data.category_breakdown.map((cat) => {
                  const pct = Math.max(8, Math.round((cat.weight / maxCatWeight) * 100))
                  return (
                    <div key={cat.code} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#0F172A]">
                          {cat.name} ({cat.count}x)
                        </span>
                        <span className="font-semibold text-[#14532D]">{cat.weight} kg</span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#16A34A] rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Recent Activities */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-semibold text-base text-[#0F172A] flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#16A34A]" />
                Aktivitas Terbaru
              </h2>
              <span className="text-xs text-[#64748B]">
                {data?.recent_activities.length ?? 0} aktivitas terakhir
              </span>
            </div>

            {loading ? (
              <div className="p-8 text-center text-sm text-[#64748B]">Memuat aktivitas...</div>
            ) : !data || data.recent_activities.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#64748B]">
                Belum ada aktivitas pengumpulan sampah. Mulai kontribusi pertamamu bersama GreenTrack.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#F8FAFC] text-xs uppercase text-[#64748B] border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-3">Jenis</th>
                      <th className="px-5 py-3">Kategori</th>
                      <th className="px-5 py-3">Berat</th>
                      <th className="px-5 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.recent_activities.map((act) => (
                      <tr key={act.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-[#0F172A]">{act.type}</p>
                          <p className="text-xs text-[#64748B] line-clamp-1">{act.detail}</p>
                        </td>
                        <td className="px-5 py-3.5 text-[#0F172A]">{act.category}</td>
                        <td className="px-5 py-3.5 font-medium">{act.weight} kg</td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              act.status === 'VERIFIED' || act.status === 'COMPLETED'
                                ? 'bg-[#DCFCE7] text-[#14532D]'
                                : act.status === 'REJECTED' || act.status === 'CANCELLED'
                                  ? 'bg-red-50 text-[#DC2626]'
                                  : 'bg-amber-50 text-[#F59E0B]'
                            }`}
                          >
                            {act.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
