import axios from 'axios'
import { defineStore, acceptHMRUpdate } from 'pinia'
import { type User } from 'src/models'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const users = ref<User[]>([])
  const apiUrl = 'http://localhost:3000/auth'

  async function getUserAuth(email: string, password: string) {
    try {
      return await axios.post(`${apiUrl}/login`, { email, password })
    } catch (err) {
      console.error('Login failed:', err)
    }
  }

  return { users, getUserAuth }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useUserStore, import.meta.hot))
}
