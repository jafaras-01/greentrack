import { useEffect, useState, type FormEvent } from 'react'
import { Truck, Calendar, MapPin, AlertCircle, CheckCircle2 } from 'lucide-react'
import { apiRequest, ApiError } from '../../lib/api'
import type { WasteCategory } from '../../types/waste'
import { DashboardLayout } from '../dashboard/DashboardLayout'

type PickupStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'ASSIGNED'
  | 'ON_THE_WAY'
  | 'COLLECTED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'REJECTED'

interface PickupRecord {
  id: number
  category_id: number
  estimated_weight: string | number
  actual_weight?: string | number | null
  pickup_address: string
  scheduled_at: string
  status: PickupStatus
  notes?: string | null
  category?: WasteCategory
}

const STEPS: PickupStatus[] = [
  'PENDING',
  'APPROVED',
  'ASSIGNED',
  'ON_THE_WAY',
  'COLLECTED',
  'COMPLETED',
]

function PickupStepper({ status }: { status: PickupStatus }) {
  if (status === 'CANCELLED' || status === 'REJECTED') {
    return (
      <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-[#DC2626]">
        {status}
      </span>
    )
  }
  const currentIdx = STEPS.indexOf(status)
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {STEPS.map((step, idx) => {
        const done = idx <= currentIdx
        return (
          <span
            key={step}
            className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
              done
                ? 'bg-[#DCFCE7] text-[#14532D]'
                : 'bg-slate-100 text-[#64748B]'
            }`}
          >
            {step.replace('_', ' ')}
          </span>
        )
      })}
    </div>
  )
}

export function PickupPage() {
  const [categories, setCategories] = useState<WasteCategory[]>([])
  const [pickups, setPickups] = useState<PickupRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const [categoryId, setCategoryId] = useState('')
  const [estimatedWeight, setEstimatedWeight] = useState('')
  const [pickupAddress, setPickupAddress] = useState('')
  const [scheduledAt, setScheduledAt] = useState('')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function loadData() {
    setLoading(true)
    setError(null)
    try {
      const [catRes, pickRes] = await Promise.all([
        apiRequest<WasteCategory[]>('/waste-categories'),
        apiRequest<PickupRecord[]>('/pickups'),
      ])
      setCategories(catRes.data)
      setPickups(pickRes.data)
      if (!categoryId && catRes.data.length > 0) {
        setCategoryId(String(catRes.data[0].id))
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal memuat data pickup.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    setMessage(null)

    try {
      await apiRequest<PickupRecord>('/pickups', {
        method: 'POST',
        body: JSON.stringify({
          category_id: Number(categoryId),
          estimated_weight: Number(estimatedWeight),
          pickup_address: pickupAddress,
          latitude: -7.2575,
          longitude: 112.7521,
          scheduled_at: scheduledAt,
          notes: notes.trim() || null,
        }),
      })

      setEstimatedWeight('')
      setPickupAddress('')
      setScheduledAt('')
      setNotes('')
      setMessage('Permintaan penjemputan berhasil dibuat dengan status PENDING.')
      await loadData()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal membuat permintaan pickup.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleCancel(id: number) {
    try {
      await apiRequest(`/pickups/${id}/cancel`, {
        method: 'PATCH',
        body: JSON.stringify({ reason: 'Dibatalkan oleh pengguna' }),
      })
      await loadData()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal membatalkan pickup.')
    }
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Waste Pickup & Tracking</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Ajukan jadwal penjemputan sampah di wilayah Surabaya dan pantau progresnya secara real-time.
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

        {/* Create Pickup Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
        >
          <h2 className="font-semibold text-base text-[#0F172A] flex items-center gap-2">
            <Truck className="w-4 h-4 text-[#16A34A]" />
            Ajukan Penjemputan Baru
          </h2>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Kategori Sampah
              </label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Estimasi Berat (kg)
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                required
                value={estimatedWeight}
                onChange={(e) => setEstimatedWeight(e.target.value)}
                placeholder="5.0"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Jadwal Penjemputan
              </label>
              <input
                type="datetime-local"
                required
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
              Alamat Penjemputan (Surabaya)
            </label>
            <input
              type="text"
              required
              value={pickupAddress}
              onChange={(e) => setPickupAddress(e.target.value)}
              placeholder="Jl. Raya Darmo No. 12, Wonokromo, Surabaya"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
              Catatan Tambahan (opsional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Pagar warna hijau, hubungi via WA saat tiba"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 text-white text-sm font-medium transition"
          >
            {submitting ? 'Mengirim...' : 'Buat Permintaan Pickup'}
          </button>
        </form>

        {/* Pickup History & Tracking */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-semibold text-base text-[#0F172A]">Daftar & Status Penjemputan</h2>
            <span className="text-xs text-[#64748B]">{pickups.length} permintaan</span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-[#64748B]">Memuat data pickup...</div>
          ) : pickups.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#64748B]">
              Belum ada permintaan penjemputan sampah.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {pickups.map((p) => (
                <div key={p.id} className="p-6 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#0F172A]">
                        #{p.id} • {p.category?.name ?? 'Sampah'} ({p.estimated_weight} kg)
                      </p>
                      <p className="text-xs text-[#64748B] flex items-center gap-1.5 mt-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {p.pickup_address}
                      </p>
                      <p className="text-xs text-[#64748B] flex items-center gap-1.5 mt-0.5">
                        <Calendar className="w-3.5 h-3.5" />
                        Jadwal: {new Date(p.scheduled_at).toLocaleString('id-ID')}
                      </p>
                    </div>

                    {(p.status === 'PENDING' || p.status === 'APPROVED') && (
                      <button
                        onClick={() => handleCancel(p.id)}
                        className="px-3 py-1.5 rounded-lg bg-red-50 text-[#DC2626] text-xs font-medium hover:bg-[#DC2626] hover:text-white transition"
                      >
                        Batalkan
                      </button>
                    )}
                  </div>

                  <PickupStepper status={p.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}
