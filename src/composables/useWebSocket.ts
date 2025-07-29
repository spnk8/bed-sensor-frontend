import { ref, onMounted, onUnmounted } from 'vue'
import { io } from 'socket.io-client'
import type { Socket } from 'socket.io-client'
import { useNotification } from 'src/stores/notificationStore/notificationStore'

export function useWebSocket() {
  const patientVitals = ref<
    { id: number; oxygen: number; heartRate: number; position: number; status: number }[]
  >([])
  
  // เพิ่ม state สำหรับตรวจสอบสถานะการเชื่อมต่อ
  const isConnected = ref(false)
  const isConnecting = ref(false)

  let socket: Socket | null = null
  const notificationStore = useNotification()

  onMounted(() => {
    isConnecting.value = true
    
    socket = io('http://localhost:3000', {
      // เพิ่ม options เพื่อให้เชื่อมต่อเร็วขึ้น
      transports: ['websocket', 'polling'],
      timeout: 5000,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    })

    socket.on('connect', () => {
      isConnected.value = true
      isConnecting.value = false
      console.log('🟢 WebSocket connected')
    })

    socket.on('disconnect', () => {
      isConnected.value = false
      console.log('🔴 WebSocket disconnected')
    })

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

    // Request ข้อมูล vitals ทันทีหลังจากเชื่อมต่อ
    socket.on('connect', () => {
      socket?.emit('requestPatientVitals')
    })
  })

  onUnmounted(() => {
    if (socket) {
      socket.disconnect()
    }
  })

  return { 
    patientVitals,
    isConnected,
    isConnecting
  }
}
