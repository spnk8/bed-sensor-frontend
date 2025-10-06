<template>
  <div class="chart-wrapper">
    <Line :data="lineData" :options="options" />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { Line } from 'vue-chartjs'
import type { ChartData, ChartOptions } from 'chart.js'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Filler,
} from 'chart.js'

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Filler,
)

const props = defineProps<{ chartData: { labels: string[]; values: number[] } }>()

// ✅ Chart options แบบไม่มี datalabels หรือ text ใด ๆ
const options: ChartOptions<'line'> = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
    title: {
      display: false,
    },
    tooltip: {
      enabled: true, // ✅ ยังให้ hover ได้
      backgroundColor: 'rgba(50,50,50,0.8)',
      titleFont: {
        size: 14,
        weight: 'bold' as const,
      },
      bodyFont: {
        size: 13,
        weight: 'normal' as const,
      },
      padding: 10,
    },
    // ❌ ปิด plugin datalabels โดยชัดเจน
    datalabels: {
      display: false,
    },
  },
  elements: {
    point: {
      radius: 3,
      hoverRadius: 6,
      borderWidth: 2,
      backgroundColor: '#42A5F5',
      // ✅ ไม่มี label บนจุด
    },
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: { color: '#444', font: { family: 'Sarabun' } },
    },
    y: {
      beginAtZero: true,
      grid: { color: 'rgba(0,0,0,0.05)' },
      ticks: { color: '#444', font: { family: 'Sarabun' } },
    },
  },
}

// ✅ Reactive Chart Data
const lineData = ref<ChartData<'line'>>({
  labels: [],
  datasets: [
    {
      label: 'จำนวน Admit',
      data: [],
      borderColor: '#42A5F5',
      backgroundColor: 'rgba(66,165,245,0.25)',
      fill: true,
      tension: 0.4,
      pointRadius: 3,
      // ❌ ไม่เพิ่ม property ที่เกี่ยวกับ label
    },
  ],
})

// ✅ Watch สำหรับอัปเดตข้อมูลใหม่
watch(
  () => props.chartData,
  (newData) => {
    if (!newData) return
    lineData.value = {
      labels: [...newData.labels],
      datasets: [
        {
          label: 'จำนวน Admit',
          data: [...newData.values],
          borderColor: '#42A5F5',
          backgroundColor: 'rgba(66,165,245,0.25)',
          fill: true,
          tension: 0.4,
          pointRadius: 3,
        },
      ],
    }
  },
  { deep: true, immediate: true },
)
</script>

<style scoped>
.chart-wrapper {
  width: 100%;
  height: 300px;
}
</style>
