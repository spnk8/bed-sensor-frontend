import { defineStore, acceptHMRUpdate } from 'pinia'
import { ref, computed } from 'vue'
import axios from 'axios'
import type { DepartmentDTO, DepartmentFormPayload, DepartmentMappingResponse } from 'src/models'
import { buildApiUrl, API_ENDPOINTS } from 'src/config/api'

export const useDepartmentStore = defineStore('department', () => {
  const departments = ref<DepartmentDTO[]>([])
  const currentDepartment = ref<DepartmentDTO | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const apiUrl = buildApiUrl(API_ENDPOINTS.DEPARTMENT_BUILDINGS)

  /** 🔧 ทำให้ข้อมูลเป็นรูป DepartmentDTO */
  function normalizeDepartment(item: DepartmentMappingResponse): DepartmentDTO {
    return {
      id: item.department?.id ?? item.department_id ?? 0,
      department_name: item.department?.name ?? '', // ✅ ให้ตรง backend
      departmentBuildings: [
        {
          id: item.id,
          building: { id: item.building?.id ?? 0, build_name: item.building?.build_name ?? '' },
          floor: { id: item.floor?.id ?? 0, floor_name: item.floor?.floor_name ?? '' },
        },
      ],
    }
  }

  const departmentCount = computed(() => departments.value.length)
  const hasDepartments = computed(() => departmentCount.value > 0)

  async function fetchDepartments(): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const res = await axios.get(apiUrl)
      const rawList: DepartmentMappingResponse[] = Array.isArray(res.data) ? res.data : []

      const deptMap = new Map<number, DepartmentDTO>()

      rawList.forEach((item) => {
        const deptId = item.department?.id ?? item.department_id
        if (!deptId) return

        if (!deptMap.has(deptId)) {
          deptMap.set(deptId, {
            id: deptId,
            department_name: item.department?.name ?? '',
            departmentBuildings: [],
          })
        }

        const dept = deptMap.get(deptId)!
        dept.departmentBuildings.push({
          id: item.id,
          building: { id: item.building?.id ?? 0, build_name: item.building?.build_name ?? '' },
          floor: { id: item.floor?.id ?? 0, floor_name: item.floor?.floor_name ?? '' },
        })
      })

      departments.value = Array.from(deptMap.values())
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
      // ✅ ใช้ /departments/:id แทน /department-buildings/:id
      const res = await axios.get<
        DepartmentMappingResponse & {
          departmentBuildings?: {
            id: number
            building: { id: number; build_name: string }
            floor: { id: number; floor_name: string }
          }[]
        }
      >(`${buildApiUrl(API_ENDPOINTS.DEPARTMENTS)}/${id}`)

      const dept = res.data

      const normalized: DepartmentDTO = {
        id: dept.department?.id ?? dept.department_id,
        department_name: dept.department?.name ?? '',
        departmentBuildings: (dept.departmentBuildings ?? []).map((db) => ({
          id: db.id,
          building: { id: db.building.id, build_name: db.building.build_name },
          floor: { id: db.floor.id, floor_name: db.floor.floor_name },
        })),
      }

      currentDepartment.value = normalized
      return normalized
    } catch (err) {
      error.value = err instanceof Error ? err.message : String(err)
      return null
    } finally {
      loading.value = false
    }
  }

  async function createDepartment(payload: DepartmentFormPayload): Promise<DepartmentDTO> {
    loading.value = true
    error.value = null
    try {
      const res = await axios.post(buildApiUrl(API_ENDPOINTS.DEPARTMENTS), payload)
      // backend return full department object พร้อม mapping
      return normalizeDepartment(res.data as DepartmentMappingResponse)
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
      const res = await axios.put(`${buildApiUrl(API_ENDPOINTS.DEPARTMENTS)}/${id}`, payload)
      return normalizeDepartment(res.data as DepartmentMappingResponse)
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
      await axios.delete(`${buildApiUrl(API_ENDPOINTS.DEPARTMENTS)}/${id}`)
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
