import { useEffect, useState } from 'react'
import { Building2, CheckCircle2, XCircle, Clock, AlertCircle } from 'lucide-react'
import { apiRequest, ApiError } from '../../lib/api'
import { useAuth } from '../auth/AuthContext'
import { DashboardLayout } from '../dashboard/DashboardLayout'

interface DepositRecord {
  id: number
  transaction_code: string
  total_weight: string | number
  transaction_value?: string | number | null
  status: 'PENDING' | 'RECEIVED' | 'VERIFIED' | 'REJECTED'
  created_at: string
  facility?: { id: number; name: string }
  user?: { id: number; name: string; email: string }
}

export function DepositsPage() {
  const { user } = useAuth()
  const canManage = user?.role === 'WASTE_BANK' || user?.role === 'ADMIN'

  const [deposits, setDeposits] = useState<DepositRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function loadDeposits() {
    setLoading(true)
    setError(null)
    try {
      const res = await apiRequest<DepositRecord[]>('/deposits')
      setDeposits(res.data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal memuat riwayat setoran.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDeposits()
  }, [])

  async function handleAction(id: number, action: 'verify' | 'reject') {
    try {
      await apiRequest(`/deposits/${id}/${action}`, { method: 'PATCH' })
      await loadDeposits()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal memperbarui status setoran.')
    }
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] flex items-center gap-2">
            <Building2 className="w-6 h-6 text-[#16A34A]" />
            Waste Bank Deposits
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Riwayat dan verifikasi setoran sampah di bank sampah.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-[#DC2626]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-semibold text-base text-[#0F172A]">Daftar Transaksi Setoran</h2>
            <span className="text-xs text-[#64748B]">{deposits.length} transaksi</span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-[#64748B]">Memuat data setoran...</div>
          ) : deposits.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#64748B]">
              Belum ada transaksi setoran bank sampah.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F8FAFC] text-xs uppercase text-[#64748B] border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3">Kode Transaksi</th>
                    <th className="px-6 py-3">Bank Sampah</th>
                    <th className="px-6 py-3">Total Berat</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {deposits.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-4 font-mono text-xs font-semibold text-[#0F172A]">
                        {d.transaction_code}
                      </td>
                      <td className="px-6 py-4">{d.facility?.name ?? '-'}</td>
                      <td className="px-6 py-4 font-medium">{d.total_weight} kg</td>
                      <td className="px-6 py-4">
                        {d.status === 'VERIFIED' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-[#DCFCE7] text-[#14532D]">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" /> Verified
                          </span>
                        ) : d.status === 'REJECTED' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-red-50 text-[#DC2626]">
                            <XCircle className="w-3.5 h-3.5" /> Rejected
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-[#F59E0B]">
                            <Clock className="w-3.5 h-3.5" /> {d.status}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        {canManage && d.status === 'PENDING' && (
                          <>
                            <button
                              onClick={() => handleAction(d.id, 'verify')}
                              className="px-2.5 py-1 rounded-lg bg-[#DCFCE7] text-[#14532D] text-xs font-medium hover:bg-[#16A34A] hover:text-white transition"
                            >
                              Verify
                            </button>
                            <button
                              onClick={() => handleAction(d.id, 'reject')}
                              className="px-2.5 py-1 rounded-lg bg-red-50 text-[#DC2626] text-xs font-medium hover:bg-[#DC2626] hover:text-white transition"
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}
