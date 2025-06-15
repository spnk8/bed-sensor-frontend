import axios from 'axios'
import { defineStore } from 'pinia'
import type { Sensor, SensorType } from 'src/models'
import { ref } from 'vue'

export const useSensorStore = defineStore('sensorStore', () => {
  // API
  const apiUrlSensorType = 'http://localhost:3000/sensor-type'
  const apiUrlSensor = 'http://localhost:3000/sensors'

  const sensorsType = ref<SensorType[]>([])
  const sensors = ref<Sensor[]>([
    // {
    //   patientID: '1',
    //   patientName: 'Tony Stark',
    //   id: '1',
    //   sensorType: null,
    //   sensorStatus: 'Active',
    // },
    // {
    //   patientID: '2',
    //   patientName: 'John Farmer',
    //   id: '2',
    //   sensorType: null,
    //   sensorStatus: 'Inactive',
    // },
  ])

  async function addSensor(newSensor: Partial<Sensor>) {
    try {
      newSensor.created_date = new Date()
      newSensor.updated_date = new Date()
      const response = await axios.post<Sensor>(apiUrlSensor, newSensor)
      sensors.value.push(response.data)
      return response.data
    } catch (err) {
      console.error('❌ Error creating patient:', err)
    }
  }

  async function updateSensor(updateSensor: Partial<Sensor>) {
    try {
      updateSensor.updated_date = new Date()
      const response = await axios.patch<Sensor>(apiUrlSensor, updateSensor)
      sensors.value.push(response.data)
      return response.data
    } catch (err) {
      console.error('❌ Error creating patient:', err)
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

  async function getSensorsDB() {
    try {
      const response = await axios.get<Sensor[]>(apiUrlSensor)
      sensors.value = response.data
    } catch (err) {
      console.error('Failed to Get Sensors', err)
    }
  }

  return {
    sensors,
    sensorsType,
    updateSensor,
    getSensors,
    getSensorsDB,
    getSensorType,
    addSensor,
  }
})
