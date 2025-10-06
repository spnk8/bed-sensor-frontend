<template>
  <q-page class="q-pa-md bg-page" style="font-family: 'Sarabun', sans-serif">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-lg">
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
        แดชบอร์ด Overview
      </q-toolbar-title>
      <div class="row items-center">
        <q-toolbar-title style="vertical-align: middle"> เลือกหัวข้อ: </q-toolbar-title>
        <q-select
          v-model="selectedTopic"
          :options="topicOptions"
          outlined
          dense
          style="min-width: 300px"
        />

        <!-- ปุ่ม Toggle Site Mode แบบ icon only + tooltip -->
        <q-btn
          flat
          round
          color="primary"
          icon="local_hospital"
          class="q-ml-md"
          size="20px"
          @click="toggleSiteMode"
        >
          <q-tooltip :offset="[0, 10]">
            {{ isSiteMode ? 'แสดงทั้งหมด' : 'แผนกของฉัน' }}
          </q-tooltip>
        </q-btn>
      </div>
    </div>

    <!-- Summary Cards -->
    <div class="row q-gutter-md q-mb-lg items-start">
      <q-card class="col card-summary">
        <div class="text-h6">จำนวนผู้ป่วย</div>
        <div class="text-h4">{{ stats.patientCount }}</div>
      </q-card>

      <q-card class="col card-summary">
        <div class="text-h6">เตียงที่ว่าง</div>
        <div class="text-h4">
          {{ stats.availableBeds }}
          <span class="text-subtitle1">จาก {{ stats.totalBeds }}</span>
        </div>
      </q-card>

      <q-card class="col card-summary">
        <div class="text-h6">จำนวนการแจ้งเตือน</div>
        <div class="text-h4">{{ stats.notifications }}</div>
      </q-card>

      <q-card class="col card-summary">
        <div class="text-h6">ผู้ป่วยที่รักษาเสร็จ</div>
        <div class="text-h4">{{ stats.completedPatients }}</div>
      </q-card>
    </div>

    <!-- Charts Row 1 -->
    <div class="row q-col-gutter-md q-mb-lg">
      <q-card class="col-6 q-pa-md card-chart">
        <div class="text-subtitle1 text-bold q-mb-sm">เพศผู้ป่วย</div>
        <div class="chart-container">
          <PieChart :chart-data="genderChart" />
        </div>
      </q-card>

      <q-card class="col-6 q-pa-md card-chart">
        <div class="text-subtitle1 text-bold q-mb-sm">อายุผู้ป่วย</div>
        <div class="chart-container">
          <BarChart :chart-data="ageBarChart" />
        </div>
      </q-card>
    </div>

    <!-- Charts Row 2 -->
    <div class="row q-col-gutter-md">
      <q-card class="col q-pa-md card-chart">
        <div class="text-subtitle1 text-bold q-mb-sm">แนวโน้มการ Admit (30 วัน)</div>
        <div class="chart-container" style="height: 300px">
          <LineChart :chart-data="admitLineChart" />
        </div>
      </q-card>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuthStore } from 'src/stores/authStore/authStore.ts'
import api from 'src/services/api.ts'
import PieChart from 'components/charts/PieChart.vue'
import BarChart from 'components/charts/BarChart.vue'
import LineChart from 'components/charts/LineChart.vue'

// --- State ---
const selectedTopic = ref('Overview')
const topicOptions = ['หัวข้อที่ 1', 'หัวข้อที่ 2', 'หัวข้อที่ 3']

// --- Toggle Site Mode ---
const isSiteMode = ref(false)

const stats = ref({
  patientCount: 0,
  availableBeds: 0,
  totalBeds: 0,
  notifications: 0,
  completedPatients: 0,
})

const genderChart = ref<{ male: number; female: number }>({ male: 0, female: 0 })
const ageBarChart = ref<{
  '0-17': number
  '18-29': number
  '30-44': number
  '45-59': number
  '60-74': number
  '75+': number
}>({
  '0-17': 0,
  '18-29': 0,
  '30-44': 0,
  '45-59': 0,
  '60-74': 0,
  '75+': 0,
})

const admitLineChart = ref<{ labels: string[]; values: number[] }>({
  labels: [],
  values: [],
})

// --- Auth ---
const authStore = useAuthStore()
authStore.loadLocalStorage()
const username = ref(authStore.currentUser?.user_name || 'nurse2')

// --- Mapping functions ---
function mapGenderToChart(rows: { gender_label: string; patient: number }[]) {
  const obj = { male: 0, female: 0 }
  rows.forEach((r) => {
    const gender = (r.gender_label || '').trim()
    const patients = Number(r.patient) || 0
    if (gender === 'ชาย') obj.male = patients
    if (gender === 'หญิง') obj.female = patients
  })
  genderChart.value = { ...obj }
}

function mapAgeGroupsToBar(rows: { age_band: string; patients: number }[]) {
  const obj = { '0-17': 0, '18-29': 0, '30-44': 0, '45-59': 0, '60-74': 0, '75+': 0 }
  rows.forEach((r) => {
    const key = (r.age_band || '').trim().replace('–', '-')
    const val = Number(r.patients ?? 0)
    if (key in obj && !isNaN(val)) obj[key as keyof typeof obj] += val
  })
  ageBarChart.value = obj
}

function mapAdmitToLine(rows: { date: string; cnt?: number }[]) {
  return {
    labels: rows.map((r) => r.date),
    values: rows.map((r) => r.cnt ?? 0),
  }
}

// --- Fetch all data ---
async function fetchAll() {
  if (!username.value) return

  try {
    const [statsRes, genderRes, ageRes, trendRes] = await Promise.all([
      api.getDashboardStats(username.value, isSiteMode.value),
      api.getDashboardGender(username.value, isSiteMode.value),
      api.getDashboardAgeGroups(username.value, isSiteMode.value),
      api.getDashboardAdmitTrend(username.value, 30, isSiteMode.value),
    ])

    Object.assign(stats.value, statsRes.data)
    mapGenderToChart(genderRes.data)
    mapAgeGroupsToBar(ageRes.data)
    admitLineChart.value = mapAdmitToLine(trendRes.data)
  } catch (err) {
    console.error('fetchAll error', err)
  }
}
function toggleSiteMode() {
  isSiteMode.value = !isSiteMode.value
  void fetchAll()
}
onMounted(fetchAll)
</script>

<style scoped>
.form-title {
  font-size: 2rem;
  font-family: 'Sarabun', 'Prompt', Arial, sans-serif;
}

.card-summary {
  background-color: #2196f3;
  color: white;
  padding: 16px;
  border-radius: 24px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
  width: 100%;
}

.card-chart {
  border-radius: 12px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}

.chart-container {
  height: 240px;
}
</style>
