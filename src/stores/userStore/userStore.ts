import axios from 'axios'
import { defineStore, acceptHMRUpdate } from 'pinia'
import { type User } from 'src/models'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const users = ref<User[]>([])
  const apiUrl = 'http://localhost:3000/auth'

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
      const response = await axios.get<User[]>(`${apiUrl}/users`)
      users.value = response.data
    } catch (err) {
      console.error('Error fetching all users:', err)
    }
  }

  function getUserName(userId: number): string {
    const user = users.value.find((u) => u.id === userId)
    return user ? user.name : 'ไม่ทราบชื่อ'
  }

  return { users, getUserAuth, fetchAllUsers, getUserName }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useUserStore, import.meta.hot))
}
