export interface Site {
  id: string
  name: string
  remark?: string
  code: string
  active: boolean
  sites_type_id: number
  created_at?: string
  updated_at?: string
}

export interface SiteType {
  id: number
  name: string
  remark?: string
  active: boolean
  created_at?: string
  updated_at?: string
}
export interface Province {
  id: number
  name: string
}
