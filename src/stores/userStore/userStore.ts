import axios from 'axios'
import { defineStore, acceptHMRUpdate } from 'pinia'
import { type User } from 'src/models'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const users = ref<User[]>([])
  const userData = ref<User | null>(null)

  const apiUrl = 'http://localhost:3000/auth'
  const apiUrlUsers = 'http://localhost:3000/users'
  async function getUserAuth(username: string, password: string) {
    try {
      return await axios.post(`${apiUrl}/login`, { username, password })
    } catch (err) {
      console.error('Login failed:', err)
      return false
    }
  }

  async function fetchAllUsers() {
    try {
      const response = await axios.get<User[]>(`${apiUrlUsers}`)
      console.log('Fetched re:', response.data)
      users.value = response.data
    } catch (err) {
      console.error('Error fetching all users:', err)
    }
  }

  function getUserName(userId: number): string {
    const user = users.value.find((u) => u.id === userId)
    return user ? user.name : 'ไม่ทราบชื่อ'
  }

  async function getUsers() {
    await fetchAllUsers()
    console.log('Fetched users:', users.value)
    return users.value
  }
  async function getUserById(userId: number) {
    try {
      console.log('a'+userId)
      const response = await axios.get<User>(`${apiUrlUsers}/${userId}`)
      userData.value = {
        ...response.data,
        created_at: response.data.created_at
          ? new Date(response.data.created_at)
          : new Date(),
        updated_at: response.data.updated_at
          ? new Date(response.data.updated_at)
          : new Date(),
      }
    } catch (err) {
      console.error('❌ Error fetching patient:', err)
    }
  }

async function getEmptyUser(): Promise<User> {
    const newId = await getLastUserId()
    return {
      id: newId,
      role_id: null,
  name: '',
  user_password: '',
    sites_id: null,
  user_name: '',
  last_name: '',
  build_id: null,
  status: '',
  roles_code: '',
  floor_id: null,
      created_at: new Date(),
      updated_at: new Date(),
      profile_id: 1,
    }
  }

    async function getLastUserId(): Promise<number> {
    try {
      await fetchAllUsers() // ✅ ดึงข้อมูลใหม่ก่อน เพื่อให้ได้ ID ล่าสุด
      if (users.value.length === 0) return 1 // ถ้าไม่มีผู้ป่วย ให้เริ่มจาก 1

      const lastPatient = users.value.reduce(
        (max, p) => (p.id > max ? p.id : max),
        0,
      )
      return lastPatient + 1 // ✅ +1 จาก ID สูงสุดที่มีในระบบ
    } catch (error) {
      console.error('❌ ไม่สามารถดึง ID ล่าสุดได้:', error)
      return 1 // ถ้าเกิดข้อผิดพลาดให้เริ่มที่ 1
    }

  }
  async function updateUser(id: number, updatedFields: Partial<User>) {
    try {
      const payload = { ...updatedFields, updated_at: new Date().toISOString() }
      delete payload.created_at

      const response = await axios.patch(`${apiUrlUsers}/${id}`, payload)

      const index = users.value.findIndex((u) => u.id === id)
      if (index === -1) {
        console.warn(`⚠️ ไม่พบผู้ใช้ที่มี ID ${id}`)
        return
      }
      if (!users.value[index]) {
        console.warn(`⚠️ patients.value[${index}] เป็น undefined!`)
        return
      }

      Object.assign(users.value[index], payload)
      return response.data
    } catch (err) {
      console.error('❌ Error updating patient:', err)
    }
  }
  
  async function createUser(newUser: User) {
    try {
      newUser.created_at = new Date()
      newUser.updated_at = new Date()
      const response = await axios.post<User>(apiUrlUsers, newUser)
      users.value.push(response.data)
      return response.data
    } catch (err) {
      console.error('❌ Error creating patient:', err)
    }
  }
    async function deleteUser(id: number) {
    try {
      await axios.delete(`${apiUrlUsers}/${id}`)
      userData.value = null
      users.value = users.value.filter((u) => u.id !== id)
    } catch (err) {
      console.error('❌ Error deleting patient:', err)
    }
  }



  return { users, getUserAuth, fetchAllUsers, getUserName,getUsers,getUserById, 
    userData,getEmptyUser, getLastUserId, updateUser, createUser,deleteUser }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useUserStore, import.meta.hot))
}
