import axios from 'axios'
import { defineStore } from 'pinia'
import type { Floor } from 'src/models'
import { ref } from 'vue'

export const useFloorStore = defineStore('floorStore', () => {
  // API
  const apiUrlfloor = 'http://localhost:3000/floors'


  const floors = ref<Floor[]>([
    // {
    //   floorID: '1',
    //   floorName: 'Tony Stark',
    //   id: '1',
    //   floorType: null,
    //   floorStatus: 'Active',
    // },
    // {
    //   floorID: '2',
    //   floorName: 'John Farmer',
    //   id: '2',
    //   floorType: null,
    //   floorStatus: 'Inactive',
    // },
  ])

  async function addfloor(newfloor: Partial<Floor>) {
    try {
      newfloor.created_at = new Date()
      newfloor.updated_at = new Date()
      const response = await axios.post<Floor>(apiUrlfloor, newfloor)
      floors.value.push(response.data)
      return response.data
    } catch (err) {
      console.error('❌ Error creating floor:', err)
    }
  }

  async function updatefloor(updatefloor: Partial<Floor>) {
    try {
      updatefloor.updated_at = new Date()
      const response = await axios.patch<Floor>(apiUrlfloor, updatefloor)
      floors.value.push(response.data)
      return response.data
    } catch (err) {
      console.error('❌ Error creating floor:', err)
    }
  }


  async function getfloors() {
    try {
      const response = await axios.get<Floor[]>(apiUrlfloor)
      floors.value = response.data
    } catch (err) {
      console.error('Failed to Get floorTypes', err)
    }
  }

  async function getfloorsDB() {
    try {
      const response = await axios.get<Floor[]>(apiUrlfloor)
      floors.value = response.data
    } catch (err) {
      console.error('Failed to Get floors', err)
    }
  }

  return {
    floors,
    updatefloor,
    getfloors,
    getfloorsDB,
    addfloor,
  }
})
