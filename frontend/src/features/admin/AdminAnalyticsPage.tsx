import { useEffect, useState } from 'react'
import { Users, Truck, Building2, Scale, Award, AlertCircle } from 'lucide-react'
import { apiRequest, ApiError } from '../../lib/api'
import { DashboardLayout } from '../dashboard/DashboardLayout'

interface AdminSummary {
  total_users: number
  active_users: number
  total_collectors: number
  total_waste_banks: number
  total_pickups: number
  completed_pickups: number
  total_deposits: number
  total_verified_waste_weight: number
  total_points_distributed: number
}

export function AdminAnalyticsPage() {
  const [summary, setSummary] = useState<AdminSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    apiRequest<AdminSummary>('/admin/analytics')
      .then((res) => setSummary(res.data))
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : 'Gagal memuat analitik admin.')
      })
      .finally(() => setLoading(false))
  }, [])

  const cards = summary
    ? [
        { label: 'Total Pengguna', value: summary.total_users, sub: `${summary.active_users} aktif`, icon: Users },
        { label: 'Total Sampah Terverifikasi', value: `${summary.total_verified_waste_weight} kg`, sub: `${summary.total_deposits} setoran`, icon: Scale },
        { label: 'Total Pickup', value: summary.total_pickups, sub: `${summary.completed_pickups} selesai`, icon: Truck },
        { label: 'Bank Sampah & Petugas', value: summary.total_waste_banks, sub: `${summary.total_collectors} collector`, icon: Building2 },
        { label: 'Total Green Points', value: summary.total_points_distributed.toLocaleString('id-ID'), sub: 'Didistribusikan', icon: Award },
      ]
    : []

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Admin Dashboard & Analytics</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Ringkasan metrik operasional GreenTrack Surabaya dari data terverifikasi.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-[#DC2626]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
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
      </div>
    </DashboardLayout>
  )
}
