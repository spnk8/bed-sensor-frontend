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
        <q-card class="q-ml-md"
          ><div>
            <q-icon
              v-for="size in ['md']"
              :key="size"
              :size="size"
              name="info"
              class="text-h5 q-mr-sm"
              style="display: inline-block; vertical-align: middle"
            />
            <q-icon
              v-for="size in ['md']"
              :key="size"
              :size="size"
              name="info"
              class="text-h5 q-mr-sm"
              style="display: inline-block; vertical-align: middle"
            /></div
        ></q-card>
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
        <div class="text-h4">{{ stats.availableBeds }} จาก {{ stats.totalBeds }}</div>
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
          <PieChart :chart-data="charts.gender" />
        </div>
      </q-card>

      <q-card class="col-6 q-pa-md card-chart">
        <div class="text-subtitle1 text-bold q-mb-sm">อายุผู้ป่วย</div>
        <div class="chart-container">
          <BarChart :chart-data="charts.ageGroups" />
        </div>
      </q-card>
    </div>

    <!-- Charts Row 2 -->
    <div class="row q-col-gutter-md">
      <q-card class="col q-pa-md card-chart">
        <div class="text-subtitle1 text-bold q-mb-sm">แนวโน้มการ Admit</div>
        <div class="chart-container">
          <LineChart :chart-data="charts.admitTrend" />
        </div>
      </q-card>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import PieChart from 'components/charts/PieChart.vue'
import BarChart from 'components/charts/BarChart.vue'
import LineChart from 'components/charts/LineChart.vue'

// mock dropdown
const selectedTopic = ref('หัวข้อที่ 1')
const topicOptions = ['หัวข้อที่ 1', 'หัวข้อที่ 2', 'หัวข้อที่ 3']

// mock ข้อมูล
const stats = {
  patientCount: 421,
  availableBeds: 10,
  totalBeds: 431,
  notifications: 421,
  completedPatients: 120,
}

const charts = {
  gender: { male: 143, female: 278 },
  ageGroups: { '0-12': 30, '13-18': 50, '19-39': 200, '40-59': 100, '60+': 41 },
  admitTrend: {
    '2025-09-01': 5,
    '2025-09-02': 12,
    '2025-09-03': 9,
    '2025-09-04': 15,
    '2025-09-05': 8,
    '2025-09-06': 20,
    '2025-09-07': 17,
  },
}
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
  height: 240px; /* คุมขนาด chart */
}
</style>
