import { ref, onMounted, onUnmounted } from 'vue'
import { io } from 'socket.io-client'
import type { Socket } from 'socket.io-client'

export function useWebSocket() {
  const patientVitals = ref<
    { id: number; oxygen: number; heartRate: number; position: number; status: number }[]
  >([])

  let socket: Socket | null = null

  onMounted(() => {
    socket = io('http://localhost:3000')

    socket.on('patientVitalsUpdate', (data) => {
      patientVitals.value = data
    })
  })

  onUnmounted(() => {
    if (socket) {
      socket.disconnect()
    }
  })

  return { patientVitals }
}
