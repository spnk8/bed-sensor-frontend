<template>
  <q-page class="q-pa-md bg-page" style="font-family: 'Sarabun', sans-serif">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-lg">
      <div class="row items-center">
        <q-icon
          name="local_hospital"
          size="md"
          color="primary"
          class="q-mr-sm"
          style="vertical-align: middle"
        />
        <q-toolbar-title class="form-title text-primary">แดชบอร์ดสำหรับพยาบาล</q-toolbar-title>
      </div>

      <div class="row items-center">
        <q-toolbar-title class="q-mr-sm text-grey-8">เลือกหัวข้อ:</q-toolbar-title>
        <q-select
          v-model="selectedTopic"
          :options="topicOptions"
          outlined
          dense
          color="primary"
          style="min-width: 250px"
        />

        <q-btn
          flat
          round
          color="primary"
          icon="apartment"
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
      <q-card
        v-for="(item, i) in summaryCards"
        :key="i"
        class="col card-summary cursor-pointer"
        :style="{ background: item.gradient }"
      >
        <div class="text-h6">{{ item.title }}</div>
        <div class="text-h4 text-bold">{{ item.value }}</div>
      </q-card>
    </div>

    <!-- Charts Row 1 -->
    <div class="row q-col-gutter-md q-mb-lg">
      <q-card class="col-6 q-pa-md card-chart">
        <div class="text-subtitle1 text-bold q-mb-sm text-primary">เพศผู้ป่วย</div>
        <div class="chart-container">
          <PieChart :chart-data="genderChart" />
        </div>
      </q-card>

      <q-card class="col-6 q-pa-md card-chart">
        <div class="text-subtitle1 text-bold q-mb-sm text-primary">อายุผู้ป่วย</div>
        <div class="chart-container">
          <BarChart :chart-data="ageBarChart" />
        </div>
      </q-card>
    </div>

    <!-- Charts Row 2 -->
    <div class="row q-col-gutter-md">
      <q-card class="col q-pa-md card-chart">
        <div class="text-subtitle1 text-bold q-mb-sm text-primary">แนวโน้มการ Admit (30 วัน)</div>
        <div class="chart-container" style="height: 300px">
          <LineChart :chart-data="admitLineChart" />
        </div>
      </q-card>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useAuthStore } from 'src/stores/authStore/authStore.ts'
import api from 'src/services/api.ts'
import PieChart from 'components/charts/PieChart.vue'
import BarChart from 'components/charts/BarChart.vue'
import LineChart from 'components/charts/LineChart.vue'

// --- State ---
const selectedTopic = ref('ภาพรวม')
const topicOptions = ['ภาพรวม', 'หัวข้อที่ 1', 'หัวข้อที่ 2']
const isSiteMode = ref(false)

const stats = ref({
  patientCount: 0,
  availableBeds: 0,
  totalBeds: 0,
  notifications: 0,
  completedPatients: 0,
})

const genderChart = ref<{ male: number; female: number }>({ male: 0, female: 0 })
const ageBarChart = ref({
  '0-17': 0,
  '18-29': 0,
  '30-44': 0,
  '45-59': 0,
  '60-74': 0,
  '75+': 0,
})
const admitLineChart = ref<{ labels: string[]; values: number[] }>({ labels: [], values: [] })

// --- Auth ---
const authStore = useAuthStore()
authStore.loadLocalStorage()
const username = ref(authStore.currentUser?.user_name || 'nurse')

// --- Summary Cards ---
const summaryCards = computed(() => [
  {
    title: 'จำนวนผู้ป่วย',
    value: stats.value.patientCount,
    gradient: 'linear-gradient(135deg, #42A5F5, #1E88E5)',
  },
  {
    title: 'เตียงที่ว่าง',
    value: `${stats.value.availableBeds} / ${stats.value.totalBeds}`,
    gradient: 'linear-gradient(135deg, #66BB6A, #43A047)',
  },
  {
    title: 'จำนวนการแจ้งเตือน',
    value: stats.value.notifications,
    gradient: 'linear-gradient(135deg, #FFA726, #FB8C00)',
  },
  {
    title: 'ผู้ป่วยที่รักษาเสร็จ',
    value: stats.value.completedPatients,
    gradient: 'linear-gradient(135deg, #AB47BC, #8E24AA)',
  },
])

// --- Mapping functions ---
function mapGenderToChart(rows: { gender_label: string; patient: number }[]) {
  const obj = { male: 0, female: 0 }
  rows.forEach((r) => {
    if (r.gender_label.trim() === 'ชาย') obj.male = r.patient
    if (r.gender_label.trim() === 'หญิง') obj.female = r.patient
  })
  genderChart.value = { ...obj }
}

function mapAgeGroupsToBar(rows: { age_band: string; patients: number }[]) {
  const obj = { ...ageBarChart.value }
  rows.forEach((r) => {
    const key = r.age_band?.trim()?.replace('–', '-') as keyof typeof obj
    if (key in obj) obj[key] = r.patients
  })
  ageBarChart.value = { ...obj }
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
  color: white;
  padding: 16px;
  border-radius: 24px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
  width: 100%;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}
.card-summary:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.25);
}

.card-chart {
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.chart-container {
  height: 240px;
}

.text-h4 {
  font-size: 1.75rem;
}

.text-h6 {
  font-size: 1.1rem;
}
</style>
