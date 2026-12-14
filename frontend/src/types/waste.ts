export interface WasteCategory {
  id: number
  code: string
  name: string
  description?: string | null
  disposal_guide?: string | null
}

export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED'

export interface WasteReport {
  id: number
  user_id: number
  category_id: number
  estimated_weight: string | number
  image_path?: string | null
  description?: string | null
  latitude?: string | number | null
  longitude?: string | number | null
  verification_status: VerificationStatus
  created_at: string
  category?: WasteCategory
  user?: {
    id: number
    name: string
    email: string
  }
}
