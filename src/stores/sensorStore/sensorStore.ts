import { defineStore } from 'pinia'
import type { Sensor } from 'src/models'
import { ref } from 'vue'

export const useSensorStore = defineStore('sensorStore', () => {
  const sensors = ref<Sensor[]>([
    {
      patientID: '1',
      patientName: 'Tony Stark',
      id: '1',
      sensorType: 'bedsensor',
      sensorStatus: 'Active',
    },
    {
      patientID: '2',
      patientName: 'John Farmer',
      id: '2',
      sensorType: 'bedsensor',
      sensorStatus: 'Inactive',
    },
    {
      patientID: '2',
      patientName: 'John Farmer',
      id: '2',
      sensorType: 'bedsensor',
      sensorStatus: 'Inactive',
    },
    {
      patientID: '2',
      patientName: 'John Farmer',
      id: '2',
      sensorType: 'bedsensor',
      sensorStatus: 'Inactive',
    },
    {
      patientID: '2',
      patientName: 'John Farmer',
      id: '2',
      sensorType: 'bedsensor',
      sensorStatus: 'Inactive',
    },
    {
      patientID: '2',
      patientName: 'John Farmer',
      id: '2',
      sensorType: 'bedsensor',
      sensorStatus: 'Inactive',
    },
    {
      patientID: '2',
      patientName: 'John Farmer',
      id: '2',
      sensorType: 'bedsensor',
      sensorStatus: 'Active',
    },
    {
      patientID: '2',
      patientName: 'John Farmer',
      id: '2',
      sensorType: 'bedsensor',
      sensorStatus: 'Inactive',
    },
    {
      patientID: '2',
      patientName: 'John Farmer',
      id: '2',
      sensorType: 'bedsensor',
      sensorStatus: 'Inactive',
    },
    {
      patientID: '2',
      patientName: 'John Farmer',
      id: '2',
      sensorType: 'bedsensor',
      sensorStatus: 'Inactive',
    },
    {
      patientID: '2',
      patientName: 'John Farmer',
      id: '2',
      sensorType: 'bedsensor',
      sensorStatus: 'Inactive',
    },
    {
      patientID: '2',
      patientName: 'John Farmer',
      id: '2',
      sensorType: 'bedsensor',
      sensorStatus: 'Inactive',
    },
    {
      patientID: '2',
      patientName: 'John Farmer',
      id: '2',
      sensorType: 'bedsensor',
      sensorStatus: 'Inactive',
    },
    {
      patientID: '2',
      patientName: 'John Farmer',
      id: '2',
      sensorType: 'bedsensor',
      sensorStatus: 'Inactive',
    },
    {
      patientID: '4',
      patientName: 'John Farmer',
      id: '4',
      sensorType: 'bedsensor',
      sensorStatus: 'Inactive',
    },
    {
      patientID: '3',
      patientName: 'John Farmer',
      id: '3',
      sensorType: 'bedsensor',
      sensorStatus: 'Inactive',
    },
  ])

  function getSensors() {
    return sensors.value
  }

  return {
    getSensors,
  }
})
