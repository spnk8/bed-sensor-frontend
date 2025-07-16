import { defineStore } from 'pinia'
import axios from 'axios'

export interface Floor {
  id: number
  floor_name: string
  floor_name_th: string
  remark?: string
  build_id: number
}

export const useFloorStore = defineStore('floor', {
  state: () => ({
    floors: [] as Floor[],
    loading: false,
    error: null as string | null,
  }),

  actions: {
    async fetchFloors() {
      this.loading = true
      this.error = null
      try {
        const res = await axios.get<Floor[]>('/api/floors')
        this.floors = res.data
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

    async createFloor(payload: Omit<Floor, 'id'>) {
      this.loading = true
      this.error = null
      try {
        const res = await axios.post<Floor>('/api/floors', payload)
        this.floors.push(res.data)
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
  },
})
