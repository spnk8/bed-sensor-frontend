import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useNotificationSetting } from './notificationSettingStore'
import { useAuthStore } from 'src/stores/authStore/authStore'
import type { Patient, Notification } from 'src/models'

// ✅ ฟังก์ชันแปลง notificationType เป็นข้อความแจ้งเตือน
const getNotificationTitle = (notificationType: number, position?: number): string => {
  switch (notificationType) {
    case 1:
      return 'Oxygen ต่ำ'
    case 2:
      return 'Heart Rate ผิดปกติ'
    case 3:
      return position === 1 ? 'ออกจากเตียง' : 'ท่านอนผิดปกติ'
    default:
      return 'แจ้งเตือน'
  }
}

export const useNotification = defineStore('notificationStore', () => {
  const notifications = ref<Notification[]>([])
  const notificationSetting = useNotificationSetting()
  const authStore = useAuthStore()
  const existingNotifications = new Set<number>()

  const calculateAlerts = (patients: Patient[]) => {
    const settings = notificationSetting.defaultNotificationSetting
    const newNotifications: Notification[] = [...notifications.value]

    const userId = authStore.currentUser?.id ?? 0 // ✅ ใช้ userId ของผู้ใช้ที่ล็อกอินอยู่

    patients.forEach((patient) => {
      const currentTime = new Date().toISOString()
      let hasAlert = false
      // ✅ Oxygen ต่ำ
      if (patient.oxygen < settings.oxygen.minValue) {
        const alertId = patient.id * 100 + 1
        if (!existingNotifications.has(alertId)) {
          existingNotifications.add(alertId)
          newNotifications.push({
            id: alertId,
            userId: userId,
            patientId: patient.id, // ✅ เก็บแค่ patientId
            notificationType: 1,
            isActive: true,
            createdDate: currentTime,
            notificationInfo: `${getNotificationTitle(1)} อยู่ที่ ${patient.oxygen}%`,
          })
        }
      }

      // ✅ Heart Rate ผิดปกติ
      if (
        patient.heartRate > settings.heartRate.maxValue ||
        patient.heartRate < settings.heartRate.minValue
      ) {
        const alertId = patient.id * 100 + 2
        if (!existingNotifications.has(alertId)) {
          existingNotifications.add(alertId)
          newNotifications.push({
            id: alertId,
            userId: userId,
            patientId: patient.id,
            notificationType: 2,
            isActive: true,
            createdDate: currentTime,
            notificationInfo: `${getNotificationTitle(2)} อยู่ที่ ${patient.heartRate} BPM`,
          })
        }
      }

      // ✅ Position ผิดปกติ
      if (!settings.position.allowedValues.includes(patient.position)) {
        const alertId = patient.id * 100 + 3
        if (!existingNotifications.has(alertId)) {
          existingNotifications.add(alertId)
          newNotifications.push({
            id: alertId,
            userId: userId,
            patientId: patient.id,
            notificationType: 3,
            isActive: true,
            createdDate: currentTime,
            notificationInfo: `${getNotificationTitle(3, patient.position)}`,
          })
        }
        hasAlert = true
      }
      patient.status = hasAlert ? 1 : 0
    })

    notifications.value = newNotifications
  }
  const removeNotificationsByPatientId = (patientId: number) => {
    notifications.value = notifications.value.filter((noti) => noti.patientId !== patientId)
  }

  const removeNotification = (id: number) => {
    const notiIndex = notifications.value.findIndex((noti: Notification) => noti.id === id)
    if (notiIndex !== -1 && notifications.value[notiIndex]) {
      notifications.value[notiIndex].isActive = false
    }
  }

  return { notifications, calculateAlerts, removeNotification, removeNotificationsByPatientId }
})
