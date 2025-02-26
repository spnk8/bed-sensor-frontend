import { defineStore, acceptHMRUpdate } from 'pinia'
import { type Patient } from 'src/models'
import { ref } from 'vue'

export const usePatientStore = defineStore('patient', () => {
  const patients = ref('')
  const patient = ref(<Patient>{
    id: 4,
    bedID: 1,
    roomID: 1,
    name: 'มีบุญ',
    birthDate: new Date(1979, 5, 15),
    status: 'stable',
    telFam: '0811110000',
    image: '/bedicon/outofbed.jpeg',
    condition: 'ไม่อยู่บนเตียง',
    sex: 'male',
    remark: '',
    oxygen: 84,
    heartRate: 150,
  })

  function calculateAge(birthDate: Date) {
    const today = new Date()
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    const dayDiff = today.getDate() - birthDate.getDate()

    if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
      age--
    }

    return age
  }

  return { patients, patient, calculateAge }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(usePatientStore, import.meta.hot))
}
