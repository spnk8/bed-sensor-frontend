// API Configuration
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
  WEBSOCKET_URL: import.meta.env.VITE_WEBSOCKET_URL || 'http://localhost:3000',
}

// API Endpoints
export const API_ENDPOINTS = {
  // Auth
  AUTH: '/auth',
  AUTH_LOGIN: '/auth/login',
  
  // Users
  USERS: '/users',
  
  // Notifications
  NOTIFICATIONS: '/notification',
  
  // Sensors
  SENSORS: '/sensors',
  SENSOR_TYPES: '/sensor-type',
  SENSOR_PROFILES: '/sensor-profile',
  SENSOR_TEMPLATES: '/sensor-templates',
  SENSOR_STATUS: '/master-status',
  SENSOR_STATUS_UPLOAD: '/master-status/upload',
  
  // Sites & Buildings
  SITES: '/sites',
  BUILDINGS: '/buildings',
  
  // Files & Uploads
  UPLOADS: '/uploads',
}

// Helper function to build full URL
export function buildApiUrl(endpoint: string): string {
  return `${API_CONFIG.BASE_URL}${endpoint}`
}

export function buildUploadUrl(path: string): string {
  return path.startsWith('/uploads/') ? `${API_CONFIG.BASE_URL}${path}` : path
}
