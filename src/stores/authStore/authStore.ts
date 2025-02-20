import { defineStore, acceptHMRUpdate } from 'pinia'
import { ref } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const isLogin = ref(false)

  function login() {
    isLogin.value = true
  }

  function logout() {
    isLogin.value = false
  }
  return { login, logout, isLogin }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAuthStore, import.meta.hot))
}
