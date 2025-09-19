import { ref, onMounted, onUnmounted } from 'vue'
import { logger } from 'src/config/env'
import { API_CONFIG } from 'src/config/api'

// Type definitions for MQTT messages
interface VitalsData {
  patient_id: number
  heartRate?: number
  heart_rate?: number  // Alternative property name
  oxygen?: number
  spo2?: number       // Alternative property name for oxygen saturation
  position?: number
  status?: number
}

interface MqttPayload {
  [key: string]: unknown
}

export function useMqtt() {
  const isConnected = ref(false)
  const isConnecting = ref(false)
  const mqttData = ref<{ topic: string; message: string }[]>([])
  const patientVitals = ref<
    { id: number; oxygen: number; heartRate: number; position: number; status: number }[]
  >([])

  let ws: WebSocket | null = null
  let reconnectTimer: NodeJS.Timeout | null = null
  let heartbeatTimer: NodeJS.Timeout | null = null

  // MQTT over WebSocket connection
  const connectMqtt = () => {
    if (isConnecting.value || isConnected.value) return

    try {
      isConnecting.value = true
      logger.log('🔄 Attempting to connect to MQTT broker via WebSocket...')

      // Try connecting to MQTT broker via WebSocket
      // MQTT brokers often support WebSocket on port 8083 or 9001
      const mqttWebSocketUrl = `${API_CONFIG.MQTT_PROTOCOL}://${API_CONFIG.MQTT_BROKER_HOST}:${API_CONFIG.MQTT_WEBSOCKET_PORT}/mqtt`
      ws = new WebSocket(mqttWebSocketUrl)

      ws.onopen = () => {
        isConnected.value = true
        isConnecting.value = false
        logger.log('🟢 MQTT WebSocket connected to:', mqttWebSocketUrl)

        // Send MQTT CONNECT packet
        sendMqttConnect()

        // Subscribe to sensor topics
        setTimeout(() => {
          subscribeToTopics()
        }, 1000)

        // Start heartbeat
        startHeartbeat()
      }

      ws.onmessage = (event) => {
        try {
          handleMqttMessage(event.data)
        } catch (error) {
          logger.error('Error handling MQTT message:', error)
        }
      }

      ws.onclose = (event) => {
        isConnected.value = false
        isConnecting.value = false
        logger.log('🔴 MQTT WebSocket disconnected:', event.code, event.reason)

        // Attempt reconnection
        if (!event.wasClean) {
          scheduleReconnect()
        }
      }

      ws.onerror = (error) => {
        logger.error('🔴 MQTT WebSocket error:', error)
        isConnected.value = false
        isConnecting.value = false
        scheduleReconnect()
      }

    } catch (error) {
      logger.error('Error creating MQTT WebSocket connection:', error)
      isConnecting.value = false
      scheduleReconnect()
    }
  }

  const sendMqttConnect = () => {
    if (!ws || ws.readyState !== WebSocket.OPEN) return

    try {
      // Create MQTT CONNECT packet
      const clientId = `web_client_${Date.now()}`
      const connectPacket = createConnectPacket(clientId)
      ws.send(connectPacket)
      logger.log('📤 Sent MQTT CONNECT packet')
    } catch (error) {
      logger.error('Error sending MQTT CONNECT:', error)
    }
  }

  const createConnectPacket = (clientId: string): ArrayBuffer => {
    const encoder = new TextEncoder()
    const clientIdBytes = encoder.encode(clientId)

    // Simple MQTT CONNECT packet
    const packet = new Uint8Array([
      0x10, // CONNECT packet type
      clientIdBytes.length + 10, // Remaining length
      0x00, 0x04, // Protocol name length
      0x4D, 0x51, 0x54, 0x54, // "MQTT"
      0x04, // Protocol level
      0x02, // Connect flags (clean session)
      0x00, 0x3C, // Keep alive (60 seconds)
      0x00, clientIdBytes.length, // Client ID length
      ...clientIdBytes
    ])

    return packet.buffer
  }

  const subscribeToTopics = () => {
    if (!ws || ws.readyState !== WebSocket.OPEN) return

    try {
      // Subscribe to sensor data topics
      const topics = [
        'sensors/+/vitals',
        'sensors/+/position',
        'sensors/+/heartrate',
        'sensors/+/oxygen',
        'bed/+/status',
        'patient/+/vitals'
      ]

      topics.forEach(topic => {
        const subscribePacket = createSubscribePacket(topic)
        if (ws) {
          ws.send(subscribePacket)
          logger.log('📤 Subscribed to topic:', topic)
        }
      })
    } catch (error) {
      logger.error('Error subscribing to topics:', error)
    }
  }

  const createSubscribePacket = (topic: string): ArrayBuffer => {
    const encoder = new TextEncoder()
    const topicBytes = encoder.encode(topic)

    const packet = new Uint8Array([
      0x82, // SUBSCRIBE packet type
      topicBytes.length + 5, // Remaining length
      0x00, 0x01, // Packet identifier
      0x00, topicBytes.length, // Topic length
      ...topicBytes,
      0x00 // QoS level
    ])

    return packet.buffer
  }

  const handleMqttMessage = (data: string | ArrayBuffer | Blob) => {
    try {
      // Try to parse as text first
      let message: string
      if (typeof data === 'string') {
        message = data
      } else if (data instanceof ArrayBuffer) {
        message = new TextDecoder().decode(data)
      } else if (data instanceof Blob) {
        // Handle Blob by reading it as text
        void data.text().then((text) => {
          handleMqttMessage(text)
        })
        return
      } else {
        message = String(data)
      }

      logger.log('📥 MQTT message received:', message)

      // Try to parse as JSON for sensor data
      try {
        const jsonData = JSON.parse(message)

        // Handle different message types
        if (jsonData.type === 'vitals' || jsonData.sensor_data) {
          handleVitalsData(jsonData as VitalsData)
        } else if (jsonData.topic && jsonData.payload) {
          handleTopicMessage(jsonData.topic, jsonData.payload as MqttPayload)
        }

        // Add to message history
        mqttData.value.push({
          topic: jsonData.topic || 'unknown',
          message: message
        })

        // Keep only last 100 messages
        if (mqttData.value.length > 100) {
          mqttData.value = mqttData.value.slice(-100)
        }

      } catch {
        // Not JSON, treat as plain text
        mqttData.value.push({
          topic: 'text',
          message: message
        })
      }

    } catch (error) {
      logger.error('Error handling MQTT message:', error)
    }
  }

  const handleVitalsData = (data: VitalsData) => {
    try {
      if (data.patient_id && (data.heartRate || data.oxygen || data.position !== undefined)) {
        const existingIndex = patientVitals.value.findIndex(p => p.id === data.patient_id)

        const vitalData = {
          id: data.patient_id,
          oxygen: data.oxygen || data.spo2 || 0,
          heartRate: data.heartRate || data.heart_rate || 0,
          position: data.position !== undefined ? data.position : 0,
          status: data.status || 1
        }

        if (existingIndex >= 0) {
          patientVitals.value[existingIndex] = vitalData
        } else {
          patientVitals.value.push(vitalData)
        }

        logger.log('💓 Updated patient vitals:', vitalData)
      }
    } catch (error) {
      logger.error('Error handling vitals data:', error)
    }
  }

  const handleTopicMessage = (topic: string, payload: MqttPayload) => {
    logger.log(`📨 Topic: ${topic}, Payload:`, payload)

    // Extract patient ID from topic (e.g., sensors/123/vitals)
    const patientIdMatch = topic.match(/\/(\d+)\//)
    if (patientIdMatch && patientIdMatch[1]) {
      const patientId = parseInt(patientIdMatch[1])

      if (topic.includes('vitals')) {
        handleVitalsData({ patient_id: patientId, ...(payload as Record<string, unknown>) })
      } else if (topic.includes('position')) {
        handleVitalsData({ patient_id: patientId, position: payload as unknown as number })
      } else if (topic.includes('heartrate')) {
        handleVitalsData({ patient_id: patientId, heartRate: payload as unknown as number })
      } else if (topic.includes('oxygen')) {
        handleVitalsData({ patient_id: patientId, oxygen: payload as unknown as number })
      }
    }
  }

  const startHeartbeat = () => {
    if (heartbeatTimer) clearInterval(heartbeatTimer)

    heartbeatTimer = setInterval(() => {
      if (ws && ws.readyState === WebSocket.OPEN) {
        // Send MQTT PINGREQ
        const pingreq = new Uint8Array([0xC0, 0x00])
        ws.send(pingreq)
      }
    }, 30000) // Every 30 seconds
  }

  const scheduleReconnect = () => {
    if (reconnectTimer) clearTimeout(reconnectTimer)

    reconnectTimer = setTimeout(() => {
      if (!isConnected.value) {
        logger.log('🔄 Attempting to reconnect to MQTT...')
        connectMqtt()
      }
    }, 5000) // Retry after 5 seconds
  }

  const disconnect = () => {
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer)
      heartbeatTimer = null
    }

    if (reconnectTimer) {
      clearTimeout(reconnectTimer)
      reconnectTimer = null
    }

    if (ws) {
      ws.close(1000, 'Client disconnect')
      ws = null
    }

    isConnected.value = false
    isConnecting.value = false
  }

  onMounted(() => {
    connectMqtt()
  })

  onUnmounted(() => {
    disconnect()
  })

  return {
    isConnected,
    isConnecting,
    mqttData,
    patientVitals,
    disconnect,
    reconnect: connectMqtt
  }
}
