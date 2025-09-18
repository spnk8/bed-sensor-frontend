<template>
  <q-page>
    <!-- Header -->
    <div class="row items-center q-pa-lg">
      <div class="col">
        <h4 class="form-title q-ma-none">
          <q-icon name="notifications" class="q-mr-sm" />
          จัดการแจ้งเตือน
        </h4>
      </div>
      <div class="col-auto">
        <q-input
          v-model="search"
          outlined
          dense
          debounce="300"
          placeholder="ค้นหาผู้ป่วย..."
          style="width: 300px"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </div>
    </div>

    <!-- Patient Table -->
    <div class="q-pa-lg">
      <q-table
        :rows="filteredPatients"
        :columns="patientColumns"
        :loading="loading"
        :pagination="{ rowsPerPage: 10 }"
        :rows-per-page-options="[5, 10, 20, 50]"
        class="patient-table"
        flat
        bordered
        :pagination-label="getPaginationLabel"
      >

        <!-- Actions Column -->
        <template v-slot:body-cell-actions="props">
          <q-td :props="props" class="text-center">
            <q-btn
              flat
              round
              dense
              color="blue"
              icon="settings"
              @click="openNotificationSettings(props.row)"
            >
              <q-tooltip>ตั้งค่าแจ้งเตือน</q-tooltip>
            </q-btn>
          </q-td>
        </template>

        <!-- Custom styling for patient ID -->
        <template v-slot:body-cell-patient_id="props">
          <q-td :props="props">
            <span class="text-primary text-weight-medium">{{ props.value }}</span>
          </q-td>
        </template>

        <!-- Custom styling for name -->
        <template v-slot:body-cell-name="props">
          <q-td :props="props">
            <div class="text-weight-medium">{{ props.value }}</div>
          </q-td>
        </template>
      </q-table>
    </div>

    <!-- Notification Settings Dialog -->
    <q-dialog
      v-model="showConfigDialog"
      persistent
      maximized
      transition-show="slide-up"
      transition-hide="slide-down"
    >
      <q-card style="min-width: 500px">
        <q-card-section class="row items-center q-pb-none">
          <div class="text-h6">ตั้งค่าแจ้งเตือน - {{ selectedPatient?.name }}</div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>

        <q-card-section>
          <div v-if="notificationSettings.length === 0 && !loading" class="text-center q-py-xl">
            <q-icon name="notifications_off" size="64px" color="grey-5" />
            <div class="text-h6 text-grey-6 q-mt-md">ไม่พบการตั้งค่าแจ้งเตือน</div>
            <div class="text-grey-7">กรุณาติดต่อผู้ดูแลระบบเพื่อเพิ่มการตั้งค่า</div>
          </div>

          <q-table
            v-else
            :rows="notificationSettings"
            :columns="notificationColumns"
            :loading="loading"
            flat
            class="notification-table"
          >
            <!-- Toggle Switch Column -->
            <template v-slot:body-cell-enabled="props">
              <q-td :props="props" class="text-center">
                <q-toggle
                  v-model="props.row.enabled"
                  @update:model-value="updateNotificationSetting(props.row)"
                  color="green"
                />
              </q-td>
            </template>

            <!-- Configuration Column -->
            <template v-slot:body-cell-config="props">
              <q-td :props="props" class="text-center">
                <q-btn
                  flat
                  round
                  dense
                  color="blue"
                  icon="settings"
                  @click="openDetailConfigDialog(props.row)"
                >
                  <q-tooltip>ตั้งค่าเพิ่มเติม</q-tooltip>
                </q-btn>
              </q-td>
            </template>
          </q-table>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="ปิด" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Configuration Detail Dialog -->
    <q-dialog v-model="showDetailConfigDialog" persistent>
      <q-card style="min-width: 500px">
        <q-card-section class="row items-center q-pb-none">
          <div class="text-h6">ตั้งค่าแจ้งเตือน - {{ getSensorTypeName(selectedNotification?.sensor_type_id) }}</div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>

        <q-card-section>
          <div v-if="selectedNotification">
            <!-- Bed Position Configuration -->
            <div v-if="selectedNotification.sensor_type_id === 1">
              <div class="text-subtitle1 q-mb-md">ตั้งค่าแจ้งเตือนเมื่ออยู่ในท่าต่าง ๆ</div>
              <q-option-group
                v-model="configData.alert_positions"
                :options="bedPositionOptions"
                type="checkbox"
                color="primary"
              />
            </div>

            <!-- Heart Rate Configuration -->
            <div v-else-if="selectedNotification.sensor_type_id === 2">
              <div class="text-subtitle1 q-mb-md">ตั้งค่าค่าปกติของอัตราการเต้นของหัวใจ</div>
              <div class="row q-gutter-md">
                <q-input
                  v-model.number="configData.threshold_low"
                  label="ค่าต่ำสุด (bpm)"
                  type="number"
                  outlined
                  dense
                  style="width: 200px"
                />
                <q-input
                  v-model.number="configData.threshold_high"
                  label="ค่าสูงสุด (bpm)"
                  type="number"
                  outlined
                  dense
                  style="width: 200px"
                />
              </div>
            </div>

            <!-- SpO2 Configuration -->
            <div v-else-if="selectedNotification.sensor_type_id === 3">
              <div class="text-subtitle1 q-mb-md">ตั้งค่าค่าต่ำสุดของ SpO2</div>
              <q-input
                v-model.number="configData.threshold_low"
                label="ค่าต่ำสุด (%)"
                type="number"
                outlined
                dense
                style="width: 200px"
              />
            </div>

            <!-- Generic Configuration -->
            <div v-else>
              <div class="text-subtitle1 q-mb-md">ตั้งค่าทั่วไป</div>
              <div class="row q-gutter-md">
                <q-input
                  v-model.number="thresholdMin"
                  label="ค่าต่ำสุด"
                  type="number"
                  outlined
                  dense
                  style="width: 200px"
                />
                <q-input
                  v-model.number="thresholdMax"
                  label="ค่าสูงสุด"
                  type="number"
                  outlined
                  dense
                  style="width: 200px"
                />
              </div>
            </div>
          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="ยกเลิก" v-close-popup />
          <q-btn color="primary" label="บันทึก" @click="saveConfiguration" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { api } from 'src/boot/axios'
