import { defineStore, acceptHMRUpdate } from 'pinia'
import { useNotification } from 'src/stores/notificationStore/notificationStore'
import { type Patient } from 'src/models'
import { ref } from 'vue'
import axios from 'axios'
import { useAuthStore } from '../authStore/authStore'

const notificationStore = useNotification()

export const usePatientStore = defineStore('patientStore', () => {
  const patients = ref<Patient[]>([]) // read all
  const patientData = ref<Patient | null>(null) // read one
  const apiUrl = 'http://localhost:3000/patient' // URL Backend
  const apiUrlAnalyseLLM = 'http://localhost:3000/llm-patient/summary'
  const authStore = useAuthStore()
  const analyseMessage = ref<string>('')
  //Read All
  async function fetchAllPatients() {
    try {
      const response = await axios.get<Patient[]>(apiUrl)
      patients.value = response.data
    } catch (err) {
      console.error('❌ Error fetching all patients:', err)
    }
  }

  // Read One
  async function fetchPatientById(patient_id: number) {
    try {
      console.log(patient_id)
      const response = await axios.get<Patient>(`${apiUrl}/${patient_id}`)
      patientData.value = {
        ...response.data,
        birthDate: response.data.birthDate ? new Date(response.data.birthDate) : null,
        admitDate: response.data.admitDate ? new Date(response.data.admitDate) : null,
        created_date: response.data.created_date
          ? new Date(response.data.created_date)
          : new Date(),
        updated_date: response.data.updated_date
          ? new Date(response.data.updated_date)
          : new Date(),
      }
    } catch (err) {
      console.error('❌ Error fetching patient:', err)
    }
  }

  // Create
  async function createPatient(newPatient: Patient) {
    try {
      newPatient.created_date = new Date()
      newPatient.updated_date = new Date()
      const response = await axios.post<Patient>(apiUrl, newPatient)
      patients.value.push(response.data)
      return response.data
    } catch (err) {
      console.error('❌ Error creating patient:', err)
    }
  }

  // Update
  async function updatePatient(id: number, updatedFields: Partial<Patient>) {
    try {
      const payload = { ...updatedFields, updated_date: new Date().toISOString() }
      delete payload.created_date

      const response = await axios.patch(`${apiUrl}/${id}`, payload)

      const index = patients.value.findIndex((p) => p.patient_id === id)
      if (index === -1) {
        console.warn(`⚠️ ไม่พบผู้ป่วยที่มี ID ${id}`)
        return
      }
      if (!patients.value[index]) {
        console.warn(`⚠️ patients.value[${index}] เป็น undefined!`)
        return
      }

      Object.assign(patients.value[index], payload)
      return response.data
    } catch (err) {
      console.error('❌ Error updating patient:', err)
    }
  }

  // Delete
  async function deletePatient(id: number) {
    try {
      await axios.delete(`${apiUrl}/${id}`)
      patientData.value = null
      patients.value = patients.value.filter((p) => p.patient_id !== id)
      notificationStore.removeNotificationsByPatientId(id)
    } catch (err) {
      console.error('❌ Error deleting patient:', err)
    }
  }

  // getLastID
  async function getLastPatientId(): Promise<number> {
    try {
      await fetchAllPatients() // ✅ ดึงข้อมูลใหม่ก่อน เพื่อให้ได้ ID ล่าสุด
      if (patients.value.length === 0) return 1 // ถ้าไม่มีผู้ป่วย ให้เริ่มจาก 1

      const lastPatient = patients.value.reduce(
        (max, p) => (p.patient_id > max ? p.patient_id : max),
        0,
      )
      return lastPatient + 1 // ✅ +1 จาก ID สูงสุดที่มีในระบบ
    } catch (error) {
      console.error('❌ ไม่สามารถดึง ID ล่าสุดได้:', error)
      return 1 // ถ้าเกิดข้อผิดพลาดให้เริ่มที่ 1
    }
  }

  // createEmptyPatient
  async function getEmptyPatient(): Promise<Patient> {
    const newId = await getLastPatientId()
    return {
      patient_id: newId,
      bed_id: null,
      room_id: null,
      floor_id: null, //
      name: '',
      create_user_id: authStore.currentUser?.id ?? null, //
      update_user_id: authStore.currentUser?.id ?? null, //
      sensors_id: null, //
      birthDate: new Date(),
      admitDate: new Date(),
      status: 0,
      telFam: '',
      image: '',
      position: Math.floor(Math.random() * 5 + 1) as 1 | 2 | 3 | 4 | 5,
      sex: null,
      remark: null,
      oxygen: Math.floor(Math.random() * (100 - 80 + 1)) + 80, //สุ่ม
      heartRate: Math.floor(Math.random() * (120 - 60 + 1)) + 60, //สุ่ม
      created_date: new Date(),
      updated_date: new Date(),
    }
  }
  // calculateAge
  function calculateAge(birthDate: Date | string | null): number {
    if (!birthDate) return 0
    const birth = new Date(birthDate)
    if (isNaN(birth.getTime())) return 0
    const today = new Date()
    let age = today.getFullYear() - birth.getFullYear()

    if (
      today.getMonth() < birth.getMonth() ||
      (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())
    ) {
      age--
    }
    return age
  }

  //  แปลงเพศ
  function getSexLabel(sex: 'M' | 'F' | null): string {
    if (sex === 'M') return 'ชาย'
    if (sex === 'F') return 'หญิง'
    return 'ไม่ระบุ' //
  }

  //  แปลงระดับอาการ
  function getPositionLabel(position: number, status: number): string {
    if (status == 1) return 'ต้องการความช่วยเหลือ'

    const positions: Record<number, string> = {
      1: 'ไม่อยู่บนเตียง',
      2: 'นั่งอยู่บนเตียง',
      3: 'นอนกลาง',
      4: 'นอนตะแคงซ้าย',
      5: 'นอนตะแคงขวา',
    }

    return positions[position] || 'ไม่ทราบสถานะ'
  }

  // แปลงสถานะ
  function getStatusLabel(status: number): string {
    return status === 0 ? 'Normal' : 'Critical'
  }

  // แปลงรูปอาการ
  function getImagePosition(position: number): string {
    const positionImages: Record<number, string> = {
      1: '/bedicon/outofbed.png',
      2: '/bedicon/sit.png',
      3: '/bedicon/center.png',
      4: '/bedicon/left.png',
      5: '/bedicon/right.png',
    }
    return positionImages[position] || '/bedicon/outofbed.png'
  }

  function getPatientDetails(id: number) {
    const patient = patients.value.find((p) => p.patient_id === id)
    if (patient) {
      return {
        name: patient.name,
        bed_id: patient.bed_id,
        room_id: patient.room_id,
      }
    }
    return {
      name: 'ไม่ทราบชื่อ',
      bed_id: null,
      room_id: null,
    }
  }

  // AI
  async function analysePatient(patient: Patient) {
    try {
      const response = await axios.get(`${apiUrlAnalyseLLM}/${patient.patient_id}`)
      analyseMessage.value = response.data as string
      console.log('AI Analysis:', analyseMessage.value)
      return analyseMessage.value
    } catch (err) {
      console.error('Error analysing patient:', err)
      analyseMessage.value = 'ไม่สามารถวิเคราะห์ผู้ป่วยได้'
      console.log('AI Analysis:', analyseMessage.value)
      return analyseMessage.value
    }
  }

  return {
    analysePatient,
    getImagePosition,
    getStatusLabel,
    getPositionLabel,
    getSexLabel,
    patients,
    patientData,
    fetchAllPatients,
    fetchPatientById,
    createPatient,
    updatePatient,
    deletePatient,
    calculateAge,
    getEmptyPatient,
    getLastPatientId,
    getPatientDetails,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(usePatientStore, import.meta.hot))
}
