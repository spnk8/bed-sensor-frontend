import { ref, computed } from 'vue'
import { acceptHMRUpdate, defineStore } from 'pinia'
import { useUserStore } from '../userStore/userStore'
// import { useProfileStore } from '../profileStore/profileStore'

import { type User } from 'src/models'

export const useAuthStore = defineStore('auth', () => {
  const userStore = useUserStore()
  const currentUser = ref<User | null>(null)
  async function login(email: string, password: string): Promise<boolean> {
    // const profileStore = useProfileStore() // <-- Move here!
    console.log('a'+email, password)
    const response = await userStore.getUserAuth(email, password)
    if (!response) {
      return false
    }
    localStorage.setItem('access_token', response.data.access_token)
    localStorage.setItem('user', JSON.stringify(response.data.user))
    currentUser.value = response.data.data
    // await profileStore.getCurrentProfileById(currentUser.value?.id || 0)
    saveLocalStorage()
    return true
  }

  function getCurrentUser(): User | null {
    return currentUser.value
  }

  const isLogin = computed(() => {
    return currentUser.value !== null
  })

  function logout() {
    clearLocalStorage()
    currentUser.value = null
  }

  function clearLocalStorage() {
    localStorage.removeItem('user')
    localStorage.removeItem('access_token')
  }

  function loadLocalStorage() {
    const strUser = localStorage.getItem('user')
    if (strUser && strUser !== 'undefined') {
      try {
        currentUser.value = JSON.parse(strUser)
      } catch (error) {
        console.error('Error parsing user from localStorage:', error)
      }
    } else {
      currentUser.value = null // If not found or invalid, set it to null
    }
  }

  function saveLocalStorage() {
    localStorage.setItem('user', JSON.stringify(currentUser.value)) // ✅ ใช้ key "user" ให้ตรงกัน
  }

  return { login, logout, isLogin, currentUser, getCurrentUser, loadLocalStorage }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAuthStore, import.meta.hot))
}
