<template>
  <q-page class="q-pa-md bg-page" style="overflow: hidden; font-family: 'Sarabun', sans-serif">
    <div class="row items-center">
      <div>
        <q-icon
          v-for="size in ['md']"
          :key="size"
          :size="size"
          name="info"
          class="text-h5 q-mr-sm"
          style="display: inline-block; vertical-align: middle"
        />
      </div>
      <q-toolbar-title style="vertical-align: middle" class="form-title">
        ข้อมูลผู้ป่วย
      </q-toolbar-title>
    </div>

    <div class="row q-col-gutter-md q-pa-md" style="max-width: 100%; height: 300px">
      <!-- Info -->
      <div class="col-10">
        <q-card-section
          class="text-white q-pa-sm text-center"
          style="font-size: 20px; background-color: #222d32"
        >
          <strong class="center">ข้อมูลผู้ป่วย</strong
          ><q-btn dense round flat icon="more_vert" size="md" class="absolute-right">
            <q-menu>
              <q-list style="min-width: 150px">
                <q-item
                  clickable
                  v-close-popup
                  @click="patientInfo && editData(patientInfo.patient_id)"
                >
                  <q-item-section>แก้ไขข้อมูล</q-item-section>
                </q-item>
                <q-item
                  clickable
                  v-close-popup
                  @click="patientInfo && confirmDelete(patientInfo.patient_id)"
                >
                  <q-item-section>ลบข้อมูล</q-item-section>
                </q-item>
              </q-list>
            </q-menu>
          </q-btn>
        </q-card-section>
        <q-card class="q-pa-md bordered black-border" style="height: 275px">
          <q-card-section class="row">
            <div class="col-3 flex flex-center">
              <q-avatar size="200px" class="q-mr-md">
                <!-- image patient -->
                <img :src="patientImageUrl" />
              </q-avatar>
              <div class="text-h6">หมายเลขประจำตัว {{ patientInfo?.patient_id }}</div>
            </div>

            <div class="col-5">
              <div class="text-subtitle1 font-info">
                <strong>ชื่อ-นามสกุล : </strong>{{ patientInfo?.name }}
              </div>
              <div class="text-subtitle1 font-info">
                <strong>เพศ : </strong><span v-if="patientInfo?.sex === 'F'">หญิง</span>
                <span v-else-if="patientInfo?.sex === 'M'">ชาย</span>
              </div>
              <div class="text-subtitle1 font-info">
                <strong>อายุ : </strong>{{ patientInfo?.age }} ปี
              </div>
              <div class="note-text font-info">
                <strong>หมายเหตุ :</strong>
                {{ patientInfo?.remark ?? 'ไม่มีหมายเหตุ' }}
              </div>
            </div>

            <div class="col-4">
              <div class="text-subtitle1 font-info">
                <strong>ห้องพัก/เตียง :</strong>
                ห้อง {{ patientInfo?.room_id }}/เตียง {{ patientInfo?.bed_id }}
              </div>
              <div class="text-subtitle1 font-info">
                <strong>วันที่เข้ารักษา : </strong
                >{{ patientInfo?.admitDate?.toLocaleDateString() }}
              </div>
              <div class="text-subtitle1 font-info">
                <strong>เบอร์ญาติ : </strong> {{ patientInfo?.telFam }}
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- HeartRate -->
      <div class="col-2">
        <q-card-section
          class="text-white q-pa-sm text-center"
          style="font-size: 20px; background-color: #222d32"
        >
          <strong>อัตราการเต้นหัวใจ</strong>
        </q-card-section>
        <q-card class="q-pa-md flex flex-center bordered black-border" style="height: 275px">
          <q-card-section class="full-width flex flex-center column">
            <img src="/bedicon/heart-rate.png" alt="Heart Rate Icon" class="icon-image" />
            <div class="text-h4 q-mt-md">
              {{ patientStore.getHeartRateDisplay(patientInfo?.heartRate || 0) }}{{ (patientInfo?.heartRate || 0) !== -1 ? ' bpm' : '' }}
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <div
      class="row q-col-gutter-md q-pa-md"
      style="max-width: 100%; height: 300px; margin-top: 30px"
    >
      <!-- Position -->
      <div class="col col-3">
        <div style="margin-bottom: 12px">
          <q-card-section
            class="text-white q-pa-sm text-center"
            style="font-size: 20px; background-color: #222d32"
          >
            <strong class="center">ตำแหน่งผู้ป่วย</strong>
          </q-card-section>
          <q-card class="q-pa-md bordered black-border" style="height: 250px">
            <div class="text-subtitle1 flex-center column text-bold">
              {{ patientInfo?.positionLabel }}
            </div>

            <div class="flex-center column">
              <q-img
                :src="patientInfo?.positionImage"
                alt="position"
                class="image-position"
                contain
              />
            </div>
          </q-card>
        </div>
        <q-card-section
          class="text-white q-pa-sm text-center"
          style="font-size: 20px; background-color: #222d32"
        >
          <strong class="center">ระยะเวลาที่ไม่อยู่เตียง</strong>
        </q-card-section>
        <q-card
          class="q-pa-md full-width flex flex-center column bordered black-border"
          style="height: 110px"
        >
          <div class="text-h4">270 min(4.5)</div>
        </q-card>
      </div>

      <!-- Status -->
      <div class="col col-2">
        <div class="col col-2">
          <div style="margin-bottom: 12px">
            <q-card-section
              class="text-white q-pa-sm text-center"
              style="font-size: 20px; background-color: #222d32"
            >
              <strong class="center">สถานะ</strong>
            </q-card-section>
            <q-card class="q-pa-md flex flex-center bordered black-border" style="height: 100px">
              <img
                :src="patientInfo?.status === 1 ? '/bedicon/mark.png' : '/bedicon/check.png'"
                alt="Status Icon"
                class="status-icon"
              />
              <div class="text-h5">
                {{ patientInfo?.status === 1 ? 'อยู่ในเกณฑ์อันตราย' : 'อยู่ในเกณฑ์ปลอยภัย' }}
              </div>
            </q-card>
          </div>
        </div>

        <!-- Blood Oxygen -->
        <div style="margin-bottom: 12px">
          <q-card-section
            class="text-white q-pa-sm text-center"
            style="font-size: 20px; background-color: #222d32"
          >
            <strong class="center">ออกซิเจนในเลือด</strong>
          </q-card-section>
          <q-card class="q-pa-md bordered black-border" style="height: 100px">
            <div class="text-subtitle1 flex flex-center column">%SpO2</div>
            <div class="text-h3 flex flex-center column">{{ patientStore.getOxygenDisplay(patientInfo?.oxygen || 0) }}</div>
          </q-card>
        </div>
        <!-- Getup Bed -->
        <div>
          <q-card-section
            class="text-white q-pa-sm text-center"
            style="font-size: 20px; background-color: #222d32"
          >
            <strong class="center">จำนวนที่ลุกออกจากเตียง</strong>
          </q-card-section>
          <q-card
            class="q-pa-md flex flex-center column bordered black-border"
            style="height: 100px"
          >
            <div class="text-subtitle1 text-grey-6">ที่ผ่านมา 24 ชม</div>
            <div class="text-h5">จำนวน 3 ครั้ง</div>
          </q-card>
        </div>
      </div>

      <!-- Chart -->
      <div class="col col-7">
        <div class="col-4" style="margin-bottom: 12px">
          <q-card-section
            class="text-white q-pa-sm text-center"
            style="font-size: 20px; background-color: #222d32"
          >
            <strong class="center">การนอนหลับ (24 ชม. ที่ผ่านมา)</strong>
          </q-card-section>
          <q-card class="q-pa-md bordered black-border" style="height: 200px">
            <canvas ref="JSChart"></canvas>
          </q-card>
        </div>
        <div class="col-4">
          <q-card-section
            class="text-white q-pa-sm text-center"
            style="font-size: 20px; background-color: #222d32"
          >
            <strong class="center">คุณภาพการนอนหลับ (24 ชม. ที่ผ่านมา)</strong>
          </q-card-section>
          <q-card class="q-pa-md bordered black-border" style="height: 159px">
            <div class="row no-wrap">
              <!-- ซ้าย -->
              <div class="col-6 sleep-left">
                <div>
                  <div class="text-grey-7">จำนวนเวลาที่นอนหลับ</div>
                  <div class="text-h5"><strong>501min (8.3 h)</strong></div>
                  <div class="text-grey-7">จำนวนเวลาที่นอนหลับลึก</div>
                  <div class="text-h5"><strong>180min (3.0 h)</strong></div>
                </div>
              </div>

              <!-- ขวา -->
              <div class="col-6 flex flex-center">
                <div class="text-h4"><strong>คุณภาพการนอนดี</strong></div>
              </div>
            </div>
          </q-card>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { usePatientStore } from 'src/stores/patientStore/patientStore'
