import { defineStore, acceptHMRUpdate } from 'pinia'
import { type Patient } from 'src/models'
import { ref } from 'vue'
import axios from 'axios'

export const usePatientStore = defineStore('patientStore', () => {
  const patients = ref<Patient[]>([]) // เก็บข้อมูลผู้ป่วยทั้งหมด
  const patientData = ref<Patient | null>(null) // เก็บข้อมูลผู้ป่วยที่เลือก
  const apiUrl = 'http://localhost:3000/patient' // URL Backend

  // ✅ ดึงข้อมูลผู้ป่วยทั้งหมด (Read All)
  async function fetchAllPatients() {
    try {
      const response = await axios.get<Patient[]>(apiUrl)
      patients.value = response.data
      console.log('data', patients.value)
    } catch (err) {
      console.error('Error fetching all patients:', err)
    }
  }

  // ✅ ดึงข้อมูลผู้ป่วยตาม ID (Read One)
  async function fetchPatientById(id: number) {
    try {
      const response = await axios.get<Patient>(`${apiUrl}/${id}`)
      patientData.value = response.data
      console.log('data by ID', patientData.value)
    } catch (err) {
      console.error('Error fetching patient:', err)
    }
  }

  // ✅ สร้างผู้ป่วยใหม่ (Create)
  async function createPatient(newPatient: Patient) {
    try {
      const response = await axios.post<Patient>(apiUrl, newPatient)
      patients.value.push(response.data) // เพิ่มลงใน list ของผู้ป่วย
    } catch (err) {
      console.error('Error creating patient:', err)
    }
  }

  // ✅ อัปเดตข้อมูลผู้ป่วย (Update)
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

  // ✅ ลบข้อมูลผู้ป่วย (Delete)
  async function deletePatient(id: number) {
    try {
      await axios.delete(`${apiUrl}/${id}`)
      patientData.value = null // ล้างข้อมูลที่เลือก
      patients.value = patients.value.filter((p) => p.id !== id) // ลบจาก List
    } catch (err) {
      console.error('Error deleting patient:', err)
    }
  }
  //exam
  const patient = ref<Patient>({
    id: 4,
    bedID: 1,
    roomID: 1,
    departmentID: 1,
    name: 'มีบุญ',
    birthDate: new Date(1979, 5, 15),
    admitDate: new Date(1979, 5, 15),
    status: 1,
    telFam: '0811110000',
    image: '/bedicon/outofbed.jpeg',
    condition: 2,
    sex: 'M',
    remark: '',
    oxygen: 84,
    heartRate: 150,
  })

  //cal อายุเก็บเป็น Date
  function calculateAge(birthDate: Date | string) {
    const birth = new Date(birthDate)
    const today = new Date()

    let age = today.getFullYear() - birth.getFullYear()
    const monthDiff = today.getMonth() - birth.getMonth()
    const dayDiff = today.getDate() - birth.getDate()

    if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
      age--
    }

    return age
  }

  //เพศ
  function getSexLabel(sex: 'M' | 'F'): string {
    return sex === 'M' ? 'ชาย' : 'หญิง'
  }

  //แปลง Condition
  function getConditionLabel(condition: number, status: number): string {
    if (status === 1) {
      return 'ต้องการความช่วยเหลือ'
    }
    const conditions: Record<number, string> = {
      1: 'ไม่อยู่บนเตียง',
      2: 'นั่งอยู่บนเตียง',
      3: 'กลาง',
      4: 'ซ้าย',
      5: 'ขวา',
    }
    return conditions[condition] || 'ไม่ทราบสถานะ' // ถ้าไม่ตรงเงื่อนไข ให้แสดง "ไม่ทราบสถานะ"
  }

  //แปลง status
  function getStatusLabel(status: number): string {
    return status === 0 ? 'Stable' : 'Critical'
  }

  //แปลงรูป Condition
  function getImageCondition(condition: number): string {
    const conditionImages: Record<number, string> = {
      1: '/bedicon/outofbed.jpeg',
      2: '/bedicon/sit.png',
      3: '/bedicon/center.png',
      4: '/bedicon/left.png',
      5: '/bedicon/right.png',
    }
    return conditionImages[condition] || '/outofbed/default.png'
  }

  //test ดึงค่าจาก backend
  fetchAllPatients().catch((err) => console.error('Error fetching patients:', err))

  return {
    getImageCondition,
    getStatusLabel,
    getConditionLabel,
    getSexLabel,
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
