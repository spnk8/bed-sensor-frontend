import axios from 'axios'
import { defineStore, acceptHMRUpdate } from 'pinia'
import { ref, computed } from 'vue'
import { API_ENDPOINTS, buildApiUrl } from 'src/config/api'
import type { Sensor, SensorProfile, SensorTemplate, SensorType, SensorStatus } from 'src/models'

export const useSensorStore = defineStore('sensor', () => {
  // ========================================
  // STATE
  // ========================================
  const sensors = ref<Sensor[]>([])
  const sensorsType = ref<SensorType[]>([])
  const selectedSensorType = ref<SensorType | null>(null)
  const templates = ref<SensorTemplate[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const selectedSensor = ref<Sensor | null>(null)

  // ========================================
  // API CONFIGURATION
  // ========================================
  const apiUrlSensorType = buildApiUrl(API_ENDPOINTS.SENSOR_TYPES)
  const apiUrlSensor = buildApiUrl(API_ENDPOINTS.SENSORS)
  const apiUrlStatus = buildApiUrl(API_ENDPOINTS.SENSOR_STATUS)
  const apiUrlSensorProfile = buildApiUrl(API_ENDPOINTS.SENSOR_PROFILES)
  const apiUrlTemplate = buildApiUrl(API_ENDPOINTS.SENSOR_TEMPLATES)

  // ========================================
  // COMPUTED
  // ========================================
  const sensorCount = computed(() => sensors.value.length)
  const hasSensors = computed(() => sensors.value.length > 0)
  const templateCount = computed(() => templates.value.length)

  // ========================================
  // ACTIONS - CRUD Operations
  // ========================================

  // CREATE Sensor
  async function addSensor(newSensor: Partial<Sensor>): Promise<Sensor | null> {
    try {
      loading.value = true
      error.value = null

      const response = await axios.post<Sensor>(apiUrlSensor, newSensor)
      sensors.value.push(response.data)

      return response.data
    } catch {
      error.value = 'Failed to create sensor'
      return null
    } finally {
      loading.value = false
    }
  }

  // UPDATE Sensor
  async function updateSensor(id: number, updateSensor: Partial<Sensor>): Promise<boolean> {
    try {
      loading.value = true
      error.value = null

      const response = await axios.put<Sensor>(`${apiUrlSensor}/${id}`, updateSensor)

      // Update in local state
      const index = sensors.value.findIndex((sensor) => sensor.id === id)
      if (index !== -1) {
        sensors.value[index] = response.data
      }

      return true
    } catch {
      error.value = 'Failed to update sensor'
      return false
    } finally {
      loading.value = false
    }
  }

  // Unpair Patient from Sensor
  async function unPairPatient(sensorId: number): Promise<boolean> {
    try {
      loading.value = true
      error.value = null
      const sensor = sensors.value.find((s) => s.id === sensorId)
      if (!sensor) {
        error.value = 'Sensor not found'
        return false
      }
      // Update sensor to unpair
      sensor.patientId = null
      sensor.patient = null
      const response = await axios.put<Sensor>(`${apiUrlSensor}/${sensorId}`, sensor)
      return response.data ? true : false
    } catch {
      error.value = 'Failed to delete sensor'
      return false
    } finally {
      loading.value = false
    }
  }

  // DELETE Sensor
  async function deleteSensor(id: number): Promise<boolean> {
    try {
      loading.value = true
      error.value = null

      await axios.delete(`${apiUrlSensor}/${id}`)

      // Remove from local state
      sensors.value = sensors.value.filter((sensor) => sensor.id !== id)

      return true
    } catch {
      error.value = 'Failed to delete sensor'
      return false
    } finally {
      loading.value = false
    }
  }

  // FETCH Sensor Types
  async function getSensorsType(): Promise<void> {
    try {
      loading.value = true
      error.value = null

      const response = await axios.get<SensorType[]>(apiUrlSensorType)
      sensorsType.value = response.data
    } catch {
      error.value = 'Failed to fetch sensor types'
    } finally {
      loading.value = false
    }
  }

  // FETCH Sensors
  async function getSensors(): Promise<void> {
    try {
      loading.value = true
      error.value = null

      const response = await axios.get<Sensor[]>(apiUrlSensor)
      sensors.value = response.data
    } catch {
      error.value = 'Failed to fetch sensors'
    } finally {
      loading.value = false
    }
  }

  // FETCH Sensor By ID
  async function getSensorById(id: number): Promise<Sensor | null> {
    try {
      loading.value = true
      error.value = null

      const response = await axios.get<Sensor>(`${apiUrlSensor}/${id}`)
      return response.data
    } catch {
      error.value = 'Failed to fetch sensor'
      return null
    } finally {
      loading.value = false
    }
  }

  // FETCH Sensor Status
  async function getSensorStatus(): Promise<SensorStatus[]> {
    try {
      loading.value = true
      error.value = null

      const response = await axios.get<SensorStatus[]>(apiUrlStatus)
      return response.data
    } catch {
      error.value = 'Failed to fetch sensor status'
      return []
    } finally {
      loading.value = false
    }
  }

  // UPDATE Sensor Profile
  async function updateSensorProfile(
    id: number,
    updateSensorProfile: Partial<SensorProfile>,
  ): Promise<boolean> {
    try {
      loading.value = true
      error.value = null

      await axios.put<SensorProfile>(`${apiUrlSensorProfile}/${id}`, updateSensorProfile)

      return true
    } catch {
      error.value = 'Failed to update sensor profile'
      return false
    } finally {
      loading.value = false
    }
  }

  // CREATE Status
  async function createStatus(
    newStatus: Record<string, unknown>,
  ): Promise<Record<string, unknown> | null> {
    try {
      loading.value = true
      error.value = null

      const response = await axios.post(apiUrlStatus, newStatus)
      return response.data
    } catch {
      error.value = 'Failed to create status'
      return null
    } finally {
      loading.value = false
    }
  }

  // CREATE Sensor Status
  async function createSensorStatus(
    newSensorStatus: Record<string, unknown>,
  ): Promise<Record<string, unknown> | null> {
    try {
      loading.value = true
      error.value = null

      const response = await axios.post(apiUrlStatus, newSensorStatus)
      return response.data
    } catch {
      error.value = 'Failed to create sensor status'
      return null
    } finally {
      loading.value = false
    }
  }

  // DELETE Status
  async function deleteStatus(id: number): Promise<boolean> {
    try {
      loading.value = true
      error.value = null

      await axios.delete(`${apiUrlStatus}/${id}`)

      return true
    } catch {
      error.value = 'Failed to delete status'
      return false
    } finally {
      loading.value = false
    }
  }

  // Template Management
  async function addTemplate(newTemplate: Partial<SensorTemplate>): Promise<boolean> {
    try {
      loading.value = true
      error.value = null

      const response = await axios.post<SensorTemplate>(apiUrlTemplate, newTemplate)
      templates.value.push(response.data)

      return true
    } catch {
      error.value = 'Failed to add template'
      return false
    } finally {
      loading.value = false
    }
  }

  function applyTemplate(): void {
    // Clear selected sensor type
    selectedSensorType.value = null

    // Apply template logic would go here
    // For now, just clear the selection
  }

  async function getTemplates(): Promise<void> {
    try {
      loading.value = true
      error.value = null

      const response = await axios.get<SensorTemplate[]>(apiUrlTemplate)
      templates.value = response.data
    } catch {
      error.value = 'Failed to fetch templates'
    } finally {
      loading.value = false
    }
  }

  // ========================================
  // UTILITY FUNCTIONS
  // ========================================
  function getSensorByIdSync(id: number): Sensor | undefined {
    return sensors.value.find((sensor) => sensor.id === id)
  }

  function getSensorName(id: number): string {
    const sensor = getSensorByIdSync(id)
    return sensor?.name || 'Unknown Sensor'
  }

  // Additional methods for compatibility
  async function getSensorProfileBySensorID(sensorId: number): Promise<SensorProfile | null> {
    try {
      loading.value = true
      error.value = null
      const response = await axios.get<SensorProfile>(`${apiUrlSensorProfile}/sensor/${sensorId}`)
      return response.data
    } catch {
      error.value = 'Failed to fetch sensor profile'
      return null
    } finally {
      loading.value = false
    }
  }

  async function addStatus(
    newStatus: Record<string, unknown>,
  ): Promise<Record<string, unknown> | null> {
    // Alias for createStatus for backward compatibility
    return createStatus(newStatus)
  }

  async function refresh(): Promise<void> {
    await Promise.all([getSensorsType(), getSensors()])
  }

  function clearError(): void {
    error.value = null
  }

  function resetStore(): void {
    sensors.value = []
    sensorsType.value = []
    selectedSensorType.value = null
    templates.value = []
    loading.value = false
    error.value = null
  }

  // ========================================
  // BACKWARD COMPATIBILITY (Legacy methods)
  // ========================================
  const getSensorType = getSensorsType

  // ========================================
  // RETURN (PUBLIC API)
  // ========================================
  return {
    // State
    sensors,
    selectedSensor,
    sensorsType,
    selectedSensorType,
    templates,
    loading,
    error,

    // Computed
    sensorCount,
    hasSensors,
    templateCount,

    // Actions
    addSensor,
    updateSensor,
    deleteSensor,
    getSensorsType,
    getSensors,
    getSensorById,
    getSensorStatus,
    updateSensorProfile,
    createStatus,
    createSensorStatus,
    deleteStatus,
    addTemplate,
    applyTemplate,
    getTemplates,

    // Utils
    getSensorByIdSync,
    getSensorName,
    getSensorProfileBySensorID,
    addStatus,
    refresh,
    unPairPatient,
    clearError,
    resetStore,

    // Legacy compatibility
    getSensorType,
  }
})

// HMR Support
if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useSensorStore, import.meta.hot))
}
