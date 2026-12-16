import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import {
  Upload,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  Trash2,
  Pencil,
  Search,
  Download,
  X,
} from 'lucide-react'
import { apiRequest, ApiError } from '../../lib/api'
import type { WasteCategory, WasteReport, VerificationStatus } from '../../types/waste'
import { generateGreenTrackPdf } from '../../utils/pdfReport'
import { useAuth } from '../auth/AuthContext'
import { DashboardLayout } from '../dashboard/DashboardLayout'

const MAX_FILE_BYTES = 5 * 1024 * 1024
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp']

function StatusBadge({ status }: { status: VerificationStatus }) {
  if (status === 'VERIFIED') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-[#DCFCE7] text-[#14532D]">
        <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
        Terverifikasi
      </span>
    )
  }
  if (status === 'REJECTED') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-red-50 text-[#DC2626]">
        <XCircle className="w-3.5 h-3.5" />
        Ditolak
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-[#F59E0B]">
      <Clock className="w-3.5 h-3.5" />
      Menunggu Verifikasi
    </span>
  )
}

export function WasteReportsPage() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'
  const canCreateReport = user?.role === 'USER'

  const [categories, setCategories] = useState<WasteCategory[]>([])
  const [reports, setReports] = useState<WasteReport[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [formMessage, setFormMessage] = useState<string | null>(null)

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')

  // Create form state + validation (for USER only)
  const [categoryId, setCategoryId] = useState('')
  const [estimatedWeight, setEstimatedWeight] = useState('')
  const [description, setDescription] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<{ weight?: string; description?: string }>({})
  const [submitting, setSubmitting] = useState(false)

  // Edit modal state
  const [editingReport, setEditingReport] = useState<WasteReport | null>(null)
  const [editCategoryId, setEditCategoryId] = useState('')
  const [editWeight, setEditWeight] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editError, setEditError] = useState<string | null>(null)
  const [savingEdit, setSavingEdit] = useState(false)

  async function loadData() {
    setLoading(true)
    setError(null)
    try {
      const [catRes, repRes] = await Promise.all([
        apiRequest<WasteCategory[]>('/waste-categories'),
        apiRequest<WasteReport[]>('/waste-reports'),
      ])
      setCategories(catRes.data)
      setReports(repRes.data)
      if (!categoryId && catRes.data.length > 0) {
        setCategoryId(String(catRes.data[0].id))
      }
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Gagal memuat data laporan sampah. Periksa koneksi server.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const filteredReports = useMemo(() => {
    return reports.filter((rep) => {
      const matchesStatus = !statusFilter || rep.verification_status === statusFilter
      const matchesCat = !categoryFilter || String(rep.category_id) === categoryFilter
      const q = searchQuery.trim().toLowerCase()
      const matchesSearch =
        !q ||
        (rep.description ?? '').toLowerCase().includes(q) ||
        (rep.category?.name ?? '').toLowerCase().includes(q) ||
        (rep.user?.name ?? '').toLowerCase().includes(q)
      return matchesStatus && matchesCat && matchesSearch
    })
  }, [reports, statusFilter, categoryFilter, searchQuery])

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!ALLOWED_MIME.includes(file.type)) {
      setError('Format gambar wajib JPG, PNG, atau WebP.')
      return
    }
    if (file.size > MAX_FILE_BYTES) {
      setError('Ukuran gambar maksimal 5 MB.')
      return
    }
    setError(null)
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  function validateCreate(): boolean {
    const errs: { weight?: string; description?: string } = {}
    const w = Number(estimatedWeight)
    if (!estimatedWeight || Number.isNaN(w) || w <= 0) {
      errs.weight = 'Berat sampah wajib diisi dan harus lebih dari 0 kg.'
    } else if (w > 10000) {
      errs.weight = 'Berat sampah maksimal 10.000 kg per laporan.'
    }
    if (description.trim().length > 1000) {
      errs.description = 'Catatan maksimal 1000 karakter.'
    }
    setFieldErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!validateCreate()) return
    setError(null)
    setFormMessage(null)
    setSubmitting(true)

    try {
      const formData = new FormData()
      formData.append('category_id', categoryId)
      formData.append('estimated_weight', estimatedWeight)
      if (description.trim()) formData.append('description', description.trim())
      if (imageFile) formData.append('image', imageFile)

      await apiRequest<WasteReport>('/waste-reports', {
        method: 'POST',
        body: formData,
      })

      setEstimatedWeight('')
      setDescription('')
      setImageFile(null)
      setImagePreview(null)
      setFieldErrors({})
      setFormMessage('Laporan sampah berhasil dikirim dan menunggu verifikasi Admin.')
      await loadData()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal mengirim laporan.')
    } finally {
      setSubmitting(false)
    }
  }

  function openEditModal(rep: WasteReport) {
    setEditingReport(rep)
    setEditCategoryId(String(rep.category_id))
    setEditWeight(String(rep.estimated_weight))
    setEditDescription(rep.description ?? '')
    setEditError(null)
  }

  async function handleSaveEdit(e: FormEvent) {
    e.preventDefault()
    if (!editingReport) return
    const w = Number(editWeight)
    if (!editWeight || Number.isNaN(w) || w <= 0 || w > 10000) {
      setEditError('Berat sampah harus antara 0.1 kg hingga 10.000 kg.')
      return
    }
    setSavingEdit(true)
    setEditError(null)
    try {
      await apiRequest<WasteReport>(`/waste-reports/${editingReport.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          category_id: Number(editCategoryId),
          estimated_weight: w,
          description: editDescription.trim() || null,
        }),
      })
      setEditingReport(null)
      setFormMessage(`Laporan #${editingReport.id} berhasil diperbarui.`)
      await loadData()
    } catch (err) {
      setEditError(err instanceof ApiError ? err.message : 'Gagal memperbarui laporan.')
    } finally {
      setSavingEdit(false)
    }
  }

  async function handleVerify(id: number, status: 'VERIFIED' | 'REJECTED') {
    try {
      await apiRequest(`/waste-reports/${id}/verify`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
      setFormMessage(
        status === 'VERIFIED'
          ? `Laporan #${id} telah diverifikasi (+5 Green Points diberikan ke warga).`
          : `Laporan #${id} telah ditolak.`
      )
      await loadData()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal memverifikasi laporan.')
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Yakin ingin menghapus laporan sampah ini?')) return
    try {
      await apiRequest(`/waste-reports/${id}`, { method: 'DELETE' })
      setFormMessage(`Laporan #${id} berhasil dihapus.`)
      await loadData()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal menghapus laporan.')
    }
  }

  function handleExportUserReportsPdf() {
    const totalWeight = filteredReports.reduce(
      (s, r) => s + Number(r.estimated_weight || 0),
      0
    )
    const verifiedCount = filteredReports.filter(
      (r) => r.verification_status === 'VERIFIED'
    ).length

    generateGreenTrackPdf({
      filename: `Laporan-Sampah-${(user?.name ?? 'Warga').replace(/\s+/g, '-')}-${new Date().toISOString().slice(0, 10)}.pdf`,
      title: 'Laporan Riwayat Pemilahan Sampah Warga',
      subtitle: `Periode s/d ${new Date().toLocaleDateString('id-ID')} • Kota Surabaya`,
      printedBy: user?.name ?? 'Warga GreenTrack',
      summary: [
        { label: 'Jumlah Laporan Tercetak', value: `${filteredReports.length} laporan` },
        { label: 'Laporan Terverifikasi', value: `${verifiedCount} laporan` },
        { label: 'Total Estimasi Berat Sampah', value: `${totalWeight.toFixed(2)} kg` },
      ],
      columns: ['Tanggal', 'Kategori', 'Berat (kg)', 'Catatan', 'Status'],
      rows: filteredReports.map((r, index) => [
        `${index + 1}. ${new Date(r.created_at).toLocaleDateString('id-ID')}`,
        r.category?.name ?? `#${r.category_id}`,
        `${r.estimated_weight} kg`,
        r.description || '-',
        r.verification_status === 'VERIFIED'
          ? 'Terverifikasi'
          : r.verification_status === 'REJECTED'
            ? 'Ditolak'
            : 'Menunggu Verifikasi',
      ]),
    })
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A]">
              {isAdmin ? 'Verifikasi Laporan Sampah' : 'Laporan Sampah'}
            </h1>
            <p className="text-sm text-[#64748B] mt-1">
              {isAdmin
                ? 'Tinjau dan verifikasi laporan pemilahan sampah yang dikirimkan oleh warga.'
                : 'Catat hasil pemilahan sampah Anda dari rumah. Laporan terverifikasi akan menambah saldo Green Points.'}
            </p>
          </div>

          {canCreateReport && (
            <button
              onClick={handleExportUserReportsPdf}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#16A34A] disabled:opacity-50 text-white text-sm font-medium transition shadow-sm"
            >
              <Download className="w-4 h-4" />
              Export Laporan PDF
            </button>
          )}
        </div>

        {error && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-[#DC2626]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {formMessage && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#DCFCE7] border border-[#16A34A]/30 text-sm text-[#14532D]">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#16A34A]" />
            <span>{formMessage}</span>
          </div>
        )}

        {/* Create Report Form — ONLY FOR CITIZEN (USER) */}
        {canCreateReport && (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
          >
            <h2 className="font-semibold text-base text-[#0F172A]">Kirim Laporan Sampah Baru</h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
                  Kategori Sampah <span className="text-[#DC2626]">*</span>
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#16A34A]/30 focus:border-[#16A34A]"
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
                  onChange={(e) => {
                    setEstimatedWeight(e.target.value)
                    if (fieldErrors.weight)
                      setFieldErrors((prev) => ({ ...prev, weight: undefined }))
                  }}
                  placeholder="contoh: 2.5"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
                    fieldErrors.weight
                      ? 'border-[#DC2626] focus:ring-red-200'
                      : 'border-slate-200 focus:ring-[#16A34A]/30 focus:border-[#16A34A]'
                  }`}
                />
                {fieldErrors.weight && (
                  <p className="text-xs text-[#DC2626] mt-1">{fieldErrors.weight}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Catatan / Deskripsi (opsional)
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Contoh: Botol plastik bersih sudah dipilah dari rumah"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#16A34A]/30 focus:border-[#16A34A]"
              />
              {fieldErrors.description && (
                <p className="text-xs text-[#DC2626] mt-1">{fieldErrors.description}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Foto Sampah (JPG/PNG/WebP, maks 5 MB)
              </label>
              <label className="flex items-center justify-center gap-2 px-4 py-5 rounded-xl border-2 border-dashed border-slate-200 hover:border-[#16A34A] cursor-pointer transition text-sm text-[#64748B]">
                <Upload className="w-4 h-4 text-[#16A34A]" />
                <span>{imageFile ? imageFile.name : 'Pilih atau unggah foto sampah'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              {imagePreview && (
                <img
                  src={imagePreview}
                  alt="Preview sampah"
                  className="mt-3 h-28 w-28 object-cover rounded-xl border border-slate-200"
                />
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 text-white text-sm font-medium transition"
            >
              {submitting ? 'Mengirim...' : 'Kirim Laporan'}
            </button>
          </form>
        )}

        {/* Search & Filter + Report Table */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-base text-[#0F172A]">
                {isAdmin ? 'Daftar Laporan Warga' : 'Riwayat Laporan Saya'}
              </h2>
              <p className="text-xs text-[#64748B]">
                Menampilkan {filteredReports.length} dari {reports.length} laporan
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isAdmin ? 'Cari pelapor / catatan...' : 'Cari catatan / kategori...'}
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
                <option value="PENDING">Menunggu Verifikasi</option>
                <option value="VERIFIED">Terverifikasi</option>
                <option value="REJECTED">Ditolak</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-[#64748B]">Memuat laporan...</div>
          ) : filteredReports.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#64748B]">
              Tidak ada laporan sampah yang sesuai filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F8FAFC] text-xs uppercase text-[#64748B] border-b border-slate-200">
                  <tr>
                    {isAdmin && <th className="px-5 py-3">Pelapor</th>}
                    <th className="px-5 py-3">Kategori & Catatan</th>
                    <th className="px-5 py-3">Berat</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Tanggal</th>
                    <th className="px-5 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredReports.map((rep) => (
                    <tr key={rep.id} className="hover:bg-slate-50/70">
                      {isAdmin && (
                        <td className="px-5 py-4">
                          <p className="font-medium text-[#0F172A]">
                            {rep.user?.name ?? `User #${rep.user_id}`}
                          </p>
                          {rep.user?.email && (
                            <p className="text-xs text-[#64748B]">{rep.user.email}</p>
                          )}
                        </td>
                      )}
                      <td className="px-5 py-4 font-medium text-[#0F172A]">
                        {rep.category?.name ?? `#${rep.category_id}`}
                        {rep.description && (
                          <p className="text-xs text-[#64748B] font-normal mt-0.5 line-clamp-1">
                            {rep.description}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4 font-medium">{rep.estimated_weight} kg</td>
                      <td className="px-5 py-4">
                        <StatusBadge status={rep.verification_status} />
                      </td>
                      <td className="px-5 py-4 text-[#64748B]">
                        {new Date(rep.created_at).toLocaleDateString('id-ID')}
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap space-x-1.5">
                        {isAdmin ? (
                          rep.verification_status === 'PENDING' ? (
                            <>
                              <button
                                onClick={() => handleVerify(rep.id, 'VERIFIED')}
                                className="px-3 py-1.5 rounded-lg bg-[#16A34A] text-white text-xs font-medium hover:bg-[#15803D] transition"
                              >
                                Terima
                              </button>
                              <button
                                onClick={() => handleVerify(rep.id, 'REJECTED')}
                                className="px-3 py-1.5 rounded-lg bg-red-50 text-[#DC2626] text-xs font-medium hover:bg-[#DC2626] hover:text-white transition"
                              >
                                Tolak
                              </button>
                            </>
                          ) : (
                            <span className="text-xs text-[#64748B]">Selesai diproses</span>
                          )
                        ) : rep.verification_status !== 'VERIFIED' ? (
                          <>
                            <button
                              onClick={() => openEditModal(rep)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-medium text-[#0F172A] hover:border-[#16A34A] hover:text-[#16A34A] transition"
                              title="Edit laporan"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(rep.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-200 text-xs font-medium text-[#DC2626] hover:bg-red-50 transition"
                              title="Hapus laporan"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Hapus
                            </button>
                          </>
                        ) : (
                          <span className="text-xs text-[#16A34A] font-medium">+5 pts</span>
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

      {/* Edit Modal (Citizen) */}
      {editingReport && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-[#0F172A]">
                Edit Laporan Sampah
              </h3>
              <button
                onClick={() => setEditingReport(null)}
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

            <form onSubmit={handleSaveEdit} noValidate className="space-y-4">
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
                  Catatan
                </label>
                <textarea
                  rows={2}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingReport(null)}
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
