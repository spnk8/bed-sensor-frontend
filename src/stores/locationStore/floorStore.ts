// stores/floorStore.ts
import { defineStore } from 'pinia'
import { ref } from 'vue'
import axios from 'axios'

export interface Floor {
  id: number
  floor_name: string
  floor_name_th: string
  remark?: string
  build_id: number
}

export const useFloorStore = defineStore('floor', () => {
  const floors = ref<Floor[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const fetchFloors = async () => {
    loading.value = true
    error.value = null
    try {
      const res = await axios.get<Floor[]>('/api/floors')
      floors.value = res.data
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : String(err)
    } finally {
      loading.value = false
    }
  }

  const createFloor = async (payload: Omit<Floor, 'id'>) => {
    loading.value = true
    error.value = null
    try {
      const res = await axios.post<Floor>('/api/floors', payload)
      floors.value.push(res.data)
      return res.data
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : String(err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const updateFloor = async (id: number, payload: Partial<Omit<Floor, 'id'>>) => {
    loading.value = true
    error.value = null
    try {
      const res = await axios.patch<Floor>(`/api/floors/${id}`, payload)
      const index = floors.value.findIndex((f) => f.id === id)
      if (index !== -1) {
        floors.value[index] = res.data
      }
      return res.data
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : String(err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const deleteFloor = async (id: number) => {
    loading.value = true
    error.value = null
    try {
      await axios.delete(`/api/floors/${id}`)
      floors.value = floors.value.filter((f) => f.id !== id)
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : String(err)
      throw err
    } finally {
      loading.value = false
    }
  }

  return {
    floors,
    loading,
    error,
    fetchFloors,
    createFloor,
    updateFloor,
    deleteFloor,
  }
})