import { useRoute, useRouter } from 'vue-router'
import { computed, onMounted, onActivated, ref, watch } from 'vue'
import { useDialogStore } from 'stores/dialogStore/dialogStore'
import { useWebSocket } from 'src/composables/useWebSocket'
import { Chart, registerables } from 'chart.js'
import { API_CONFIG } from 'src/config/api'

const dialogStore = useDialogStore()
const patientStore = usePatientStore()
const route = useRoute()
const router = useRouter()
const { patientVitals } = useWebSocket()
const JSChart = ref<HTMLCanvasElement | null>(null)
Chart.register(...registerables)

// ฟังก์ชันสำหรับโหลดข้อมูลผู้ป่วย
const loadPatientData = async () => {
  const patientId = Number(route.params.patient_id)
  try {
    await patientStore.fetchPatientById(patientId)
  } catch (err) {
    console.error('Error loading patient data:', err)
  }
}

// ฟังก์ชันสำหรับสร้างกราф
const initializeChart = () => {
  if (!JSChart.value) return
  new Chart(JSChart.value, {
    type: 'line',
    data: {
      labels: Array.from({ length: 24 }, (_, i) => i.toString()), // 0-23 ชั่วโมง
      datasets: [
        {
          label: 'ชั่วโมงการนอน (นาที)',
          data: [60, 60, 60, 60, 60, 60, 50, 10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10, 50],
          borderColor: '#3f51b5',
          backgroundColor: 'rgba(63, 81, 181, 0.3)', // พื้นที่สีฟ้าใต้เส้น
          fill: true,
          pointBackgroundColor: '#fff',
          pointBorderColor: '#3f51b5',
          pointRadius: 5,
          tension: 0.3, // เส้นโค้ง
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { min: 0, max: 100 },
      },
    },
  })
}

onMounted(async () => {
  patientStore.forceResetLoading()
  await loadPatientData()
  initializeChart()
})

onActivated(async () => {
  patientStore.forceResetLoading()
  await loadPatientData()
})

// Watch route params เมื่อมีการเปลี่ยน patient ID
watch(() => route.params.patient_id, async (newId) => {
  if (newId) {
    await loadPatientData()
  }
})

const patientInfo = computed(() => {
  const patient = patientStore.patientData
  if (!patient) return null
  const liveVitals = patientVitals.value.find((p) => p.id === patient.patient_id) ?? {
    heartRate: patient.heartRate,
    oxygen: patient.oxygen,
    position: patient.position,
    status: patient.status,
  }

  const updatedPatient = {
    ...patient,
    heartRate: liveVitals.heartRate,
    oxygen: liveVitals.oxygen,
    positionLabel: patientStore.getPositionLabel(liveVitals.position),
    positionImage: patientStore.getImagePosition(liveVitals.position),
    statusLabel: patientStore.getStatusLabel(liveVitals.status),
    sexLabel: patientStore.getSexLabel(patient.sex),
    age: patientStore.calculateAge(patient.birthDate),
  }

  return updatedPatient
})

//ไปหน้าแก้ไข
const editData = (id: number) => router.push(`/patientform-page/${id}`)

//ลบข้อมูล
const confirmDelete = async (id: number) => {
  const isConfirmed = await dialogStore.openDialog(
    'คุณต้องการลบข้อมูลนี้ใช่หรือไม่?',
    'confirm-cancel',
  )

  if (isConfirmed) {
    await patientStore.deletePatient(id)
    router.go(-1)
  }
}
const patientImageUrl = computed(() => {
  const image = patientInfo.value?.image
  if (image) {
    return image.startsWith('/uploads/') ? `${API_CONFIG.BASE_URL}${image}` : image
  }
  return '/bedicon/bed.jpg'
})
</script>

<style scoped>
.form-title {
  font-size: 2rem;
  font-family: 'Sarabun', 'Prompt', Arial, sans-serif;
}
.patient-container {
  border: 1px solid #ddd;
  overflow: hidden;
  background: white;
  width: 100%;
}

.icon-image {
  width: 150px;
  height: 150px;
  object-fit: contain;
}

.image-position {
  width: 200px;
  height: 200px;
}

.black-border {
  border: 1px solid black;
}

.status-icon {
  width: 50px;
  height: auto;
  margin-right: 8px;
}

.font-info {
  font-size: 14pt;
}

.sleep-left {
  border-right: 2px solid black;
  padding-right: 8px;
  text-align: center;
}

.note-text {
  word-wrap: break-word;
  white-space: normal;
  overflow-wrap: break-word;
}
</style>
