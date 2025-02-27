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
  birthDate: Date
  admitDate: Date
  status: 0 | 1
  telFam: string
  image: string
  condition: 1 | 2 | 3 | 4 | 5
  sex: 'F' | 'M'
  remark: string | null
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