import { API_ENDPOINTS } from 'src/config/api'
import { Notify } from 'quasar'
import type { QTableProps } from 'quasar'

// TypeScript interfaces
interface Patient {
  id: number
  patient_id: string
  name: string
  age?: number
  gender?: string
  bed_id?: number
  created_at?: string
  updated_at?: string
}

interface SensorType {
  id: number
  name: string
  description?: string
  created_at?: string
  updated_at?: string
}

// Configuration types for different sensor types
interface SensorConfig {
  // Common properties
  enabled?: boolean
  delay?: number
  
  // Threshold can be either number or object with min/max
  threshold?: number | { min?: number; max?: number }
  
  // Bed position sensor specific
  alert_positions?: number[]
  positions?: number[]
  sensitivity?: number
  
  // Heart rate sensor specific
  threshold_low?: number
  threshold_high?: number
  min_rate?: number
  max_rate?: number
  alert_duration?: number
  
  // SpO2 sensor specific
  min_saturation?: number
}

interface NotificationSetting {
  id: number
  patient_id: number
  sensor_type_id: number
  enabled: boolean
  config: SensorConfig
  sensorType?: SensorType
  created_at?: string
  updated_at?: string
}

interface BedPositionOption {
  label: string
  value: number
}

// Reactive data
const search = ref('')
const selectedPatient = ref<Patient | null>(null)
const patients = ref<Patient[]>([])
const notificationSettings = ref<NotificationSetting[]>([])
const sensorTypes = ref<SensorType[]>([])
const loading = ref(false)
const showConfigDialog = ref(false)
const showDetailConfigDialog = ref(false)
const selectedNotification = ref<NotificationSetting | null>(null)
const configData = ref<SensorConfig>({})

