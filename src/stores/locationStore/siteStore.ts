import { defineStore } from 'pinia'
import axios from 'axios'
import type { Site, SiteType, Province } from './types'

export const useSiteStore = defineStore('site', {
  state: () => ({
    sites: [] as Site[],
    siteTypes: [] as SiteType[],
    provinces: [] as Province[],
    loading: false,
    error: null as string | null,
  }),

  actions: {
    async fetchSites() {
      this.loading = true
      this.error = null
      try {
        const response = await axios.get('http://localhost:3000/sites')
        this.sites = response.data
      } catch (err: unknown) {
        if (err instanceof Error) {
          this.error = err.message
        } else {
          this.error = String(err)
        }
      }
    },

    async fetchSiteTypes() {
      this.loading = true
      this.error = null
      try {
        const response = await axios.get('http://localhost:3000/sites-type')
        this.siteTypes = response.data
      } catch (err: unknown) {
        if (err instanceof Error) {
          this.error = err.message
        } else {
          this.error = String(err)
        }
      }
    },

    async fetchProvinces() {
      this.loading = true
      this.error = null
      try {
        const response = await axios.get('/province')
        this.provinces = response.data
      } catch (err: unknown) {
        if (err instanceof Error) {
          this.error = err.message
        } else {
          this.error = String(err)
        }
      }
    },
  },
})
