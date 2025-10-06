import axios from 'axios'
import { API_CONFIG, buildApiUrl } from '../config/api'

const http = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

http.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

export const api = {
  getDashboardStats: (username: string, siteWide = false) =>
    http.get(buildApiUrl('/dashboard/stats'), { params: { username, siteWide } }),
  getDashboardGender: (username: string, siteWide = false) =>
    http.get(buildApiUrl('/dashboard/charts/gender'), { params: { username, siteWide } }),
  getDashboardAgeGroups: (username: string, siteWide = false) =>
    http.get(buildApiUrl('/dashboard/charts/age-groups'), { params: { username, siteWide } }),
  getDashboardAdmitTrend: (username: string, days = 7, siteWide = false) =>
    http.get(buildApiUrl('/dashboard/charts/admit-trend'), {
      params: { username, days, siteWide },
    }),
}

export default api
