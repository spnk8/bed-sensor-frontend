<template>
  <q-page class="q-pa-md">
    <div class="row items-center q-mb-lg no-wrap q-gutter-x-md">
      <div class="col-6 row items-center">
        <q-icon name="info" size="md" class="q-mr-sm" />
        <q-toolbar-title class="text-h5">ตั้งค่าเซนเซอร์</q-toolbar-title>
      </div>
      <div class="col-5 row justify-end items-center">
        <div class="q-mr-md">
          <q-toolbar-title class="text-subtitle1">เท็มเพลต</q-toolbar-title>
        </div>
        <div>
          <q-select
            filled
            v-model="template"
            label="เลือกเท็มเพลต"
            dense
            :options="sensorStore.sensors"
            option-label="name"
            option-value="id"
            style="width: 350px"
          />
        </div>
      </div>
      <!-- <div class="col-4">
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
      </div> -->
    </div>
    <q-separator />

    <!-- Body Setting -->
    <BedSensorSetting v-if="sensorsType?.sensorType_Id === 1" :id="sensorId" />
  </q-page>
</template>

<script setup lang="ts">
import { type Sensor } from 'src/models'
import { useSensorStore } from 'src/stores/sensorStore/sensorStore'
import { onMounted, ref } from 'vue'
import BedSensorSetting from 'src/pages/Sensor/BedSensorSetting.vue'
import { useRoute } from 'vue-router'

const sensorsType = ref<Sensor | null>(null)
const template = ref('')
const sensorStore = useSensorStore()
const route = useRoute()
const sensorId = ref(route.query.id)

onMounted(async () => {
  await sensorStore.getSensorType()
  sensorsType.value = (await sensorStore.getSensorById(Number(route.query.id))) || null
})
</script>

<style scoped></style>
