<template>
  <div class="chart-wrapper">
    <Bar :data="barData" :options="options" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Bar } from 'vue-chartjs'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from 'chart.js'

ChartJS.register(Title, Tooltip, Legend, CategoryScale, LinearScale, BarElement)

const props = defineProps<{
  chartData: {
    '0-17': number
    '18-29': number
    '30-44': number
    '45-59': number
    '60-74': number
    '75+': number
  }
}>()

const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    title: { display: true, text: 'กลุ่มอายุผู้ป่วย' },
  },
}

// ✅ ใช้ computed ให้ reactive ต่อ props.chartData
const barData = computed(() => ({
  labels: ['0-17', '18-29', '30-44', '45-59', '60-74', '75+'],
  datasets: [
    {
      label: 'จำนวนผู้ป่วย',
      backgroundColor: ['#42A5F5', '#66BB6A', '#FFA726', '#AB47BC', '#EF5350', '#29B6F6'],
      data: [
        props.chartData['0-17'],
        props.chartData['18-29'],
        props.chartData['30-44'],
        props.chartData['45-59'],
        props.chartData['60-74'],
        props.chartData['75+'],
      ],
    },
  ],
}))
</script>

<style scoped>
.chart-wrapper {
  width: 100%;
  height: 100%;
}
</style>
