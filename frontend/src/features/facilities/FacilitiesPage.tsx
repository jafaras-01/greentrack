import { useEffect, useState, type FormEvent } from 'react'
import {
  MapPin,
  Search,
  Phone,
  CheckCircle2,
  AlertCircle,
  Plus,
  Pencil,
  Trash2,
  Download,
  X,
} from 'lucide-react'
import { apiRequest, ApiError } from '../../lib/api'
import { generateGreenTrackPdf } from '../../utils/pdfReport'
import { useAuth } from '../auth/AuthContext'
import { DashboardLayout } from '../dashboard/DashboardLayout'

interface FacilityRecord {
  id: number
  name: string
  type: string
  address: string
  latitude: string | number
  longitude: string | number
  phone?: string | null
  verification_status: string
  description?: string | null
}

const FACILITY_TYPES = [
  { value: '', label: 'Semua Fasilitas' },
  { value: 'BANK_SAMPAH', label: 'Bank Sampah' },
  { value: 'TPS_3R', label: 'TPS 3R' },
  { value: 'TPS', label: 'TPS' },
  { value: 'COMPOSTING_CENTER', label: 'Rumah Kompos' },
  { value: 'RECYCLING_CENTER', label: 'Recycling Center' },
]

export function FacilitiesPage() {
  const { user } = useAuth()
  const canManage = user?.role === 'ADMIN' || user?.role === 'WASTE_BANK'
  const isAdmin = user?.role === 'ADMIN'

  const [facilities, setFacilities] = useState<FacilityRecord[]>([])
  const [selected, setSelected] = useState<FacilityRecord | null>(null)
  const [search, setSearch] = useState('')
  const [type, setType] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  // Modal state (Create / Edit Facility)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingFacility, setEditingFacility] = useState<FacilityRecord | null>(null)
  const [fName, setFName] = useState('')
  const [fType, setFType] = useState('BANK_SAMPAH')
  const [fAddress, setFAddress] = useState('')
  const [fPhone, setFPhone] = useState('')
  const [fLat, setFLat] = useState('-7.2845')
  const [fLng, setFLng] = useState('112.7562')
  const [fDesc, setFDesc] = useState('')
  const [modalError, setModalError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function loadFacilities() {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      if (search.trim()) params.set('search', search.trim())
      if (type) params.set('type', type)
      const qs = params.toString() ? `?${params.toString()}` : ''
      const res = await apiRequest<FacilityRecord[]>(`/facilities${qs}`)
      setFacilities(res.data)
      if (res.data.length > 0) {
        setSelected((prev) => res.data.find((x) => x.id === prev?.id) ?? res.data[0])
      } else {
        setSelected(null)
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal memuat daftar fasilitas.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadFacilities()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type])

  function openCreateModal() {
    setEditingFacility(null)
    setFName('')
    setFType('BANK_SAMPAH')
    setFAddress('')
    setFPhone('')
    setFLat('-7.2845')
    setFLng('112.7562')
    setFDesc('')
    setModalError(null)
    setModalOpen(true)
  }

  function openEditModal(f: FacilityRecord) {
    setEditingFacility(f)
    setFName(f.name)
    setFType(f.type)
    setFAddress(f.address)
    setFPhone(f.phone ?? '')
    setFLat(String(f.latitude))
    setFLng(String(f.longitude))
    setFDesc(f.description ?? '')
    setModalError(null)
    setModalOpen(true)
  }

  async function handleSaveFacility(e: FormEvent) {
    e.preventDefault()
    if (fName.trim().length < 3) {
      setModalError('Nama fasilitas minimal 3 karakter.')
      return
    }
    if (fAddress.trim().length < 5) {
      setModalError('Alamat fasilitas minimal 5 karakter.')
      return
    }
    const latNum = Number(fLat)
    const lngNum = Number(fLng)
    if (Number.isNaN(latNum) || latNum < -90 || latNum > 90 || Number.isNaN(lngNum)) {
      setModalError('Koordinat latitude/longitude tidak valid.')
      return
    }

    setSaving(true)
    setModalError(null)
    try {
      const payload = {
        name: fName.trim(),
        type: fType,
        address: fAddress.trim(),
        phone: fPhone.trim() || null,
        latitude: latNum,
        longitude: lngNum,
        description: fDesc.trim() || null,
      }

      if (editingFacility) {
        await apiRequest(`/facilities/${editingFacility.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        })
        setMessage(`Fasilitas "${payload.name}" berhasil diperbarui.`)
      } else {
        await apiRequest('/facilities', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
        setMessage(`Fasilitas "${payload.name}" berhasil ditambahkan.`)
      }

      setModalOpen(false)
      await loadFacilities()
    } catch (err) {
      setModalError(err instanceof ApiError ? err.message : 'Gagal menyimpan fasilitas.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteFacility(f: FacilityRecord) {
    if (!window.confirm(`Hapus fasilitas "${f.name}"?`)) return
    try {
      await apiRequest(`/facilities/${f.id}`, { method: 'DELETE' })
      setMessage(`Fasilitas "${f.name}" berhasil dihapus.`)
      await loadFacilities()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal menghapus fasilitas.')
    }
  }

  function handleExportPdf() {
    generateGreenTrackPdf({
      filename: `Daftar-Fasilitas-Surabaya-${new Date().toISOString().slice(0, 10)}.pdf`,
      title: 'Daftar Fasilitas Pengelolaan Sampah & Bank Sampah Surabaya',
      subtitle: 'Direktori Lokasi Terverifikasi GreenTrack Surabaya',
      printedBy: `${user?.name ?? '-'} (${user?.role ?? '-'})`,
      summary: [
        { label: 'Total Lokasi Tercetak', value: `${facilities.length} fasilitas` },
        { label: 'Filter Kategori Aktif', value: type || 'Semua Kategori' },
      ],
      columns: ['Nama Fasilitas', 'Tipe', 'Alamat', 'Telepon', 'Status'],
      rows: facilities.map((f) => [
        f.name,
        f.type.replace('_', ' '),
        f.address,
        f.phone || '-',
        f.verification_status,
      ]),
    })
  }

  const mapLat = selected ? Number(selected.latitude) : -7.2845
  const mapLng = selected ? Number(selected.longitude) : 112.7562
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${mapLng - 0.03}%2C${mapLat - 0.02}%2C${mapLng + 0.03}%2C${mapLat + 0.02}&layer=mapnik&marker=${mapLat}%2C${mapLng}`

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A]">Recycling Center Locator</h1>
            <p className="text-sm text-[#64748B] mt-1">
              Cari, filter, dan lihat peta interaktif bank sampah, TPS 3R, serta rumah kompos di Surabaya.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canManage && (
              <button
                onClick={openCreateModal}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-medium transition"
              >
                <Plus className="w-4 h-4" />
                Tambah Fasilitas
              </button>
            )}
            <button
              onClick={handleExportPdf}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#16A34A] disabled:opacity-50 text-white text-sm font-medium transition"
            >
              <Download className="w-4 h-4" />
              Export PDF
            </button>
          </div>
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

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadFacilities()}
              placeholder="Cari nama bank sampah atau alamat di Surabaya..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
          >
            {FACILITY_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          <button
            onClick={loadFacilities}
            className="px-5 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-medium transition"
          >
            Cari
          </button>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Facility List */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-semibold text-sm text-[#0F172A]">Daftar Fasilitas</h2>
              <span className="text-xs text-[#64748B]">{facilities.length} lokasi</span>
            </div>

            {loading ? (
              <div className="p-6 text-center text-sm text-[#64748B]">Memuat fasilitas...</div>
            ) : facilities.length === 0 ? (
              <div className="p-6 text-center text-sm text-[#64748B]">
                Belum ada data fasilitas yang sesuai filter.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 max-h-[460px] overflow-y-auto">
                {facilities.map((f) => (
                  <div
                    key={f.id}
                    onClick={() => setSelected(f)}
                    className={`p-4 hover:bg-slate-50 transition cursor-pointer ${
                      selected?.id === f.id ? 'bg-[#DCFCE7]/40' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-sm text-[#0F172A]">{f.name}</p>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#14532D] font-medium shrink-0">
                        {f.type.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B] mt-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      {f.address}
                    </p>
                    {f.phone && (
                      <p className="text-xs text-[#64748B] mt-0.5 flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 shrink-0" />
                        {f.phone}
                      </p>
                    )}

                    {canManage && (
                      <div
                        className="flex items-center gap-2 mt-2.5 pt-2 border-t border-slate-100"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => openEditModal(f)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 text-xs font-medium text-[#0F172A] hover:border-[#16A34A]"
                        >
                          <Pencil className="w-3 h-3" />
                          Edit
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => handleDeleteFacility(f)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-red-200 text-xs font-medium text-[#DC2626] hover:bg-red-50"
                          >
                            <Trash2 className="w-3 h-3" />
                            Hapus
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Interactive Map (OpenStreetMap) */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-semibold text-sm text-[#0F172A]">
                {selected ? selected.name : 'Peta Surabaya (OpenStreetMap)'}
              </h2>
              {selected?.verification_status === 'VERIFIED' && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#16A34A]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Terverifikasi
                </span>
              )}
            </div>
            <iframe
              title="Peta Fasilitas Surabaya"
              src={osmEmbedUrl}
              className="w-full h-[460px] border-0"
              loading="lazy"
            />
          </div>
        </div>
      </div>

      {/* Create / Edit Facility Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-[#0F172A]">
                {editingFacility ? 'Edit Fasilitas' : 'Tambah Fasilitas Baru'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#DC2626]">
                {modalError}
              </div>
            )}

            <form onSubmit={handleSaveFacility} noValidate className="space-y-3.5">
              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1">
                  Nama Fasilitas <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  type="text"
                  value={fName}
                  onChange={(e) => setFName(e.target.value)}
                  placeholder="Bank Sampah Mawar RW 05"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1">
                  Jenis Fasilitas
                </label>
                <select
                  value={fType}
                  onChange={(e) => setFType(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {FACILITY_TYPES.filter((x) => x.value !== '').map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1">
                  Alamat Lengkap <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  type="text"
                  value={fAddress}
                  onChange={(e) => setFAddress(e.target.value)}
                  placeholder="Jl. Ketintang Baru No. 10, Surabaya"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#0F172A] mb-1">
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    value={fLat}
                    onChange={(e) => setFLat(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#0F172A] mb-1">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    value={fLng}
                    onChange={(e) => setFLng(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1">
                  Nomor Telepon
                </label>
                <input
                  type="text"
                  value={fPhone}
                  onChange={(e) => setFPhone(e.target.value)}
                  placeholder="031-5023456"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-[#64748B]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 text-white text-sm font-medium"
                >
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
