import axios from 'axios'
import { defineStore } from 'pinia'
import type { PatientStatus, Sensor, SensorProfile, SensorType } from 'src/models'
import { ref } from 'vue'

export const useSensorStore = defineStore('sensorStore', () => {
  // API
  const apiUrlSensorType = 'http://localhost:3000/sensor-type'
  const apiUrlSensor = 'http://localhost:3000/sensors'
  const apiUrlStatus = 'http://localhost:3000/master-status'
  const apiUrlSensorProfile = 'http://localhost:3000/sensor-profile'

  const sensorsType = ref<SensorType[]>([])
  const sensors = ref<Sensor[]>([])
  const templates = ref([])

  async function addSensor(newSensor: Partial<Sensor>) {
    try {
      console.log('addNew')
      const response = await axios.post<Sensor>(apiUrlSensor, newSensor)
      return response.data
    } catch (err) {
      console.error('❌ Error creating :', err)
    }
  }

  async function updateSensor(id: number, updateSensor: Partial<Sensor>) {
    try {
      console.log('Update')
      const response = await axios.patch<Sensor>(`${apiUrlSensor}/${id}`, updateSensor)
      return response.data
    } catch (err) {
      console.error('❌ Error updating sensor:', err)
      throw err
    }
  }

  async function deleteSensor(id: number) {
    try {
      await axios.delete(`${apiUrlSensor}/${id}`)
      console.log(`✅ Sensor ${id} deleted`)
      await getSensors()
    } catch (err) {
      console.error(`❌ Error deleting sensor ${id}:`, err)
    }
  }

  async function getSensorType() {
    try {
      const response = await axios.get<SensorType[]>(apiUrlSensorType)
      sensorsType.value = response.data
      console.log(sensorsType)
    } catch (err) {
      console.error('Failed to Get SensorTypes', err)
    }
  }

  async function getSensors() {
    try {
      const response = await axios.get<Sensor[]>(apiUrlSensor)
      sensors.value = response.data
    } catch (err) {
      console.error('Failed to Get SensorTypes', err)
    }
  }

  async function getSensorById(id: number) {
    try {
      const response = await axios.get<Sensor>(`${apiUrlSensor}/${id}`)
      return response.data
    } catch (err) {
      console.error('Failed to Get SensorTypes', err)
    }
  }

  async function getSensorProfileById(id: number) {
    try {
      const response = await axios.get<SensorProfile>(`${apiUrlSensorProfile}/${id}`)
      return response.data
    } catch (err) {
      console.error('Failed to Get SensorTypes', err)
    }
  }

  // Set Status ที่แสดงของ Patient
  async function addStatus(newStatus: PatientStatus) {
    try {
      const response = await axios.post<PatientStatus>(apiUrlStatus, newStatus)
      return response.data
    } catch (err) {
      console.error('❌ Error creating:', err)
    }
  }

  async function updateStatus(updateStatus: PatientStatus) {
    try {
      const response = await axios.patch<PatientStatus>(apiUrlStatus, updateStatus)
      return response.data
    } catch (err) {
      console.error('❌ Error creating:', err)
    }
  }

  async function deleteStatus(id: number) {
    try {
      await axios.delete(`${apiUrlStatus}/${id}`)
      console.log(`✅ Status ${id} deleted`)
      await getSensors()
    } catch (err) {
      console.error(`❌ Error deleting status ${id}:`, err)
    }
  }

  return {
    sensors,
    sensorsType,
    templates,
    updateSensor,
    getSensors,
    getSensorType,
    getSensorById,
    getSensorProfileById,
    addSensor,
    deleteSensor,
    deleteStatus,
    addStatus,
    updateStatus,
  }
})
