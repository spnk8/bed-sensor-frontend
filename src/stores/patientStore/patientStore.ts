import { defineStore, acceptHMRUpdate } from 'pinia'
import { ref } from 'vue'

export const usePatientStore = defineStore('patient', () => {
  const Patients = ref('')

  return { Patients }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(usePatientStore, import.meta.hot))
}
