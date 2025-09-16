<template>
  <div class="chart-wrapper">
    <Line :data="lineData" :options="options" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Line } from 'vue-chartjs'
import type { ChartData, ChartDataset } from 'chart.js'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
} from 'chart.js'

ChartJS.register(Title, Tooltip, Legend, LineElement, PointElement, CategoryScale, LinearScale)

const props = defineProps<{
  chartData: Record<string, number>
}>()

const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    title: { display: true, text: 'แนวโน้มการ Admit' },
  },
}

const labels = Object.keys(props.chartData)
const lineData = ref<ChartData<'line', number[], string>>({
  labels,
  datasets: [
    {
      label: 'จำนวน Admit',
      borderColor: '#42A5F5',
      backgroundColor: '#42A5F5', // placeholder ก่อน
      fill: true,
      tension: 0.4,
      data: labels.map((date) => props.chartData[date] as number),
      pointBackgroundColor: '#42A5F5',
      pointBorderColor: '#fff',
      pointRadius: 4,
    },
  ],
})
onMounted(() => {
  const chartCanvas = document.querySelector<HTMLCanvasElement>('.chart-wrapper canvas')
  if (!chartCanvas) return
  const ctx = chartCanvas.getContext('2d')
  if (!ctx) return

  const gradient = ctx.createLinearGradient(0, 0, 0, chartCanvas.height)
  gradient.addColorStop(0, 'rgba(66, 165, 245, 0.5)')
  gradient.addColorStop(1, 'rgba(66, 165, 245, 0)')

  const dataset: ChartDataset<'line', number[]> | undefined = lineData.value.datasets?.[0]
  if (dataset) {
    dataset.backgroundColor = gradient as unknown as string // type-safe workaround
  }
})

</script>

<style scoped>
.chart-wrapper {
  width: 100%;
  height: 100%;
}
</style>
