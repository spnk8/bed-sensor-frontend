import { ref, computed } from 'vue'
import { acceptHMRUpdate, defineStore } from 'pinia'
import { useUserStore } from '../userStore/userStore'
import { type User } from 'src/models'
import { ENV_CONFIG } from 'src/config/env'

export const useAuthStore = defineStore('auth', () => {
  // ========================================
  // STATE
  // ========================================
  const currentUser = ref<User | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  // ========================================
  // DEPENDENCIES
  // ========================================
  const userStore = useUserStore()

  // ========================================
  // COMPUTED
  // ========================================
  const isLogin = computed(() => currentUser.value !== null)
  const isAuthenticated = computed(() => !!currentUser.value && !!getAccessToken())

  // ========================================
  // ACTIONS - AUTH
  // ========================================
  async function login(email: string, password: string): Promise<boolean> {
    try {
      loading.value = true
      error.value = null

      const response = await userStore.getUserAuth(email, password)
      if (!response) {
        error.value = 'Invalid credentials'
        return false
      }

      // Store tokens and user data
      localStorage.setItem(ENV_CONFIG.TOKEN_STORAGE_KEY, response.data.access_token)
      localStorage.setItem('user', JSON.stringify(response.data.user))
      currentUser.value = response.data.data
      
      saveLocalStorage()
      return true
    } catch {
      error.value = 'Login failed'
      return false
    } finally {
      loading.value = false
    }
  }

  function logout(): void {
    clearLocalStorage()
    currentUser.value = null
    error.value = null
  }

  // ========================================
  // UTILITY FUNCTIONS
  // ========================================
  function getCurrentUser(): User | null {
    return currentUser.value
  }

  function getAccessToken(): string | null {
    return localStorage.getItem(ENV_CONFIG.TOKEN_STORAGE_KEY)
  }

  function clearLocalStorage(): void {
    localStorage.removeItem('user')
    localStorage.removeItem(ENV_CONFIG.TOKEN_STORAGE_KEY)
  }

  function loadLocalStorage(): void {
    const strUser = localStorage.getItem('user')
    if (strUser && strUser !== 'undefined') {
      try {
        currentUser.value = JSON.parse(strUser)
      } catch {
        // If parsing fails, clear invalid data
        clearLocalStorage()
        currentUser.value = null
      }
    } else {
      currentUser.value = null
    }
  }

  function saveLocalStorage(): void {
    if (currentUser.value) {
      localStorage.setItem('user', JSON.stringify(currentUser.value))
    }
  }

  function clearError(): void {
    error.value = null
  }

  function resetStore(): void {
    currentUser.value = null
    loading.value = false
    error.value = null
    clearLocalStorage()
  }

  // ========================================
  // RETURN (PUBLIC API)
  // ========================================
  return {
    // State
    currentUser,
    loading,
    error,

    // Computed
    isLogin,
    isAuthenticated,

    // Actions
    login,
    logout,

    // Utils
    getCurrentUser,
    getAccessToken,
    loadLocalStorage,
    saveLocalStorage,
    clearError,
    resetStore,
  }
})

// HMR Support
if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAuthStore, import.meta.hot))
}
