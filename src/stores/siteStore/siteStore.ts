import axios from 'axios'
import { defineStore } from 'pinia'
import type { site } from 'src/models'
import { ref } from 'vue'

export const useSiteStore = defineStore('siteStore', () => {
  // API
  const apiUrlsite = 'http://localhost:3000/sites'


  const sites = ref<site[]>([
    // {
    //   siteID: '1',
    //   siteName: 'Tony Stark',
    //   id: '1',
    //   siteType: null,
    //   siteStatus: 'Active',
    // },
    // {
    //   siteID: '2',
    //   siteName: 'John Farmer',
    //   id: '2',
    //   siteType: null,
    //   siteStatus: 'Inactive',
    // },
  ])

  async function addsite(newsite: Partial<site>) {
    try {
      newsite.created_at = new Date()
      newsite.updated_at = new Date()
      const response = await axios.post<site>(apiUrlsite, newsite)
      sites.value.push(response.data)
      return response.data
    } catch (err) {
      console.error('❌ Error creating site:', err)
    }
  }

  async function updatesite(updatesite: Partial<site>) {
    try {
      updatesite.updated_at = new Date()
      const response = await axios.patch<site>(apiUrlsite, updatesite)
      sites.value.push(response.data)
      return response.data
    } catch (err) {
      console.error('❌ Error creating site:', err)
    }
  }


  async function getsites() {
    try {
      const response = await axios.get<site[]>(apiUrlsite)
      sites.value = response.data
    } catch (err) {
      console.error('Failed to Get siteTypes', err)
    }
  }

  async function getsitesDB() {
    try {
      const response = await axios.get<site[]>(apiUrlsite)
      sites.value = response.data
    } catch (err) {
      console.error('Failed to Get sites', err)
    }
  }

  return {
    sites,
    updatesite,
    getsites,
    getsitesDB,
    addsite,
  }
})
