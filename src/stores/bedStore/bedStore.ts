import { defineStore } from 'pinia'
import { ref } from 'vue'
import axios, { type AxiosError } from 'axios'
import { API_ENDPOINTS, buildApiUrl } from 'src/config/api'
import type { Bed } from 'src/models'

export const useBedStore = defineStore('bed', () => {
  const beds = ref<Bed[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  // helper function flatten bed
  const flattenBed = (bed: Bed) => ({
    ...bed,
    department_name: bed.departmentBuilding?.department?.name || '-',
    building_name: bed.departmentBuilding?.building?.build_name || '-',
    floor_name: bed.departmentBuilding?.floor?.floor_name || '-',
  })

  const fetchBeds = async () => {
    loading.value = true
    error.value = null
    try {
      const res = await axios.get(buildApiUrl(API_ENDPOINTS.BEDS))
      beds.value = res.data.map(flattenBed)
    } catch (err: unknown) {
      const axiosErr = err as AxiosError
      error.value = axiosErr.message || 'Failed to fetch beds'
    } finally {
      loading.value = false
    }
  }

  const fetchBedById = async (id: number) => {
    loading.value = true
    error.value = null
    try {
      const res = await axios.get(buildApiUrl(`${API_ENDPOINTS.BEDS}/${id}`))
      return flattenBed(res.data as Bed)
    } catch (err: unknown) {
      const axiosErr = err as AxiosError
      error.value = axiosErr.message || 'Failed to fetch bed'
      return null
    } finally {
      loading.value = false
    }
  }

  const createBed = async (payload: Partial<Bed>) => {
    try {
      const res = await axios.post(buildApiUrl(API_ENDPOINTS.BEDS), payload)
      beds.value.push(flattenBed(res.data))
    } catch (err: unknown) {
      const axiosErr = err as AxiosError
      error.value = axiosErr.message || 'Failed to create bed'
    }
  }

  const updateBed = async (id: number, payload: Partial<Bed>) => {
    try {
      const res = await axios.patch(buildApiUrl(`${API_ENDPOINTS.BEDS}/${id}`), payload)
      const idx = beds.value.findIndex((b) => b.bed_id === id)
      if (idx !== -1) beds.value[idx] = flattenBed(res.data)
    } catch (err: unknown) {
      const axiosErr = err as AxiosError
      error.value = axiosErr.message || 'Failed to update bed'
    }
  }

  const deleteBed = async (id: number) => {
    try {
      await axios.delete(buildApiUrl(`${API_ENDPOINTS.BEDS}/${id}`))
      beds.value = beds.value.filter((b) => b.bed_id !== id)
    } catch (err: unknown) {
      const axiosErr = err as AxiosError
      error.value = axiosErr.message || 'Failed to delete bed'
    }
  }

  return {
    beds,
    loading,
    error,
    fetchBeds,
    fetchBedById,
    createBed,
    updateBed,
    deleteBed,
  }
})
