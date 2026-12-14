import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import {
  Upload,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  Trash2,
} from 'lucide-react'
import { apiRequest, ApiError } from '../../lib/api'
import type { WasteCategory, WasteReport, VerificationStatus } from '../../types/waste'
import { useAuth } from '../auth/AuthContext'
import { DashboardLayout } from '../dashboard/DashboardLayout'

const MAX_FILE_BYTES = 5 * 1024 * 1024
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp']

function StatusBadge({ status }: { status: VerificationStatus }) {
  if (status === 'VERIFIED') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-[#DCFCE7] text-[#14532D]">
        <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
        Verified
      </span>
    )
  }
  if (status === 'REJECTED') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-red-50 text-[#DC2626]">
        <XCircle className="w-3.5 h-3.5" />
        Rejected
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-[#F59E0B]">
      <Clock className="w-3.5 h-3.5" />
      Pending
    </span>
  )
}

export function WasteReportsPage() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'

  const [categories, setCategories] = useState<WasteCategory[]>([])
  const [reports, setReports] = useState<WasteReport[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Form state
  const [categoryId, setCategoryId] = useState('')
  const [estimatedWeight, setEstimatedWeight] = useState('')
  const [description, setDescription] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [formMessage, setFormMessage] = useState<string | null>(null)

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

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!ALLOWED_MIME.includes(file.type)) {
      setError('Format gambar harus JPG, PNG, atau WebP.')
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

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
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
      setFormMessage('Laporan sampah berhasil dikirim dengan status PENDING.')
      await loadData()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal mengirim laporan.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleVerify(id: number, status: 'VERIFIED' | 'REJECTED') {
    try {
      await apiRequest(`/waste-reports/${id}/verify`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
      await loadData()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal memverifikasi laporan.')
    }
  }

  async function handleDelete(id: number) {
    try {
      await apiRequest(`/waste-reports/${id}`, { method: 'DELETE' })
      await loadData()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal menghapus laporan.')
    }
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Waste Reports</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Catat aktivitas pemilahan sampah Anda. Laporan terverifikasi akan dihitung ke statistik kontribusi.
          </p>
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

        {/* Create Report Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
        >
          <h2 className="font-semibold text-base text-[#0F172A]">Buat Laporan Sampah Baru</h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Kategori Sampah
              </label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#16A34A]/30 focus:border-[#16A34A]"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name} ({cat.code})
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
                placeholder="contoh: 2.5"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#16A34A]/30 focus:border-[#16A34A]"
              />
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
          </div>

          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
              Foto Sampah (JPG/PNG/WebP, maks 5 MB)
            </label>
            <label className="flex items-center justify-center gap-2 px-4 py-6 rounded-xl border-2 border-dashed border-slate-200 hover:border-[#16A34A] cursor-pointer transition text-sm text-[#64748B]">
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
                className="mt-3 h-32 w-32 object-cover rounded-xl border border-slate-200"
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

        {/* Report History */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-semibold text-base text-[#0F172A]">Riwayat Laporan</h2>
            <span className="text-xs text-[#64748B]">{reports.length} laporan</span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-[#64748B]">Memuat laporan...</div>
          ) : reports.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#64748B]">
              Belum ada laporan sampah. Buat laporan pertamamu di atas.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F8FAFC] text-xs uppercase text-[#64748B] border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3">Kategori</th>
                    <th className="px-6 py-3">Estimasi Berat</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Tanggal</th>
                    <th className="px-6 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reports.map((rep) => (
                    <tr key={rep.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-4 font-medium text-[#0F172A]">
                        {rep.category?.name ?? `#${rep.category_id}`}
                        {rep.description && (
                          <p className="text-xs text-[#64748B] font-normal mt-0.5 line-clamp-1">
                            {rep.description}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4">{rep.estimated_weight} kg</td>
                      <td className="px-6 py-4">
                        <StatusBadge status={rep.verification_status} />
                      </td>
                      <td className="px-6 py-4 text-[#64748B]">
                        {new Date(rep.created_at).toLocaleDateString('id-ID')}
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        {isAdmin && rep.verification_status === 'PENDING' && (
                          <>
                            <button
                              onClick={() => handleVerify(rep.id, 'VERIFIED')}
                              className="px-2.5 py-1 rounded-lg bg-[#DCFCE7] text-[#14532D] text-xs font-medium hover:bg-[#16A34A] hover:text-white transition"
                            >
                              Verify
                            </button>
                            <button
                              onClick={() => handleVerify(rep.id, 'REJECTED')}
                              className="px-2.5 py-1 rounded-lg bg-red-50 text-[#DC2626] text-xs font-medium hover:bg-[#DC2626] hover:text-white transition"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {rep.verification_status !== 'VERIFIED' && (
                          <button
                            onClick={() => handleDelete(rep.id)}
                            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#DC2626] hover:bg-red-50 transition"
                            title="Hapus laporan"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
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
