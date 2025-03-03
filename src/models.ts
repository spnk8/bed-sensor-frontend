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
  id: number
  bedID: number
  roomID: number
  departmentID: number
  name: string
  telFam: string
  image: string
  admitDate: Date
  birthDate: Date
  sex: string
  remark: string
  status: string
  condition: string
  oxygen: number
  heartRate: number
}

export interface Role {
  id: number
  name: string
}

export interface Department {
  id: number
  name: string
}
