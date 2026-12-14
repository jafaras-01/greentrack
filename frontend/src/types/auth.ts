export type UserRole = 'USER' | 'COLLECTOR' | 'WASTE_BANK' | 'ADMIN'

export interface UserProfile {
  phone?: string | null
  avatar?: string | null
  address?: string | null
  city?: string
  district?: string | null
  latitude?: number | null
  longitude?: number | null
}

export interface AuthUser {
  id: number
  name: string
  email: string
  role: UserRole
  is_active: boolean
  profile?: UserProfile | null
  created_at?: string
}

export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
  errors?: Record<string, string[]>
  meta?: unknown
}
