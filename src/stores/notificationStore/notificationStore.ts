import axios from 'axios'
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useAuthStore } from 'src/stores/authStore/authStore'
import type { Notification } from 'src/models'

const getNotificationTitle = (notificationType: number, sensorTypeName?: string): string => {
  // ใช้ชื่อ sensor type จาก backend message โดยตรง
  switch (notificationType) {
    case 1: // SpO2
      return 'SpO2'
    case 2: // HeartRate
      return 'HeartRate'
    case 3: // BedSensor/Position
      return 'BedSensor'
    default:
      return sensorTypeName || 'Sensor'
  }
}

export const useNotification = defineStore('notificationStore', () => {
  const notifications = ref<Notification[]>([])
  const authStore = useAuthStore()
  const apiUrl = 'http://localhost:3000/notification'

  // ดึง notifications จาก backend
  const fetchNotifications = async () => {
    try {
      const response = await axios.get(`${apiUrl}?status=unread`)
      const backendNotifications = response.data

      // แปลงข้อมูลจาก backend format เป็น frontend format
      notifications.value = backendNotifications.map(
        (noti: {
          id: number
          user_id?: number
          patient_id: number
          sensor_type_id: number
          status: string
          message: string
          patient_name: string
          sensor_type_name: string
          details?: string
          room_id?: number
          bed_id?: number
          created_at: string
        }) => ({
          id: noti.id,
          userId: noti.user_id || authStore.currentUser?.id || 0,
          patientId: noti.patient_id,
          notificationType: mapSensorTypeToNotificationType(noti.sensor_type_id),
          isActive: noti.status === 'unread',
          notificationInfo: noti.details || noti.message, // ใช้ details เป็นหลัก ถ้าไม่มีใช้ message
          patientName: noti.patient_name,
          sensorTypeName: noti.sensor_type_name,
          details: noti.details,
          patientbed_id: noti.bed_id || 0,
          patientroom_id: noti.room_id || 0,
          createdAt: noti.created_at,
        }),
      )

      console.log('📨 ดึง notifications จาก backend:', notifications.value.length, 'รายการ')
    } catch (error) {
      console.error('❌ เกิดข้อผิดพลาดในการดึง notifications:', error)
    }
  }

  // แปลง sensor_type_id เป็น notification type ที่ frontend ใช้
  const mapSensorTypeToNotificationType = (sensorTypeId: number): number => {
    switch (sensorTypeId) {
      case 1:
        return 3 // BedSensor -> Position/Posture
      case 2:
        return 1 // SpO2 -> SpO2
      case 3:
        return 2 // HeartRate -> HeartRate
      default:
        return 0
    }
  }

  // ลบ notification (เปลี่ยนสถานะเป็น inactive)
  const removeNotification = (id: number) => {
    notifications.value = notifications.value.map((noti) => {
      if (noti.id === id) {
        return { ...noti, isActive: false }
      }
      return noti
    })
  }

  // ลบ notifications ทั้งหมดของ patient
  const removeNotificationsByPatientId = (patientId: number) => {
    notifications.value = notifications.value.filter((noti) => noti.patientId !== patientId)
  }

  // ยืนยัน notification เดี่ยว
  const confirmNotification = async (id: number) => {
    try {
      const response = await axios.post(`${apiUrl}/${id}/confirm`, {
        user_id: authStore.currentUser?.id || 0,
      })

      if (response.data.success) {
        console.log('✅ ยืนยัน notification สำเร็จ:', response.data.message)
        removeNotification(id)
        return { success: true, message: response.data.message }
      } else {
        console.error('❌ ยืนยัน notification ไม่สำเร็จ:', response.data.message)
        return { success: false, message: response.data.message }
      }
    } catch (error) {
      console.error('❌ เกิดข้อผิดพลาดในการยืนยัน notification:', error)
      return { success: false, message: 'เกิดข้อผิดพลาดในการเชื่อมต่อ' }
    }
  }

  // ยืนยัน notifications หลายรายการ
  const confirmNotificationsBulk = async (ids: number[]) => {
    try {
      const response = await axios.post(`${apiUrl}/confirm/bulk`, {
        ids: ids,
        user_id: authStore.currentUser?.id || 0,
      })

      if (response.data.success) {
        console.log('✅ ยืนยันทั้งหมดสำเร็จ:', response.data.message)
        ids.forEach((id) => removeNotification(id))
        return { success: true, message: response.data.message }
      } else {
        console.error('❌ ยืนยันทั้งหมดไม่สำเร็จ:', response.data.message)
        return { success: false, message: response.data.message }
      }
    } catch (error) {
      console.error('❌ เกิดข้อผิดพลาดในการยืนยันทั้งหมด:', error)
      return { success: false, message: 'เกิดข้อผิดพลาดในการเชื่อมต่อ' }
    }
  }

  // ดึงจำนวน notifications ที่ยังไม่ได้อ่าน
  const getUnreadCount = async () => {
    try {
      const response = await axios.get(`${apiUrl}/count/unread`, {
        params: { user_id: authStore.currentUser?.id },
      })
      return response.data
    } catch (error) {
      console.error('❌ เกิดข้อผิดพลาดในการดึงจำนวน unread:', error)
      return 0
    }
  }

  return {
    notifications,
    fetchNotifications,
    removeNotification,
    removeNotificationsByPatientId,
    confirmNotification,
    confirmNotificationsBulk,
    getUnreadCount,
  }
})

// Export getNotificationTitle for use in components
export { getNotificationTitle }
