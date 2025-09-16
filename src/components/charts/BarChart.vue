<template>
  <div class="chart-wrapper">
    <Bar :data="barData" :options="options" />
  </div>
</template>

<script setup lang="ts">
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
  chartData: { '0-12': number; '13-18': number; '19-39': number; '40-59': number; '60+': number }
}>()

const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    title: { display: true, text: 'กลุ่มอายุผู้ป่วย' },
  },
}

const barData = {
  labels: ['0-12', '13-18', '19-39', '40-59', '60+'],
  datasets: [
    {
      label: 'จำนวนผู้ป่วย',
      backgroundColor: ['#42A5F5', // 0-12
        '#66BB6A', // 13-18
        '#FFA726', // 19-39
        '#AB47BC', // 40-59
        '#EF5350', // 60+
        ],
      data: [
        props.chartData['0-12'],
        props.chartData['13-18'],
        props.chartData['19-39'],
        props.chartData['40-59'],
        props.chartData['60+'],
      ],
    },
  ],
}
</script>

<style scoped>
.chart-wrapper {
  width: 100%;
  height: 100%;
}
</style>
