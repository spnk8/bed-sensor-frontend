<template>
  <q-page class="q-pa-md bg-page" style="font-family: 'Sarabun', sans-serif">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-lg">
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
        <q-toolbar-title class="form-title text-primary">
          แดชบอร์ดสำหรับผู้ดูแลระบบ
        </q-toolbar-title>
      </div>

      <div class="row items-center">
        <q-toolbar-title class="q-mr-sm text-grey-8">เลือกหัวข้อ:</q-toolbar-title>
        <q-select
          v-model="selectedTopic"
          :options="topicOptions"
          outlined
          dense
          color="primary"
          style="min-width: 300px"
        />
      </div>
    </div>

    <!-- Summary Cards -->
    <div class="row q-gutter-md q-mb-lg items-start">
      <q-card
        v-for="(item, index) in summaryCards"
        :key="index"
        class="col card-summary"
        :style="{ background: item.gradient }"
      >
        <div class="text-h6">{{ item.title }}</div>
        <div class="text-h4 text-bold">{{ item.value }}</div>
      </q-card>
    </div>

    <!-- Charts Row 1 -->
    <div class="row q-col-gutter-md q-mb-lg">
      <q-card class="col-6 q-pa-md card-chart">
        <div class="text-subtitle1 text-bold q-mb-sm text-primary">
          เซ็นเซอร์ที่ใช้งานแล้ว vs ว่าง
        </div>
        <div class="chart-container">
          <PieChartAdmin :chart-data="pieChart" />
        </div>
      </q-card>

      <q-card class="col-6 q-pa-md card-chart">
        <div class="text-subtitle1 text-bold q-mb-sm text-primary">
          ประเภทการแจ้งเตือน (7 วันล่าสุด)
        </div>
        <div class="chart-container">
          <BarChartAdmin :chart-data="notificationBarChart" />
        </div>
      </q-card>
    </div>

    <!-- Charts Row 2 -->
    <div class="row q-col-gutter-md">
      <q-card class="col q-pa-md card-chart">
        <div class="text-subtitle1 text-bold q-mb-sm text-primary">
          แนวโน้มจำนวนการแจ้งเตือน (30 วัน)
        </div>
        <div class="chart-container" style="height: 300px">
          <LineChartAdmin :chart-data="notificationLineChart" />
        </div>
      </q-card>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import api from 'src/services/api.ts'
import PieChartAdmin from 'components/charts/admin/PieChartAdmin.vue'
import BarChartAdmin from 'components/charts/admin/BarChartAdmin.vue'
import LineChartAdmin from 'components/charts/admin/LineChartAdmin.vue'

const selectedTopic = ref('ภาพรวมทั้งหมด')
const topicOptions = ['ภาพรวมทั้งหมด']

const stats = ref({
  patientCount: 0,
  sensorsOnline: 0,
  totalSensors: 0,
  notifications: 0,
  usersCount: 0,
})

const pieChart = ref({ assigned: 0, unassigned: 0 })
const notificationBarChart = ref({ labels: [], series: {} })
const notificationLineChart = ref({ labels: [], series: {} })

// --- Summary Cards ---
const summaryCards = computed(() => [
  {
    title: 'จำนวนผู้ป่วย',
    value: stats.value.patientCount,
    gradient: 'linear-gradient(135deg, #42A5F5, #1E88E5)',
  },
  {
    title: 'เซ็นเซอร์ที่ออนไลน์',
    value: `${stats.value.sensorsOnline} / ${stats.value.totalSensors}`,
    gradient: 'linear-gradient(135deg, #42A5F5, #1E88E5)',
  },
  {
    title: 'จำนวนการแจ้งเตือน',
    value: stats.value.notifications,
    gradient: 'linear-gradient(135deg, #42A5F5, #1E88E5)',
  },
  {
    title: 'จำนวนผู้ใช้งาน',
    value: stats.value.usersCount,
    gradient: 'linear-gradient(135deg, #42A5F5, #1E88E5)',
  },
])

async function fetchAll() {
  try {
    const [statsRes, pieRes, barRes, lineRes] = await Promise.all([
      api.getAdminDashboardStats(),
      api.getAdminSensorPie(),
      api.getAdminNotificationsPerDay(),
      api.getAdminNotificationsPerHour(),
    ])

    stats.value = {
      ...statsRes.data,
      notifications: (Object.values(lineRes.data.series).flat() as number[]).reduce(
        (a, b) => a + b,
        0,
      ),
    }

    pieChart.value = pieRes.data
    notificationBarChart.value = barRes.data
    notificationLineChart.value = lineRes.data
  } catch (err) {
    console.error('fetchAll error', err)
  }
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
  width: 100%;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}
.card-summary:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.25);
}

.card-chart {
  border-radius: 12px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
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
