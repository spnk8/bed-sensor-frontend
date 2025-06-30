import axios from 'axios'
import { defineStore } from 'pinia'
import type { Role } from 'src/models'
import { ref } from 'vue'

export const useRoleStore = defineStore('roleStore', () => {
  // API
  const apiUrlRole = 'http://localhost:3000/roles'


  const roles = ref<Role[]>([
    // {
    //   patientID: '1',
    //   patientName: 'Tony Stark',
    //   id: '1',
    //   RoleType: null,
    //   RoleStatus: 'Active',
    // },
    // {
    //   patientID: '2',
    //   patientName: 'John Farmer',
    //   id: '2',
    //   RoleType: null,
    //   RoleStatus: 'Inactive',
    // },
  ])

  async function addRole(newRole: Partial<Role>) {
    try {
      newRole.created_at = new Date()
      newRole.updated_at = new Date()
      const response = await axios.post<Role>(apiUrlRole, newRole)
      roles.value.push(response.data)
      return response.data
    } catch (err) {
      console.error('❌ Error creating patient:', err)
    }
  }

  async function updateRole(updateRole: Partial<Role>) {
    try {
      updateRole.updated_at = new Date()
      const response = await axios.patch<Role>(apiUrlRole, updateRole)
      roles.value.push(response.data)
      return response.data
    } catch (err) {
      console.error('❌ Error creating patient:', err)
    }
  }


  async function getRoles() {
    try {
      const response = await axios.get<Role[]>(apiUrlRole)
      roles.value = response.data
    } catch (err) {
      console.error('Failed to Get RoleTypes', err)
    }
  }

  async function getRolesDB() {
    try {
      const response = await axios.get<Role[]>(apiUrlRole)
      roles.value = response.data
    } catch (err) {
      console.error('Failed to Get Roles', err)
    }
  }

  return {
    roles,
    updateRole,
    getRoles,
    getRolesDB,
    addRole,
  }
})
