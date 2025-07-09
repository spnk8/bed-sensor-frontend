import axios from 'axios'
import { defineStore } from 'pinia'
import type { Building } from 'src/models'
import { ref } from 'vue'

export const useBuildingStore = defineStore('buildingStore', () => {
  // API
  const apiUrlbuilding = 'http://localhost:3000/building'


  const buildings = ref<Building[]>([
    // {
    //   patientID: '1',
    //   patientName: 'Tony Stark',
    //   id: '1',
    //   buildingType: null,
    //   buildingStatus: 'Active',
    // },
    // {
    //   patientID: '2',
    //   patientName: 'John Farmer',
    //   id: '2',
    //   buildingType: null,
    //   buildingStatus: 'Inactive',
    // },
  ])

  async function addbuilding(newbuilding: Partial<Building>) {
    try {
      newbuilding.created_at = new Date()
      newbuilding.updated_at = new Date()
      const response = await axios.post<Building>(apiUrlbuilding, newbuilding)
      buildings.value.push(response.data)
      return response.data
    } catch (err) {
      console.error('❌ Error creating Building:', err)
    }
  }

  async function updatebuilding(updatebuilding: Partial<Building>) {
    try {
      updatebuilding.updated_at = new Date()
      const response = await axios.patch<Building>(apiUrlbuilding, updatebuilding)
      buildings.value.push(response.data)
      return response.data
    } catch (err) {
      console.error('❌ Error creating Building:', err)
    }
  }


  async function getbuildings() {
    try {
      const response = await axios.get<Building[]>(apiUrlbuilding)
      buildings.value = response.data
    } catch (err) {
      console.error('Failed to Get buildings', err)
    }
  }

  async function getbuildingsDB() {
    try {
      const response = await axios.get<Building[]>(apiUrlbuilding)
      buildings.value = response.data
    } catch (err) {
      console.error('Failed to Get buildings', err)
    }
  }
  async function getbuildingsBySiteId(id:number) {
    try {
      const response = await axios.get<Building[]>(apiUrlbuilding + `/site/${id}`)
      buildings.value = response.data
    } catch (err) {
      console.error('Failed to Get buildings', err)
    }
  }
  return {
    buildings,
    updatebuilding,
    getbuildings,
    getbuildingsDB,
    addbuilding,
    getbuildingsBySiteId
  }
})
