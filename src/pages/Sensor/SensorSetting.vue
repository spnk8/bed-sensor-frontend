<template>
  <q-page class="q-pa-md">
    <div class="row items-center q-mb-lg no-wrap q-gutter-x-md">
      <div class="col-3 row items-center">
        <q-icon name="info" size="md" class="q-mr-sm" />
        <q-toolbar-title class="text-h5">ตั้งค่าเซนเซอร์</q-toolbar-title>
      </div>

      <div class="col-4">
        <q-card flat bordered class="q-pa-md">
          <q-toolbar-title class="text-subtitle1">เท็มเพลต</q-toolbar-title>
          <q-select
            filled
            v-model="template"
            label="เลือกเท็มเพลต"
            dense
            :options="sensorStore.sensors"
            option-label="name"
            option-value="id"
            class="q-mt-sm"
          />
        </q-card>
      </div>
      <div class="col-4">
        <q-card flat bordered class="q-pa-md">
          <q-toolbar-title class="text-subtitle1">ประเภทเซ็นเซอร์</q-toolbar-title>
          <q-select
            filled
            v-model="sensorsType"
            label="เลือกประเภทเซ็นเซอร์"
            dense
            :options="sensorStore.sensorsType"
            option-label="name"
            option-value="id"
            class="q-mt-sm"
          />
        </q-card>
      </div>
    </div>
    <q-separator />

    <!-- Body Setting -->
    <BedSensorSetting v-if="sensorsType?.name === 'BedSensor'" :id="sensorId" />
  </q-page>
</template>

<script setup lang="ts">
import { type SensorType } from 'src/models'
import { useSensorStore } from 'src/stores/sensorStore/sensorStore'
import { onMounted, ref } from 'vue'
import BedSensorSetting from 'src/pages/Sensor/BedSensorSetting.vue'
import { useRoute } from 'vue-router'

const sensorsType = ref<SensorType | null>(null)
const template = ref('')
const sensorStore = useSensorStore()
const route = useRoute()
const sensorId = ref(route.query.id)

onMounted(async () => {
  await sensorStore.getSensorType()
})
</script>

<style scoped></style>
