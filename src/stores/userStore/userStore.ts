import { defineStore, acceptHMRUpdate } from 'pinia'
import { ref } from 'vue'

export const userStore = defineStore('user', () => {
  const email = ref('')
  const password = ref('')

  return { email, password }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(userStore, import.meta.hot))
}
