<template>
  <q-page class="q-pa-md">
    <div class="row items-center q-mb-lg no-wrap q-gutter-x-md">
      <div class="col-3 row items-center">
        <q-icon name="info" size="md" class="q-mr-sm" />
        <q-toolbar-title class="text-h5">ตั้งค่าเซนเซอร์</q-toolbar-title>
      </div>
      <div class="col-4 row justify-end items-center">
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
            style="width: 320px"
          />
        </div>
      </div>
      <div class="col-4 row justify-end items-center">
        <div class="q-mr-md">
          <q-toolbar-title class="text-subtitle1">ประเภทเซ็นเซอร์</q-toolbar-title>
        </div>
        <div>
          <q-select
            filled
            v-model="sensorsType"
            label="เลือกประเภทเซ็นเซอร์"
            dense
            :options="sensorStore.sensorsType"
            option-label="name"
            option-value="id"
            style="width: 320px"
          />
        </div>
      </div>
    </div>
    <q-separator />
  </q-page>
</template>

<script setup lang="ts">
import { type Sensor } from 'src/models'
import { useSensorStore } from 'src/stores/sensorStore/sensorStore'
import { onMounted, ref } from 'vue'
// import { useRoute } from 'vue-router'

const sensorsType = ref<Sensor | null>(null)
const template = ref('')
const sensorStore = useSensorStore()
// const route = useRoute()

onMounted(async () => {
  await sensorStore.getSensorType()
  // sensorsType.value = (await sensorStore.getSensorById(Number(route.query.id))) || null
})
</script>

<style scoped></style>
