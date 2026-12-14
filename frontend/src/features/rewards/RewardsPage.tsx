import { useEffect, useState } from 'react'
import { Award, Trophy, Sparkles, AlertCircle } from 'lucide-react'
import { apiRequest, ApiError } from '../../lib/api'
import { DashboardLayout } from '../dashboard/DashboardLayout'

interface PointTx {
  id: number
  transaction_type: string
  points: number
  description?: string | null
  created_at: string
}

interface LeaderRow {
  id: number
  name: string
  total_points: number
}

export function RewardsPage() {
  const [balance, setBalance] = useState(0)
  const [history, setHistory] = useState<PointTx[]>([])
  const [leaders, setLeaders] = useState<LeaderRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([
      apiRequest<{ balance: number }>('/points/balance'),
      apiRequest<PointTx[]>('/points/history'),
      apiRequest<LeaderRow[]>('/leaderboard'),
    ])
      .then(([bal, hist, lead]) => {
        setBalance(bal.data.balance)
        setHistory(hist.data)
        setLeaders(lead.data)
      })
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : 'Gagal memuat data Green Points.')
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Green Points & Leaderboard</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Pantau saldo poin terverifikasi, riwayat transaksi poin, dan peringkat kontributor Surabaya.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-[#DC2626]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Balance Banner */}
        <div className="bg-gradient-to-r from-[#14532D] to-[#16A34A] rounded-2xl p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wider text-white/80 font-medium">
              Saldo Green Points Anda
            </p>
            <p className="text-4xl font-bold">{balance.toLocaleString('id-ID')} pts</p>
            <p className="text-xs text-white/80">
              Pickup selesai: +20 pts • Setoran bank sampah: +15 pts • Laporan terverifikasi: +5 pts
            </p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center">
            <Award className="w-8 h-8 text-[#A3E635]" />
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* History Ledger */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#16A34A]" />
              <h2 className="font-semibold text-base text-[#0F172A]">Riwayat Transaksi Poin</h2>
            </div>

            {loading ? (
              <div className="p-8 text-center text-sm text-[#64748B]">Memuat riwayat...</div>
            ) : history.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#64748B]">
                Belum ada transaksi poin. Selesaikan pickup atau setoran terverifikasi untuk mendapatkan poin.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {history.map((tx) => (
                  <div key={tx.id} className="px-6 py-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm text-[#0F172A]">
                        {tx.description || tx.transaction_type}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {new Date(tx.created_at).toLocaleDateString('id-ID')}
                      </p>
                    </div>
                    <span className="font-semibold text-sm text-[#16A34A]">
                      +{tx.points} pts
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Leaderboard */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#F59E0B]" />
              <h2 className="font-semibold text-base text-[#0F172A]">Leaderboard Surabaya</h2>
            </div>

            {leaders.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#64748B]">
                Belum ada peringkat kontributor.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {leaders.map((row, idx) => (
                  <div key={row.id} className="px-6 py-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-[#DCFCE7] text-[#14532D] text-xs font-bold flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-medium text-[#0F172A]">{row.name}</span>
                    </div>
                    <span className="text-sm font-semibold text-[#16A34A]">
                      {Number(row.total_points).toLocaleString('id-ID')} pts
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
