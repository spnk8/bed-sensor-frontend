export interface User {
  id: number;
  role_id: number ;
  name: string;
  email: string;
  user_password: string;
  created_date: Date | null
  updated_date: Date | null
  sites_id: number;
  user_name: string;
  last_name: string;
  build_id: number;
  status: string;
  roles_code: string;
  floor_id: number | null;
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

export interface PatientStatus {
  id: number
  name: string
  name_img: string
  status_group: number | null
  active: boolean
  create_userlogin: number | null
  update_userlogin: number | null
  created_at: Date | null
  updated_at: Date | null
}

export interface Sensor {
  id: string
  name: string
  mac: string
  desc: string
  sensorType: SensorType | null
  sensorStatus: string
  created_date: Date | null
  updated_date: Date | null
}

export interface SensorType {
  id: number
  name: string
  created_date: Date | null
  updated_date: Date | null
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
