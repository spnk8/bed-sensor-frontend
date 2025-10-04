<template>
  <div class="chart-wrapper">
    <Pie :data="pieData" :options="options" />
  </div>
</template>

<script setup lang="ts">
import { Pie } from 'vue-chartjs'
import { Chart as ChartJS, Title, Tooltip, Legend, ArcElement } from 'chart.js'
import { computed } from 'vue'

ChartJS.register(Title, Tooltip, Legend, ArcElement)

const props = defineProps<{
  chartData: { male: number; female: number }
}>()

const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: 'bottom' as const },
  },
}

// ใช้ computed ให้ pieData ติดตาม props.chartData
const pieData = computed(() => ({
  labels: ['ชาย', 'หญิง'],
  datasets: [
    {
      backgroundColor: ['#42A5F5', '#EF5350'],
      data: [props.chartData.male, props.chartData.female],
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
