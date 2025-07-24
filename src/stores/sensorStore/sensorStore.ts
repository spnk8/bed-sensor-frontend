import axios from 'axios'
import { defineStore } from 'pinia'
import type { PatientStatus, Sensor, SensorProfile, SensorTemplate, SensorType } from 'src/models'
import { ref } from 'vue'
import { API_ENDPOINTS, buildApiUrl } from 'src/config/api'

export const useSensorStore = defineStore('sensorStore', () => {
  // API URLs
  const apiUrlSensorType = buildApiUrl(API_ENDPOINTS.SENSOR_TYPES)
  const apiUrlSensor = buildApiUrl(API_ENDPOINTS.SENSORS)
  const apiUrlStatus = buildApiUrl(API_ENDPOINTS.SENSOR_STATUS)
  const apiUrlSensorProfile = buildApiUrl(API_ENDPOINTS.SENSOR_PROFILES)
  const apiUrlTemplate = buildApiUrl(API_ENDPOINTS.SENSOR_TEMPLATES)

  const sensorsType = ref<SensorType[]>([])
  const sensors = ref<Sensor[]>([])
  const selectedSensorType = ref<SensorType | null>(null)
  const templates = ref<SensorTemplate[]>([])

  async function addSensor(newSensor: Partial<Sensor>) {
    try {
      console.log('addNew')
      const response = await axios.post<Sensor>(apiUrlSensor, newSensor)
      return response.data
    } catch (err) {
      console.error('Error creating :', err)
    }
  }

  async function updateSensor(id: number, updateSensor: Partial<Sensor>) {
    try {
      console.log('Update')
      const response = await axios.patch<Sensor>(`${apiUrlSensor}/${id}`, updateSensor)
      return response.data
    } catch (err) {
      console.error('Error updating sensor:', err)
      throw err
    }
  }

  async function deleteSensor(id: number) {
    try {
      await axios.delete(`${apiUrlSensor}/${id}`)
      console.log(`✅ Sensor ${id} deleted`)
    } catch (err) {
      console.error(`Error deleting sensor ${id}:`, err)
    }
  }

  async function getSensorType() {
    try {
      const response = await axios.get<SensorType[]>(apiUrlSensorType)
      sensorsType.value = response.data
    } catch (err) {
      console.error('Failed to Get SensorTypes', err)
    }
  }

  async function refresh() {
    await getSensorType()
    await getSensors()
  }

  async function getSensors() {
    try {
      const response = await axios.get<Sensor[]>(apiUrlSensor)
      sensors.value = response.data
    } catch (err) {
      console.error('Failed to Get Sensor', err)
    }
  }

  async function getSensorById(id: number) {
    try {
      const response = await axios.get<Sensor>(`${apiUrlSensor}/${id}`)
      return response.data
    } catch (err) {
      console.error('Failed to Get Sensor', err)
    }
  }

  async function getSensorProfileBySensorID(id: number) {
    try {
      const response = await axios.get<SensorProfile>(`${apiUrlSensorProfile}/bySensor/${id}`)
      return response.data
    } catch (err) {
      console.error('Failed to Get Sensor', err)
    }
  }

  async function updateSensorProfile(id: number, updateSensorProfile: SensorProfile) {
    try {
      console.log('Sensor Profile Updated:', updateSensorProfile)
      const response = await axios.patch<SensorProfile>(
        `${apiUrlSensorProfile}/${id}`,
        updateSensorProfile,
      )
      return response.data
    } catch (err) {
      console.error('Error creating:', err)
    }
  }

  // Set Status ที่แสดงของ Patient
  async function addStatus(newStatus: PatientStatus) {
    try {
      const response = await axios.post<PatientStatus>(apiUrlStatus, newStatus)
      return response.data
    } catch (err) {
      console.error('Error creating:', err)
    }
  }

  async function updateStatus(updateStatus: PatientStatus) {
    try {
      const response = await axios.patch<PatientStatus>(apiUrlStatus, updateStatus)
      return response.data
    } catch (err) {
      console.error('Error creating:', err)
    }
  }

  async function deleteStatus(id: number) {
    try {
      await axios.delete(`${apiUrlStatus}/${id}`)
      console.log(`Status ${id} deleted`)
      await getSensors()
    } catch (err) {
      console.error(`Error deleting status ${id}:`, err)
    }
  }

  // Add Template
  function addTemplate(newTemplate: { name: string; sensorType_Id: number | null }) {
    console.log(newTemplate)
  }

  function applyTemplate(template: SensorTemplate) {
    console.log('Applying Template:', template)
  }

  async function getTemplates() {
    try {
      const response = await axios.get(apiUrlTemplate)
      templates.value = response.data
    } catch (err) {
      console.error('Failed to Get Templates', err)
    }
  }

  return {
    sensors,
    sensorsType,
    selectedSensorType,
    templates,
    refresh,
    applyTemplate,
    updateSensor,
    getSensors,
    getSensorType,
    getSensorById,
    getSensorProfileBySensorID,
    updateSensorProfile,
    addSensor,
    deleteSensor,
    deleteStatus,
    addStatus,
    updateStatus,
    addTemplate,
    getTemplates,
  }
})
