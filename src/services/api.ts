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
  getDashboardStats: (username: string) =>
    http.get(buildApiUrl('/dashboard/stats'), { params: { username } }),
  getDashboardGender: (username: string) =>
    http.get(buildApiUrl('/dashboard/charts/gender'), { params: { username } }),
  getDashboardAgeGroups: (username: string) =>
    http.get(buildApiUrl('/dashboard/charts/age-groups'), { params: { username } }),
  getDashboardAdmitTrend: (username: string, days = 7) =>
    http.get(buildApiUrl('/dashboard/charts/admit-trend'), { params: { username, days } }),
}

export default api
