import axios from 'axios'
import { defineStore, acceptHMRUpdate } from 'pinia'
import { type User } from 'src/models'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const users = ref<User[]>([])
  const user = ref(null)
  const accessToken = ref<string | null>(null)
  const apiUrl = 'http://localhost:3000/auth'

  async function getUserAuth(email: string, password: string) {
    try {
      const response = await axios.post(`${apiUrl}/login`, { email, password })
      console.log(response.data.access_token)
      accessToken.value = response.data.access_token
      user.value = response.data
      if (accessToken.value) {
        localStorage.setItem('access_token', accessToken.value)
        console.log(user.value)
        return response.data.user
      }
    } catch (err) {
      console.error('Login failed:', err)
    }
  }

  return { users, getUserAuth }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useUserStore, import.meta.hot))
}
