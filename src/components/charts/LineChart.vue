<template>
  <div class="chart-wrapper">
    <Line :data="lineData" :options="options" />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { Line } from 'vue-chartjs'
import type { ChartData } from 'chart.js'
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

// Props
const props = defineProps<{ chartData: { labels: string[]; values: number[] } }>()

// Chart options
const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false }, title: { display: true, text: 'แนวโน้มการ Admit' } },
  scales: {
    x: { title: { display: true, text: 'วันที่' } },
    y: { beginAtZero: true, title: { display: true, text: 'จำนวนผู้ป่วย' } },
  },
}

// Reactive chart data
const lineData = ref<ChartData<'line'>>({
  labels: [],
  datasets: [
    {
      label: 'จำนวน Admit',
      data: [],
      borderColor: '#42A5F5',
      backgroundColor: 'rgba(66,165,245,0.3)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#42A5F5',
      pointBorderColor: '#fff',
      pointRadius: 4,
    },
  ],
})

// Watch for prop changes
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
          backgroundColor: 'rgba(66,165,245,0.3)',
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#42A5F5',
          pointBorderColor: '#fff',
          pointRadius: 4,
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
  height: 100%;
}
</style>