// Computed properties for safe threshold access
const thresholdMin = computed({
  get: () => {
    if (typeof configData.value.threshold === 'object' && configData.value.threshold?.min !== undefined) {
      return configData.value.threshold.min
    }
    return 0
  },
  set: (value: number) => {
    if (typeof configData.value.threshold === 'object') {
      configData.value.threshold.min = value
    } else {
      configData.value.threshold = { min: value, max: configData.value.threshold as number || 100 }
    }
  }
})

const thresholdMax = computed({
  get: () => {
    if (typeof configData.value.threshold === 'object' && configData.value.threshold?.max !== undefined) {
      return configData.value.threshold.max
    }
    return 100
  },
  set: (value: number) => {
    if (typeof configData.value.threshold === 'object') {
      configData.value.threshold.max = value
    } else {
      configData.value.threshold = { min: configData.value.threshold as number || 0, max: value }
    }
  }
})

// Computed property for filtered patients
const filteredPatients = computed(() => {
  if (!search.value) {
    return patients.value
  }
  
  const needle = search.value.toLowerCase()
  return patients.value.filter(patient => 
    patient.name.toLowerCase().includes(needle) ||
    patient.patient_id.toString().includes(needle)
  )
})

// Bed position options
const bedPositionOptions: BedPositionOption[] = [
  { label: 'นั่ง (Position 3)', value: 3 },
  { label: 'ลงจากเตียง (Position 4)', value: 4 },
  { label: 'ล้มบนพื้น (Position 5)', value: 5 }
]

// Open notification settings for patient
const openNotificationSettings = async (patient: Patient) => {
  selectedPatient.value = patient
  showConfigDialog.value = true
  await fetchNotificationSettings(patient.patient_id)
}

// Open detail configuration dialog
const openDetailConfigDialog = (notification: NotificationSetting) => {
  selectedNotification.value = notification
  configData.value = JSON.parse(JSON.stringify(notification.config)) // Deep copy
  showDetailConfigDialog.value = true
}

// Fetch patients
const fetchPatients = async () => {
  try {
    loading.value = true
    const response = await api.get(API_ENDPOINTS.PATIENTS)
    patients.value = response.data
  } catch (error) {
    console.error('Error fetching patients:', error)
    Notify.create({
      type: 'negative',
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูลผู้ป่วย'
    })
  } finally {
    loading.value = false
  }
}

// Fetch notification settings for patient
const fetchNotificationSettings = async (patientId: string | number) => {
  try {
    loading.value = true
    const response = await api.get(`${API_ENDPOINTS.NOTIFICATION_SETTINGS}/patient/${patientId}`)
    notificationSettings.value = response.data
  } catch (error) {
    console.error('Error fetching notification settings:', error)
    Notify.create({
      type: 'negative',
      message: 'เกิดข้อผิดพลาดในการดึงการตั้งค่าแจ้งเตือน'
    })
  } finally {
    loading.value = false
  }
}

// Fetch sensor types
const fetchSensorTypes = async () => {
  try {
    const response = await api.get(API_ENDPOINTS.SENSOR_TYPES)
    sensorTypes.value = response.data
  } catch (error) {
    console.error('Error fetching sensor types:', error)
  }
}

// Update notification setting
const updateNotificationSetting = async (notification: NotificationSetting) => {
  try {
    await api.patch(`${API_ENDPOINTS.NOTIFICATION_SETTINGS}/${notification.id}`, {
      enabled: notification.enabled
    })
    
    Notify.create({
      type: 'positive',
      message: `${notification.enabled ? 'เปิด' : 'ปิด'}การแจ้งเตือนแล้ว`
    })
  } catch (error) {
    console.error('Error updating notification setting:', error)
    // Revert the change
    notification.enabled = !notification.enabled
    Notify.create({
      type: 'negative',
      message: 'เกิดข้อผิดพลาดในการอัพเดตการตั้งค่า'
    })
  }
}

