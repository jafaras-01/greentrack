import { Award, Scale, Truck, CheckCircle2 } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { DashboardLayout } from './DashboardLayout'

export function DashboardPage() {
  const { user } = useAuth()

  const stats = [
    { label: 'Total Sampah Terverifikasi', value: '0 kg', icon: Scale },
    { label: 'Total Pickup', value: '0', icon: Truck },
    { label: 'Green Points', value: '0 pts', icon: Award },
    { label: 'Status Akun', value: user?.is_active ? 'Aktif' : 'Nonaktif', icon: CheckCircle2 },
  ]

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">
            Halo, {user?.name}
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Selamat datang di dashboard GreenTrack ({user?.role}).
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start justify-between"
            >
              <div>
                <p className="text-xs font-medium text-[#64748B]">{label}</p>
                <p className="text-2xl font-bold text-[#0F172A] mt-2">{value}</p>
              </div>
              <span className="w-10 h-10 rounded-xl bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </span>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <p className="text-sm text-[#64748B]">
            Belum ada aktivitas pengumpulan sampah. Mulai kontribusi pertamamu bersama GreenTrack.
          </p>
        </div>
      </div>
    </DashboardLayout>
  )
}
