import { defineStore, acceptHMRUpdate } from 'pinia'
import { type User } from 'src/models'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const users = ref<User[]>([
    { id: 1, name: 'admin', email: 'user', password: '1234', tel: '0808888080', image: 'string' },
  ])
  const email = ref('')
  const password = ref('')

  function getUserByEmail(email: string): User | undefined {
    return users.value.find((item) => item.email === email)
  }

  return { email, password, users, getUserByEmail }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useUserStore, import.meta.hot))
}
