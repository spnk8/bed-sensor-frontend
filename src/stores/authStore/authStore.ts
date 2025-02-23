import { defineStore, acceptHMRUpdate } from 'pinia'
import { ref } from 'vue'
import { useUserStore } from '../userStore/userStore'

export const useAuthStore = defineStore('auth', () => {
  const userStore = useUserStore()
  const isLogin = ref(false)

  function login(email: string, password: string): boolean {
    const user = userStore.getUserByEmail(email)
    if (user && user.password === password) {
      isLogin.value = true
      return true
    }
    return false
  }

  function logout() {
    isLogin.value = false
  }
  return { login, logout, isLogin }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAuthStore, import.meta.hot))
}