// Save configuration
const saveConfiguration = async () => {
  if (!selectedNotification.value) return
  
  try {
    await api.patch(`${API_ENDPOINTS.NOTIFICATION_SETTINGS}/${selectedNotification.value.id}`, {
      config: configData.value
    })
    
    // Update local data
    const index = notificationSettings.value.findIndex(n => n.id === selectedNotification.value?.id)
    if (index >= 0 && notificationSettings.value[index]) {
      notificationSettings.value[index].config = { ...configData.value }
    }
    
    showDetailConfigDialog.value = false
    Notify.create({
      type: 'positive',
      message: 'บันทึกการตั้งค่าแล้ว'
    })
  } catch (error) {
    console.error('Error saving configuration:', error)
    Notify.create({
      type: 'negative',
      message: 'เกิดข้อผิดพลาดในการบันทึกการตั้งค่า'
    })
  }
}

// Get sensor type name
const getSensorTypeName = (sensorTypeId: number | undefined) => {
  if (!sensorTypeId) return '-'
  const sensorType = sensorTypes.value.find(type => type.id === sensorTypeId)
  return sensorType ? sensorType.name : '-'
}

// Pagination label function
function getPaginationLabel(firstRowIndex: number, endRowIndex: number, totalRowsNumber: number) {
  return `${firstRowIndex}-${endRowIndex} จากทั้งหมด ${totalRowsNumber}`
}

// Table columns for patients
const patientColumns: QTableProps['columns'] = [
  {
    name: 'patient_id',
    label: 'รหัสผู้ป่วย',
    field: 'patient_id',
    align: 'left',
    sortable: true
  },
  {
    name: 'name',
    label: 'ชื่อ-นามสกุล',
    field: 'name',
    align: 'left',
    sortable: true
  },
  {
    name: 'age',
    label: 'อายุ',
    field: 'age',
    align: 'center',
    sortable: true
  },
  {
    name: 'gender',
    label: 'เพศ',
    field: 'gender',
    align: 'center',
    sortable: true
  },
  {
    name: 'actions',
    label: 'จัดการ',
    field: '',
    align: 'center'
  }
]

// Table columns for notification settings
const notificationColumns: QTableProps['columns'] = [
  {
    name: 'sensorType',
    label: 'ประเภทเซนเซอร์',
    field: (row: NotificationSetting) => getSensorTypeName(row.sensor_type_id),
    align: 'left',
    sortable: true
  },
  {
    name: 'enabled',
    label: 'เปิด/ปิดการแจ้งเตือน',
    field: 'enabled',
    align: 'center',
    sortable: true
  },
  {
    name: 'config',
    label: 'การตั้งค่า',
    field: 'config',
    align: 'center'
  }
]

// Initialize data
onMounted(() => {
  void fetchPatients()
  void fetchSensorTypes()
})
</script>

<style scoped>
.form-title {
  font-size: 2rem;
  font-family: 'Sarabun', 'Prompt', Arial, sans-serif;
}

/* Patient table styling */
:deep(.patient-table) {
  border: 1px solid #000;
  border-radius: 0;
  width: 100%;
  font-family: 'Sarabun', sans-serif;
  min-height: 600px;
}

:deep(.patient-table thead tr) {
  background-color: #222d32;
  height: 50px !important;
}

:deep(.patient-table thead th) {
  color: white;
  font-size: 16px;
  font-weight: bold;
  border-right: 1px solid #000;
  border-bottom: 1px solid #000;
  padding: 8px 12px;
  text-align: center !important;
  height: 50px !important;
  vertical-align: middle;
}

:deep(.patient-table tbody td) {
  border-right: 1px solid #000;
  border-bottom: 1px solid #000;
  padding: 8px 12px;
  text-align: center !important;
  font-size: 14px !important;
  height: 50px !important;
  vertical-align: middle;
}

:deep(.patient-table tbody tr:nth-child(even)) {
  background-color: #f5f5f5;
}

:deep(.patient-table tbody tr:nth-child(odd)) {
  background-color: #ffffff;
}

:deep(.patient-table tbody tr:hover) {
  background-color: #e3f2fd !important;
}

/* Notification table styling */
:deep(.notification-table) {
  border: 1px solid #ddd;
  border-radius: 4px;
  width: 100%;
}

:deep(.notification-table thead tr) {
  background-color: #f5f5f5;
}

:deep(.notification-table thead th) {
  font-weight: bold;
  border-bottom: 2px solid #ddd;
}

:deep(.notification-table tbody td) {
  border-bottom: 1px solid #eee;
}
</style>