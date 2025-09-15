// API Configuration
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
  WEBSOCKET_URL: import.meta.env.VITE_WEBSOCKET_URL || 'http://localhost:3000',
  GOOGLE_MAPS_API_KEY:
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'AIzaSyCAVihvIeeeT6X55G1q3kNPk4VRvX5iZLU', //Key api จริง AIzaSyCAVihvIeeeT6X55G1q3kNPk4VRvX5iZLU -> ใช้จ่ายอย่างประหยัด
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
  HISTORY_NOTIFICATIONS: '/history-notification',

  // Sensors
  SENSORS: '/sensors',
  SENSOR_TYPES: '/sensor-type',
  SENSOR_PROFILES: '/sensor-profile',
  SENSOR_TEMPLATES: '/sensor-templates',
  SENSOR_STATUS: '/master-status',
  SENSOR_STATUS_UPLOAD: '/master-status/upload',

  // Sites & Buildings
  SITES: '/sites',
  BUILDINGS: '/building',
  FLOORS: '/floors',
  SITES_UPLOAD: '/sites/upload',

  // Patients & Profiles
  PATIENTS: '/patient',
  PATIENT_UPLOAD: '/patient/upload',
  PROFILES: '/profile',
  PROFILE_UPLOAD: '/profile/upload',
  PATIENT_HISTORYS: '/patient-history',

  // Roles & Permissions
  ROLES: '/roles',

  // Files & Uploads
  UPLOADS: '/uploads',

  // Location Management
  PROVINCES: '/provinces',
  LOCATION: '/location',

  SITE_TYPES: '/sites-type',

  // Department & Buildings
  DEPARTMENTS: '/departments',
  DEPARTMENT_BUILDINGS: '/department-buildings',

  // Beds
  BEDS: '/beds',
}

// Helper function to build full URL
export function buildApiUrl(endpoint: string): string {
  return `${API_CONFIG.BASE_URL}${endpoint}`
}

export function buildUploadUrl(path: string): string {
  return path.startsWith('/uploads/') ? `${API_CONFIG.BASE_URL}${path}` : path
}
