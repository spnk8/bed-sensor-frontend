export interface User {
  id: number
  role_id: number | null
  name: string
  user_password: string
  created_at: Date | null
  updated_at: Date | null
  sites_id: number | null
  user_name: string
  last_name: string
  build_id: number | null
  status: string
  roles_code: string
  floor_id: number | null
  profile_id: number
}
export interface site {
  id: number
  sites_name: string
  lat: number
  lng: number
  address: string
  sites_type_id: number | null
  prov_id: number | null
  created_at: Date | null
  updated_at: Date | null
  site_global: string
}
export interface Building {
  id: number
  build_name: string
  lat: number
  lng: number
  sites_id: number | null
  global_id: number
  created_at: Date | null
  updated_at: Date | null
}
export interface Profile {
  id: number
  name: string
  surname: string
  email: string
  line_id: string
  photo: string
  sites_id: number | null
  created_at: Date | null
  updated_at: Date | null
}

export interface Floor {
  id: number
  floor_name: string
  floor_name_th: string
  remark: string
  created_at: Date
  updated_at: Date
}
export interface HistoryNotification {
 Id: number;
  Patient_Id: number| null;
  Noti_time:string| null;
  Noti_type:string;
  Noti_desc:string;
  Noti_id: number| null;
  Noti_setting_id: number| null;
    Status: number| null;
    Sensor_id: number| null;
    Sensor_type: string| null;
    Device_id: string| null;
    User_id: number;
    Patient_indate: string | null;
    Patient_remark: string;
    Patient_department: string;
    Patient_room_num: number| null;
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
  create_user_id: number | null
  update_user_id: number | null
  created_date: Date | null
  updated_date: Date | null
  sensors_id: number | null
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
  id: number
  name: string
  mac: string
  desc: string
  sensorType_Id: number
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

//profile
export interface SensorPose {
  name: string
  name_img: string
  active: boolean
  delay: number
  repeat: number
  sensitivity: number
}

export interface SensorProfileConfig {
  poses: SensorPose[]
  globalSensitivity: number
}

export interface SensorProfile {
  id: number
  sensor?: Sensor
  sensorType_Id: number
  config: SensorProfileConfig
  created_at: Date | null
  updated_at: Date | null
}

export interface SensorTemplate {
  id: number
  name: string
  sensorType_Id: number | null
  config: SensorProfileConfig
  created_at: Date | null
  updated_at: Date | null
}
//

export interface Role {
  id: number
  roles_name: string
  desc: string
  created_at: Date | null
  updated_at: Date | null
  roles_code: string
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
