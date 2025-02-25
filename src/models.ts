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

export interface Role {
  id: number
  name: string
}

export interface Department {
  id: number
  name: string
}
