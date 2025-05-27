export interface User {
  id: number
  // role_id: Role
  // department_id: Department
  name: string
  email: string
  password: string
  tel: string
  image: string
}

export interface Patient {
  patient_id: number
  bed_id: number | null
  room_id: number | null
  floor_id: number | null
  name: string
  birthDate: Date | null
  admitDate: Date | null
  status: 0 | 1
  telFam: string
  image: string
  position: 1 | 2 | 3 | 4 | 5
  sex: 'F' | 'M' | null
  remark: string | null
  oxygen: number
  heartRate: number
  created_user_id: number | null
  update_user_id: number | null
  created_date: Date | null
  updated_date: Date | null
  sensor_id: number | null
  device_id: number | null
  broker_id: number | null
}
export interface Sensor {
  patientID: string
  patientName: string
  id: string
  sensorType: string
  sensorStatus: string
}

export interface Role {
  id: number
  name: string
}

export interface Department {
  id: number
  name: string
}

export interface Notification {
  id: number
  userId: number
  patientId: number
  notificationType: number
  notificationInfo: string
  isActive: boolean
  createdDate: string
}

export interface NotificationSetting {
  heartRate: { minValue: number; maxValue: number; duration: number }
  oxygen: { minValue: number; maxValue: number; duration: number }
  position: { allowedValues: number[]; duration: number }
}
