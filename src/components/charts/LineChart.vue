<template>
  <div class="chart-wrapper">
    <Line :data="lineData" :options="options" />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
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

const props = defineProps<{ chartData: { labels: string[]; values: number[] } }>()

const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false }, title: { display: true, text: 'แนวโน้มการ Admit' } },
}

const lineData = ref<ChartData<'line', number[], string>>({
  labels: [],
  datasets: [
    {
      label: 'จำนวน Admit',
      data: [],
      borderColor: '#42A5F5',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#42A5F5',
      pointBorderColor: '#fff',
      pointRadius: 4,
      backgroundColor: '#42A5F5',
    },
  ],
})

// Watch prop and update chart
watch(
  () => props.chartData,
  async (newData) => {
    if (!newData) return

    if (lineData.value.datasets?.[0]) {
      lineData.value.labels = newData.labels
      lineData.value.datasets[0].data = newData.values
    }

    await nextTick()

    const canvas = document.querySelector<HTMLCanvasElement>('.chart-wrapper canvas')
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
    gradient.addColorStop(0, 'rgba(66, 165, 245, 0.5)')
    gradient.addColorStop(1, 'rgba(66, 165, 245, 0)')
    if (lineData.value.datasets?.[0]) {
      lineData.value.datasets[0].backgroundColor = gradient as unknown as string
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
