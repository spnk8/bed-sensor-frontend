import { defineStore, acceptHMRUpdate } from 'pinia'
import { computed, ref } from 'vue'
import { useUserStore } from '../userStore/userStore'
import type { User } from 'src/models'

export const useAuthStore = defineStore('auth', () => {
  const userStore = useUserStore()
  const currectUser = ref<User | null>(null)
  loadLocalStorage()
  function login(email: string, password: string): boolean {
    const user = userStore.getUserByEmail(email)
    if (user && user.password === password) {
      console.log(user)
      currectUser.value = { ...user, password: '' }
      saveLocalStorage()
      return true
    }
    return false
  }

  const isLogin = computed(() => {
    return currectUser.value !== null
  })

  function logout() {
    clearLocalStorage()
    currectUser.value = null
  }

  function clearLocalStorage() {
    localStorage.removeItem('currentUser')
  }

  function loadLocalStorage() {
    const strUser = localStorage.getItem('currentUser')
    if (strUser) {
      currectUser.value = JSON.parse(strUser)
    }
  }

  function saveLocalStorage() {
    localStorage.setItem('currentUser', JSON.stringify(currectUser.value))
  }

  return { login, logout, isLogin, currectUser }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAuthStore, import.meta.hot))
}
