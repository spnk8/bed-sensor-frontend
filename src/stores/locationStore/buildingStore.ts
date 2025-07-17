import { defineStore } from 'pinia'
import axios from 'axios'

export interface Building {
  id: number
  build_name: string
  lat: number
  lng: number
  sites_id: number
  global_id: number
}

export const useBuildingStore = defineStore('building', {
  state: () => ({
    buildings: [] as Building[],
    loading: false,
    error: null as string | null,
  }),

  actions: {
    async fetchBuildings() {
      this.loading = true
      this.error = null
      try {
        const res = await axios.get<Building[]>('/api/buildings')
        this.buildings = res.data
      } catch (err: unknown) {
        if (err instanceof Error) {
          this.error = err.message
        } else {
          this.error = String(err)
        }
      } finally {
        this.loading = false
      }
    },

    async createBuilding(payload: Omit<Building, 'id'>) {
      this.loading = true
      this.error = null
      try {
        const res = await axios.post<Building>('/api/buildings', payload)
        this.buildings.push(res.data)
        return res.data
      } catch (err: unknown) {
        if (err instanceof Error) {
          this.error = err.message
          throw err
        } else {
          this.error = String(err)
          throw new Error(this.error)
        }
      } finally {
        this.loading = false
      }
    },

    async getbuildingsBySiteId(siteId: number) {
      this.loading = true
      this.error = null
      try {
        const res = await axios.get<Building[]>(`/api/buildings/site/${siteId}`)
        this.buildings = res.data
      } catch (err: unknown) {
        if (err instanceof Error) {
          this.error = err.message
        } else {
          this.error = String(err)
        }
      } finally {
        this.loading = false
      }
    },
  },
})
