// ----------------- departmentStore.ts -----------------
import { defineStore, acceptHMRUpdate } from 'pinia'
import { ref, computed } from 'vue'
import axios from 'axios'
import type { DepartmentDTO, DepartmentFormPayload } from 'src/models'

export const useDepartmentStore = defineStore('department', () => {
  const departments = ref<DepartmentDTO[]>([])
  const currentDepartment = ref<DepartmentDTO | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const apiUrl = '/api/department-building'

  // Computed
  const departmentCount = computed(() => departments.value.length)
  const hasDepartments = computed(() => departmentCount.value > 0)

  // Actions
  async function fetchDepartments(): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const res = await axios.get<DepartmentDTO[]>(apiUrl)
      departments.value = res.data
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : String(err)
    } finally {
      loading.value = false
    }
  }

  async function fetchDepartmentById(id: number): Promise<DepartmentDTO | null> {
    loading.value = true
    error.value = null
    try {
      const res = await axios.get<DepartmentDTO>(`${apiUrl}/${id}`)
      currentDepartment.value = res.data
      return res.data
    } catch {
      return null
    } finally {
      loading.value = false
    }
  }

  async function createDepartment(payload: DepartmentFormPayload): Promise<DepartmentDTO> {
    loading.value = true
    error.value = null
    try {
      const res = await axios.post<DepartmentDTO>(apiUrl, payload)
      departments.value.push(res.data)
      return res.data
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : String(err)
      throw err
    } finally {
      loading.value = false
    }
  }

  async function updateDepartment(
    id: number,
    payload: DepartmentFormPayload,
  ): Promise<DepartmentDTO> {
    loading.value = true
    error.value = null
    try {
      const res = await axios.patch<DepartmentDTO>(`${apiUrl}/${id}`, payload)
      const index = departments.value.findIndex((d) => d.id === id)
      if (index !== -1) departments.value.splice(index, 1, res.data)
      return res.data
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : String(err)
      throw err
    } finally {
      loading.value = false
    }
  }

  async function deleteDepartment(id: number): Promise<void> {
    loading.value = true
    error.value = null
    try {
      await axios.delete(`${apiUrl}/${id}`)
      departments.value = departments.value.filter((d) => d.id !== id)
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : String(err)
      throw err
    } finally {
      loading.value = false
    }
  }

  function clearError(): void {
    error.value = null
  }

  function resetStore(): void {
    departments.value = []
    currentDepartment.value = null
    loading.value = false
    error.value = null
  }

  return {
    departments,
    currentDepartment,
    loading,
    error,
    departmentCount,
    hasDepartments,
    fetchDepartments,
    fetchDepartmentById,
    createDepartment,
    updateDepartment,
    deleteDepartment,
    clearError,
    resetStore,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useDepartmentStore, import.meta.hot))
}
