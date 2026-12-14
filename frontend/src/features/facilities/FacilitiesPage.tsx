import { useEffect, useState } from 'react'
import { MapPin, Search, Phone, CheckCircle2, AlertCircle } from 'lucide-react'
import { apiRequest, ApiError } from '../../lib/api'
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
  const [facilities, setFacilities] = useState<FacilityRecord[]>([])
  const [selected, setSelected] = useState<FacilityRecord | null>(null)
  const [search, setSearch] = useState('')
  const [type, setType] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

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
      if (res.data.length > 0 && !selected) {
        setSelected(res.data[0])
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

  const mapLat = selected ? Number(selected.latitude) : -7.2575
  const mapLng = selected ? Number(selected.longitude) : 112.7521
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${mapLng - 0.03}%2C${mapLat - 0.02}%2C${mapLng + 0.03}%2C${mapLat + 0.02}&layer=mapnik&marker=${mapLat}%2C${mapLng}`

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Recycling Center Locator</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Temukan bank sampah, TPS 3R, dan rumah kompos di Kota Surabaya.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-[#DC2626]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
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
                  <button
                    key={f.id}
                    onClick={() => setSelected(f)}
                    className={`w-full text-left p-4 hover:bg-slate-50 transition ${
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
                  </button>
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
    </DashboardLayout>
  )
}
