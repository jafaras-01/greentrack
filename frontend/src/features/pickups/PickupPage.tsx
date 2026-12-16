import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  Truck,
  Calendar,
  MapPin,
  AlertCircle,
  CheckCircle2,
  Pencil,
  Trash2,
  Search,
  Download,
  X,
} from 'lucide-react'
import { apiRequest, ApiError } from '../../lib/api'
import type { WasteCategory } from '../../types/waste'
import { generateGreenTrackPdf } from '../../utils/pdfReport'
import { useAuth } from '../auth/AuthContext'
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

function toDatetimeLocalValue(isoString: string): string {
  const d = new Date(isoString)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`
}

export function PickupPage() {
  const { user } = useAuth()
  const canUpdateStatus = user?.role === 'ADMIN' || user?.role === 'COLLECTOR'

  const [categories, setCategories] = useState<WasteCategory[]>([])
  const [pickups, setPickups] = useState<PickupRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')

  // Create form + validation
  const [categoryId, setCategoryId] = useState('')
  const [estimatedWeight, setEstimatedWeight] = useState('')
  const [pickupAddress, setPickupAddress] = useState('')
  const [scheduledAt, setScheduledAt] = useState('')
  const [notes, setNotes] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)

  // Edit modal
  const [editingPickup, setEditingPickup] = useState<PickupRecord | null>(null)
  const [editCategoryId, setEditCategoryId] = useState('')
  const [editWeight, setEditWeight] = useState('')
  const [editAddress, setEditAddress] = useState('')
  const [editScheduledAt, setEditScheduledAt] = useState('')
  const [editNotes, setEditNotes] = useState('')
  const [editError, setEditError] = useState<string | null>(null)
  const [savingEdit, setSavingEdit] = useState(false)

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

  const filteredPickups = useMemo(() => {
    return pickups.filter((p) => {
      const matchesStatus = !statusFilter || p.status === statusFilter
      const matchesCat = !categoryFilter || String(p.category_id) === categoryFilter
      const q = searchQuery.trim().toLowerCase()
      const matchesSearch =
        !q ||
        p.pickup_address.toLowerCase().includes(q) ||
        (p.notes ?? '').toLowerCase().includes(q) ||
        (p.category?.name ?? '').toLowerCase().includes(q)
      return matchesStatus && matchesCat && matchesSearch
    })
  }, [pickups, statusFilter, categoryFilter, searchQuery])

  function validateCreate(): boolean {
    const errs: Record<string, string> = {}
    const w = Number(estimatedWeight)
    if (!estimatedWeight || Number.isNaN(w) || w <= 0) {
      errs.weight = 'Estimasi berat wajib diisi (> 0 kg).'
    }
    if (pickupAddress.trim().length < 5) {
      errs.address = 'Alamat penjemputan minimal 5 karakter.'
    }
    if (!scheduledAt) {
      errs.schedule = 'Jadwal penjemputan wajib dipilih.'
    } else if (new Date(scheduledAt).getTime() < Date.now() - 60_000) {
      errs.schedule = 'Jadwal penjemputan tidak boleh di masa lalu.'
    }
    setFieldErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!validateCreate()) return
    setSubmitting(true)
    setError(null)
    setMessage(null)

    try {
      await apiRequest<PickupRecord>('/pickups', {
        method: 'POST',
        body: JSON.stringify({
          category_id: Number(categoryId),
          estimated_weight: Number(estimatedWeight),
          pickup_address: pickupAddress.trim(),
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
      setFieldErrors({})
      setMessage('Permintaan penjemputan berhasil dibuat dengan status PENDING.')
      await loadData()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal membuat permintaan pickup.')
    } finally {
      setSubmitting(false)
    }
  }

  function openEditModal(p: PickupRecord) {
    setEditingPickup(p)
    setEditCategoryId(String(p.category_id))
    setEditWeight(String(p.estimated_weight))
    setEditAddress(p.pickup_address)
    setEditScheduledAt(toDatetimeLocalValue(p.scheduled_at))
    setEditNotes(p.notes ?? '')
    setEditError(null)
  }

  async function handleSaveEdit(e: FormEvent) {
    e.preventDefault()
    if (!editingPickup) return
    const w = Number(editWeight)
    if (!editWeight || Number.isNaN(w) || w <= 0) {
      setEditError('Estimasi berat harus lebih dari 0 kg.')
      return
    }
    if (editAddress.trim().length < 5) {
      setEditError('Alamat penjemputan minimal 5 karakter.')
      return
    }
    if (!editScheduledAt) {
      setEditError('Jadwal penjemputan wajib diisi.')
      return
    }

    setSavingEdit(true)
    setEditError(null)
    try {
      await apiRequest(`/pickups/${editingPickup.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          category_id: Number(editCategoryId),
          estimated_weight: w,
          pickup_address: editAddress.trim(),
          scheduled_at: editScheduledAt,
          notes: editNotes.trim() || null,
        }),
      })
      setEditingPickup(null)
      setMessage(`Data pickup #${editingPickup.id} berhasil diperbarui.`)
      await loadData()
    } catch (err) {
      setEditError(err instanceof ApiError ? err.message : 'Gagal memperbarui pickup.')
    } finally {
      setSavingEdit(false)
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Yakin ingin menghapus data penjemputan ini?')) return
    try {
      await apiRequest(`/pickups/${id}`, { method: 'DELETE' })
      setMessage(`Data pickup #${id} berhasil dihapus.`)
      await loadData()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal menghapus pickup.')
    }
  }

  async function handleCancel(id: number) {
    try {
      await apiRequest(`/pickups/${id}/cancel`, {
        method: 'PATCH',
        body: JSON.stringify({ reason: 'Dibatalkan oleh pengguna' }),
      })
      setMessage(`Pickup #${id} dibatalkan.`)
      await loadData()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal membatalkan pickup.')
    }
  }

  async function handleStatusUpdate(id: number, status: PickupStatus, weight?: number) {
    try {
      await apiRequest(`/pickups/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, actual_weight: weight }),
      })
      setMessage(`Status pickup #${id} diperbarui menjadi ${status}.`)
      await loadData()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal mengubah status pickup.')
    }
  }

  function handleExportPdf() {
    const totalEst = filteredPickups.reduce(
      (s, p) => s + Number(p.actual_weight ?? p.estimated_weight ?? 0),
      0
    )
    const completed = filteredPickups.filter((p) => p.status === 'COMPLETED').length

    generateGreenTrackPdf({
      filename: `Laporan-Pickup-GreenTrack-${new Date().toISOString().slice(0, 10)}.pdf`,
      title: 'Laporan Penjemputan Sampah (Waste Pickup & Tracking)',
      subtitle: 'Rekapitulasi Jadwal dan Status Penjemputan Sampah Surabaya',
      printedBy: `${user?.name ?? '-'} (${user?.role ?? '-'})`,
      summary: [
        { label: 'Total Permintaan Pickup', value: `${filteredPickups.length} permintaan` },
        { label: 'Pickup Selesai (COMPLETED)', value: `${completed} permintaan` },
        { label: 'Total Volume Sampah', value: `${totalEst.toFixed(2)} kg` },
      ],
      columns: ['ID', 'Kategori', 'Berat (kg)', 'Alamat Penjemputan', 'Jadwal', 'Status'],
      rows: filteredPickups.map((p) => [
        `#${p.id}`,
        p.category?.name ?? '-',
        `${p.actual_weight ?? p.estimated_weight} kg`,
        p.pickup_address,
        new Date(p.scheduled_at).toLocaleString('id-ID'),
        p.status,
      ]),
    })
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A]">
              Waste Pickup & Tracking (CRUD)
            </h1>
            <p className="text-sm text-[#64748B] mt-1">
              Ajukan, edit, hapus, filter, dan cetak laporan PDF jadwal penjemputan sampah Surabaya.
            </p>
          </div>

          <button
            onClick={handleExportPdf}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#16A34A] disabled:opacity-50 text-white text-sm font-medium transition shadow-sm"
          >
            <Download className="w-4 h-4" />
            Export PDF Pickup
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

        {/* Create Pickup Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
        >
          <h2 className="font-semibold text-base text-[#0F172A] flex items-center gap-2">
            <Truck className="w-4 h-4 text-[#16A34A]" />
            Ajukan Penjemputan Baru
          </h2>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Kategori Sampah <span className="text-[#DC2626]">*</span>
              </label>
              <select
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
                Estimasi Berat (kg) <span className="text-[#DC2626]">*</span>
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={estimatedWeight}
                onChange={(e) => setEstimatedWeight(e.target.value)}
                placeholder="5.0"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${
                  fieldErrors.weight ? 'border-[#DC2626]' : 'border-slate-200'
                }`}
              />
              {fieldErrors.weight && (
                <p className="text-xs text-[#DC2626] mt-1">{fieldErrors.weight}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Jadwal Penjemputan <span className="text-[#DC2626]">*</span>
              </label>
              <input
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${
                  fieldErrors.schedule ? 'border-[#DC2626]' : 'border-slate-200'
                }`}
              />
              {fieldErrors.schedule && (
                <p className="text-xs text-[#DC2626] mt-1">{fieldErrors.schedule}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
              Alamat Penjemputan (Surabaya) <span className="text-[#DC2626]">*</span>
            </label>
            <input
              type="text"
              value={pickupAddress}
              onChange={(e) => setPickupAddress(e.target.value)}
              placeholder="Jl. Raya Darmo No. 12, Wonokromo, Surabaya"
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${
                fieldErrors.address ? 'border-[#DC2626]' : 'border-slate-200'
              }`}
            />
            {fieldErrors.address && (
              <p className="text-xs text-[#DC2626] mt-1">{fieldErrors.address}</p>
            )}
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

        {/* Search & Filter + Pickup List */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-base text-[#0F172A]">Daftar & Status Penjemputan</h2>
              <p className="text-xs text-[#64748B]">
                Menampilkan {filteredPickups.length} dari {pickups.length} permintaan
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari alamat / catatan..."
                  className="pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs w-full sm:w-52"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              >
                <option value="">Semua Kategori</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={String(cat.id)}>
                    {cat.name}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              >
                <option value="">Semua Status</option>
                <option value="PENDING">PENDING</option>
                <option value="APPROVED">APPROVED</option>
                <option value="ON_THE_WAY">ON THE WAY</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-[#64748B]">Memuat data pickup...</div>
          ) : filteredPickups.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#64748B]">
              Tidak ada jadwal penjemputan yang sesuai filter.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredPickups.map((p) => (
                <div key={p.id} className="p-6 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#0F172A]">
                        #{p.id} • {p.category?.name ?? 'Sampah'} (
                        {p.actual_weight ?? p.estimated_weight} kg)
                      </p>
                      <p className="text-xs text-[#64748B] flex items-center gap-1.5 mt-1">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        {p.pickup_address}
                      </p>
                      <p className="text-xs text-[#64748B] flex items-center gap-1.5 mt-0.5">
                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                        Jadwal: {new Date(p.scheduled_at).toLocaleString('id-ID')}
                      </p>
                      {p.notes && (
                        <p className="text-xs text-[#64748B] mt-0.5 italic">
                          Catatan: {p.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {canUpdateStatus && p.status === 'PENDING' && (
                        <button
                          onClick={() => handleStatusUpdate(p.id, 'APPROVED')}
                          className="px-2.5 py-1.5 rounded-lg bg-[#DCFCE7] text-[#14532D] text-xs font-medium hover:bg-[#16A34A] hover:text-white transition"
                        >
                          Approve
                        </button>
                      )}
                      {canUpdateStatus &&
                        ['APPROVED', 'ASSIGNED', 'ON_THE_WAY', 'COLLECTED'].includes(p.status) && (
                          <button
                            onClick={() =>
                              handleStatusUpdate(
                                p.id,
                                'COMPLETED',
                                Number(p.estimated_weight)
                              )
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-[#16A34A] text-white text-xs font-medium hover:bg-[#15803D] transition"
                          >
                            Selesaikan (+20 pts)
                          </button>
                        )}

                      {(user?.role === 'ADMIN' ||
                        p.status === 'PENDING' ||
                        p.status === 'APPROVED') && (
                        <button
                          onClick={() => openEditModal(p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-[#0F172A] hover:border-[#16A34A] hover:text-[#16A34A] transition"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                      )}

                      {(p.status === 'PENDING' || p.status === 'APPROVED') && (
                        <button
                          onClick={() => handleCancel(p.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-50 text-[#F59E0B] text-xs font-medium hover:bg-amber-100 transition"
                        >
                          Batalkan
                        </button>
                      )}

                      <button
                        onClick={() => handleDelete(p.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 text-xs font-medium text-[#DC2626] hover:bg-red-50 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus
                      </button>
                    </div>
                  </div>

                  <PickupStepper status={p.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit Pickup Modal */}
      {editingPickup && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-[#0F172A]">
                Edit Penjemputan #{editingPickup.id}
              </h3>
              <button
                onClick={() => setEditingPickup(null)}
                className="p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {editError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#DC2626]">
                {editError}
              </div>
            )}

            <form onSubmit={handleSaveEdit} noValidate className="space-y-3.5">
              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1">
                  Kategori Sampah
                </label>
                <select
                  value={editCategoryId}
                  onChange={(e) => setEditCategoryId(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1">
                  Estimasi Berat (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={editWeight}
                  onChange={(e) => setEditWeight(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1">
                  Alamat Penjemputan
                </label>
                <input
                  type="text"
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1">
                  Jadwal Penjemputan
                </label>
                <input
                  type="datetime-local"
                  value={editScheduledAt}
                  onChange={(e) => setEditScheduledAt(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1">
                  Catatan
                </label>
                <input
                  type="text"
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingPickup(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-[#64748B]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-4 py-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 text-white text-sm font-medium"
                >
                  {savingEdit ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
