import axios from 'axios'
import { defineStore } from 'pinia'
import type { Sensor, SensorType } from 'src/models'
import { ref } from 'vue'

export const useSensorStore = defineStore('sensorStore', () => {
  // API
  const apiUrlSensorType = 'http://localhost:3000/sensor-type'
  const apiUrlSensor = 'http://localhost:3000/sensor'

  const sensorsType = ref<SensorType[]>([])
  const sensors = ref<Sensor[]>([
    {
      patientID: '1',
      patientName: 'Tony Stark',
      id: '1',
      sensorType: null,
      sensorStatus: 'Active',
    },
    {
      patientID: '2',
      patientName: 'John Farmer',
      id: '2',
      sensorType: null,
      sensorStatus: 'Inactive',
    },
    {
      patientID: '2',
      patientName: 'John Farmer',
      id: '2',
      sensorType: null,
      sensorStatus: 'Inactive',
    },
    {
      patientID: '2',
      patientName: 'John Farmer',
      id: '2',
      sensorType: null,
      sensorStatus: 'Inactive',
    },
    {
      patientID: '2',
      patientName: 'John Farmer',
      id: '2',
      sensorType: null,
      sensorStatus: 'Inactive',
    },
    {
      patientID: '2',
      patientName: 'John Farmer',
      id: '2',
      sensorType: null,
      sensorStatus: 'Inactive',
    },
    {
      patientID: '2',
      patientName: 'John Farmer',
      id: '2',
      sensorType: null,
      sensorStatus: 'Active',
    },
    {
      patientID: '2',
      patientName: 'John Farmer',
      id: '2',
      sensorType: null,
      sensorStatus: 'Inactive',
    },
    {
      patientID: '2',
      patientName: 'John Farmer',
      id: '2',
      sensorType: null,
      sensorStatus: 'Inactive',
    },
    {
      patientID: '2',
      patientName: 'John Farmer',
      id: '2',
      sensorType: null,
      sensorStatus: 'Inactive',
    },
    {
      patientID: '2',
      patientName: 'John Farmer',
      id: '2',
      sensorType: null,
      sensorStatus: 'Inactive',
    },
    {
      patientID: '2',
      patientName: 'John Farmer',
      id: '2',
      sensorType: null,
      sensorStatus: 'Inactive',
    },
    {
      patientID: '2',
      patientName: 'John Farmer',
      id: '2',
      sensorType: null,
      sensorStatus: 'Inactive',
    },
    {
      patientID: '2',
      patientName: 'John Farmer',
      id: '2',
      sensorType: null,
      sensorStatus: 'Inactive',
    },
    {
      patientID: '4',
      patientName: 'John Farmer',
      id: '4',
      sensorType: null,
      sensorStatus: 'Inactive',
    },
    {
      patientID: '3',
      patientName: 'John Farmer',
      id: '3',
      sensorType: null,
      sensorStatus: 'Inactive',
    },
  ])

  async function getSensorType() {
    try {
      const response = await axios.get<SensorType[]>(apiUrlSensorType)
      sensorsType.value = response.data
    } catch (err) {
      console.error('Failed to Get SensorTypes', err)
    }
  }

  function getSensors() {
    return sensors.value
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
    getSensors,
    getSensorsDB,
    getSensorType,
  }
})
