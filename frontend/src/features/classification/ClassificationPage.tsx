import { useEffect, useState, type ChangeEvent } from 'react'
import {
  Camera,
  Upload,
  Sparkles,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Trash2,
} from 'lucide-react'
import { apiRequest, ApiError } from '../../lib/api'
import type { WasteCategory } from '../../types/waste'
import { DashboardLayout } from '../dashboard/DashboardLayout'

interface ClassificationRecord {
  id: number
  image_path: string
  predicted_category_id: number | null
  corrected_category_id: number | null
  confidence_score: string | number | null
  model_version: string | null
  classification_status: string
  created_at: string
  predicted_category?: WasteCategory | null
  corrected_category?: WasteCategory | null
}

const MAX_FILE_BYTES = 5 * 1024 * 1024
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp']

function ConfidenceIndicator({ score }: { score: number }) {
  const pct = Math.round(score * 100)
  if (pct >= 85) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#DCFCE7] text-[#14532D]">
        <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
        Keyakinan Tinggi ({pct}%)
      </span>
    )
  }
  if (pct >= 60) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-[#F59E0B]">
        <AlertTriangle className="w-3.5 h-3.5" />
        Perlu Pengecekan ({pct}%)
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-[#DC2626]">
      <AlertCircle className="w-3.5 h-3.5" />
      Keyakinan Rendah ({pct}%) — Pilih kategori manual
    </span>
  )
}

