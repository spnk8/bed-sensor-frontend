import { ref, onMounted, onUnmounted } from 'vue'
import { io } from 'socket.io-client'
import type { Socket } from 'socket.io-client'
import { useNotification } from 'src/stores/notificationStore/notificationStore'

export function useWebSocket() {
  const patientVitals = ref<
    { id: number; oxygen: number; heartRate: number; position: number; status: number }[]
  >([])

  let socket: Socket | null = null
  const notificationStore = useNotification()

  onMounted(() => {
    socket = io('http://localhost:3000')

    socket.on('patientVitalsUpdate', (data) => {
      patientVitals.value = data
      // ไม่ต้องคำนวณ alerts ที่ frontend แล้ว เพราะ backend จะจัดการให้
      // แต่ดึง notifications ใหม่จาก backend
      void notificationStore.fetchNotifications()
    })

    // ฟัง real-time notifications จาก backend
    socket.on('newNotification', (notification) => {
      console.log('🔔 รับ notification ใหม่:', notification)
      // ดึง notifications ใหม่จาก backend
      void notificationStore.fetchNotifications()
    })
  })

  onUnmounted(() => {
    if (socket) {
      socket.disconnect()
    }
  })

  return { patientVitals }
}
