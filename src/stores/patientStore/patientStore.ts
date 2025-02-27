import { defineStore, acceptHMRUpdate } from 'pinia'
import { type Patient } from 'src/models'
import { ref } from 'vue'
import axios from 'axios'

export const usePatientStore = defineStore('patientStore', () => {
  const patients = ref<Patient[]>([]) // เก็บข้อมูลผู้ป่วยทั้งหมด
  const patientData = ref<Patient | null>(null) // เก็บข้อมูลผู้ป่วยที่เลือก
  const apiUrl = 'http://localhost:3000/patient' // URL Backend

  // ดึงข้อมูลผู้ป่วยทั้งหมด
  async function fetchAllPatients() {
    try {
      const response = await axios.get<Patient[]>(apiUrl)
      patients.value = response.data
    } catch (err) {
      console.error('Error fetching all patients:', err)
    }
  }

  //  ดึงข้อมูลผู้ป่วยตาม ID
  async function fetchPatientById(id: number) {
    try {
      const response = await axios.get<Patient>(`${apiUrl}/${id}`)
      patientData.value = response.data
    } catch (err) {
      console.error('Error fetching patient:', err)
    }
  }

  // สร้างผู้ป่วยใหม่
  async function createPatient(newPatient: Patient) {
    try {
      const response = await axios.post<Patient>(apiUrl, newPatient)
      patients.value.push(response.data) // เพิ่มลงใน list ของผู้ป่วย
    } catch (err) {
      console.error('Error creating patient:', err)
    }
  }

  //  อัปเดตข้อมูลผู้ป่วย
  async function updatePatient(updatedPatient: Patient) {
    try {
      await axios.put(`${apiUrl}/${updatedPatient.id}`, updatedPatient)
      patientData.value = updatedPatient

      // อัปเดตใน List ถ้ามีข้อมูลอยู่
      const index = patients.value.findIndex((p) => p.id === updatedPatient.id)
      if (index !== -1) {
        patients.value[index] = updatedPatient
      }
    } catch (err) {
      console.error('Error updating patient:', err)
    }
  }

  // ลบข้อมูลผู้ป่วย
  async function deletePatient(id: number) {
    try {
      await axios.delete(`${apiUrl}/${id}`)
      patientData.value = null // ล้างข้อมูลที่เลือก
      patients.value = patients.value.filter((p) => p.id !== id) // ลบจาก List
    } catch (err) {
      console.error('Error deleting patient:', err)
    }
  }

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
    sex: 'm',
    remark: '',
    oxygen: 84,
    heartRate: 150,
  })

  //cal อายุเก็บเป็น Date
  function calculateAge(birthDate: Date | undefined) {
    if (!birthDate) {
      throw new Error('Invalid birth date')
    }
    const today = new Date()
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    const dayDiff = today.getDate() - birthDate.getDate()

    if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
      age--
    }

    return age
  }

  return {
    patients,
    patient,
    patientData,
    fetchAllPatients,
    fetchPatientById,
    createPatient,
    updatePatient,
    deletePatient,
    calculateAge,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(usePatientStore, import.meta.hot))
}