export function ClassificationPage() {
  const [categories, setCategories] = useState<WasteCategory[]>([])
  const [history, setHistory] = useState<ClassificationRecord[]>([])
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [result, setResult] = useState<ClassificationRecord | null>(null)
  const [correctionCategoryId, setCorrectionCategoryId] = useState('')
  const [savingCorrection, setSavingCorrection] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  async function loadInitial() {
    try {
      const [catRes, histRes] = await Promise.all([
        apiRequest<WasteCategory[]>('/waste-categories'),
        apiRequest<ClassificationRecord[]>('/classifications'),
      ])
      setCategories(catRes.data)
      setHistory(histRes.data)
      if (catRes.data.length > 0 && !correctionCategoryId) {
        setCorrectionCategoryId(String(catRes.data[0].id))
      }
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Gagal memuat riwayat klasifikasi.'
      )
    }
  }

  useEffect(() => {
    loadInitial()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleFileSelect(e: ChangeEvent<HTMLInputElement>) {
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
    setMessage(null)
    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  async function handleAnalyze() {
    if (!selectedFile) return
    setAnalyzing(true)
    setError(null)
    setMessage(null)

    try {
      const formData = new FormData()
      formData.append('image', selectedFile)
      const res = await apiRequest<ClassificationRecord>('/classifications', {
        method: 'POST',
        body: formData,
      })
      setResult(res.data)
      if (res.data.predicted_category_id) {
        setCorrectionCategoryId(String(res.data.predicted_category_id))
      }
      await loadInitial()
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Layanan AI sedang tidak tersedia. Silakan coba lagi atau pilih kategori manual.'
      )
    } finally {
      setAnalyzing(false)
    }
  }

  async function handleSaveCorrection() {
    if (!result || !correctionCategoryId) return
    setSavingCorrection(true)
    setError(null)
    try {
      const res = await apiRequest<ClassificationRecord>(
        `/classifications/${result.id}/correction`,
        {
          method: 'PATCH',
          body: JSON.stringify({ corrected_category_id: Number(correctionCategoryId) }),
        }
      )
      setResult(res.data)
      setMessage('Koreksi kategori berhasil disimpan.')
      await loadInitial()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal menyimpan koreksi.')
    } finally {
      setSavingCorrection(false)
    }
  }

  async function handleDelete(id: number) {
    try {
      await apiRequest(`/classifications/${id}`, { method: 'DELETE' })
      if (result?.id === id) setResult(null)
      await loadInitial()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal menghapus riwayat.')
    }
  }

  const activeCategory = result?.corrected_category ?? result?.predicted_category

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">AI Waste Classification</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Unggah foto sampah untuk mengenali kategorinya secara otomatis beserta panduan pemilahan.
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

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Upload Panel */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="font-semibold text-base text-[#0F172A] flex items-center gap-2">
              <Camera className="w-4 h-4 text-[#16A34A]" />
              Unggah Foto Sampah
            </h2>

            <label className="flex flex-col items-center justify-center gap-2 px-4 py-10 rounded-xl border-2 border-dashed border-slate-200 hover:border-[#16A34A] cursor-pointer transition text-center">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Preview klasifikasi"
                  className="max-h-56 rounded-xl object-contain"
                />
              ) : (
                <>
                  <Upload className="w-8 h-8 text-[#16A34A]" />
                  <p className="text-sm font-medium text-[#0F172A]">
                    Klik untuk pilih foto sampah
                  </p>
                  <p className="text-xs text-[#64748B]">JPG, PNG, atau WebP (maks 5 MB)</p>
                </>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileSelect}
                className="hidden"
              />
            </label>

            <button
              onClick={handleAnalyze}
              disabled={!selectedFile || analyzing}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 text-white text-sm font-medium transition"
            >
              <Sparkles className="w-4 h-4" />
              {analyzing ? 'Menganalisis gambar...' : 'Analisis dengan AI'}
            </button>
          </div>

          {/* Result Panel */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            <h2 className="font-semibold text-base text-[#0F172A]">Hasil Klasifikasi</h2>

            {!result ? (
              <div className="py-12 text-center text-sm text-[#64748B]">
                Unggah foto sampah dan klik <strong>Analisis dengan AI</strong> untuk melihat hasil prediksi dan panduan pengelolaan.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase text-[#64748B] font-medium">Kategori Terdeteksi</p>
                    <p className="text-2xl font-bold text-[#14532D] mt-0.5">
                      {activeCategory ? `${activeCategory.name} (${activeCategory.code})` : 'Belum ditentukan'}
                    </p>
                  </div>
                  {result.confidence_score !== null && (
                    <ConfidenceIndicator score={Number(result.confidence_score)} />
                  )}
                </div>

                {activeCategory?.disposal_guide && (
                  <div className="p-4 rounded-xl bg-[#DCFCE7]/50 border border-[#16A34A]/20">
                    <p className="text-xs font-semibold text-[#14532D] mb-1">
                      Panduan Pengelolaan
                    </p>
                    <p className="text-sm text-[#0F172A]">{activeCategory.disposal_guide}</p>
                  </div>
                )}

                {result.model_version && (
                  <p className="text-xs text-[#64748B]">
                    Model: <code className="font-mono">{result.model_version}</code>
                  </p>
                )}

                {/* Manual Correction */}
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <label className="block text-xs font-medium text-[#64748B]">
                    Hasil kurang tepat? Koreksi kategori secara manual:
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={correctionCategoryId}
                      onChange={(e) => setCorrectionCategoryId(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name} ({cat.code})
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={handleSaveCorrection}
                      disabled={savingCorrection}
                      className="px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#16A34A] disabled:opacity-60 text-white text-sm font-medium transition"
                    >
                      {savingCorrection ? 'Menyimpan...' : 'Simpan Koreksi'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* History */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-semibold text-base text-[#0F172A]">Riwayat Klasifikasi</h2>
            <span className="text-xs text-[#64748B]">{history.length} item</span>
          </div>

          {history.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#64748B]">
              Belum ada riwayat klasifikasi.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {history.map((item) => {
                const cat = item.corrected_category ?? item.predicted_category
                return (
                  <div
                    key={item.id}
                    className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-slate-50/70"
                  >
                    <div>
                      <p className="font-medium text-sm text-[#0F172A]">
                        {cat ? `${cat.name} (${cat.code})` : 'Belum diklasifikasi'}
                      </p>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        Status: {item.classification_status}
                        {item.confidence_score !== null &&
                          ` • Confidence ${Math.round(Number(item.confidence_score) * 100)}%`}
                        {' • '}
                        {new Date(item.created_at).toLocaleDateString('id-ID')}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-1.5 rounded-lg text-[#64748B] hover:text-[#DC2626] hover:bg-red-50 transition"
                      title="Hapus riwayat"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}
