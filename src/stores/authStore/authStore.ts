import { defineStore, acceptHMRUpdate } from 'pinia'
import { ref } from 'vue'
import { useUserStore } from '../userStore/userStore'
import type { User } from 'src/models'

export const useAuthStore = defineStore('auth', () => {
  const userStore = useUserStore()
  const isLogin = ref(false)
  const currectUser = ref<User>()

  function login(email: string, password: string): boolean {
    currectUser.value = userStore.getUserByEmail(email)
    if (currectUser.value && currectUser.value.password === password) {
      console.log(currectUser.value)
      isLogin.value = true
      return true
    }
    return false
  }

  function logout() {
    isLogin.value = false
  }
  return { login, logout, isLogin, currectUser }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAuthStore, import.meta.hot))
}
