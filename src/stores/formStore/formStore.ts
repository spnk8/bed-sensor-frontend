import { defineStore } from 'pinia'

interface PatientForm {
  name: string
  gender: string
  birthDate: string
  department: string
  roomNumber: string
  bedNumber: string
  chronicDisease: string
  note: string
  admissionDate: string
}

export const useFormStore = defineStore('formStore', {
  state: (): { patientForm: PatientForm } => ({
    patientForm: {
      name: '',
      gender: '',
      birthDate: '',
      department: '',
      roomNumber: '',
      bedNumber: '',
      chronicDisease: '',
      note: '',
      admissionDate: '',
    },
  }),
  actions: {
    resetForm() {
      this.patientForm = {
        name: '',
        gender: '',
        birthDate: '',
        department: '',
        roomNumber: '',
        bedNumber: '',
        chronicDisease: '',
        note: '',
        admissionDate: '',
      }
    },
  },
})
