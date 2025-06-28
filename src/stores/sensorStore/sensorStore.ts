import axios from 'axios'
import { defineStore } from 'pinia'
import type { Sensor, SensorType } from 'src/models'
import { ref } from 'vue'

export const useSensorStore = defineStore('sensorStore', () => {
  // API
  const apiUrlSensorType = 'http://localhost:3000/sensor-type'
  const apiUrlSensor = 'http://localhost:3000/sensors'

  const sensorsType = ref<SensorType[]>([])
  const sensors = ref<Sensor[]>([])

  async function addSensor(newSensor: Partial<Sensor>) {
    try {
      console.log(newSensor.sensorType_Id)
      const response = await axios.post<Sensor>(apiUrlSensor, newSensor)
      return response.data
    } catch (err) {
      console.error('❌ Error creating patient:', err)
    }
  }

  async function updateSensor(updateSensor: Partial<Sensor>) {
    try {
      updateSensor.updated_date = new Date()
      const response = await axios.patch<Sensor>(apiUrlSensor, updateSensor)
      return response.data
    } catch (err) {
      console.error('❌ Error creating patient:', err)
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

  return {
    sensors,
    sensorsType,
    updateSensor,
    getSensors,
    getSensorType,
    addSensor,
    deleteSensor,
  }
})
