import { defineStore } from 'pinia'
import axios from 'axios'

export interface Province {
  id: number
  prov_code: number
  prov_name: string
  prov_name_th: string
  hash: string
  remark: string
  geo_id: number
  created_at: string
  updated_at: string
}

export const useProvinceStore = defineStore('province', {
  state: () => ({
    provinces: [] as Province[],
    loading: false,
    error: null as string | null,
  }),

  actions: {
    async fetchProvinces() {
      this.loading = true
      this.error = null
      try {
        const response = await axios.get('http://localhost:3000/province')
        console.log('FETCHED PROVINCES:', response.data)
        this.provinces = response.data
      } catch (error: unknown) {
        if (error instanceof Error) {
          this.error = error.message
        } else {
          this.error = String(error)
        }
      }
    },
  },
})
