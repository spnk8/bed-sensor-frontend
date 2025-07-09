<template>
  <q-page class="q-pa-md">
    <q-card flat bordered class="q-pa-md bg-grey-1">
      <div class="row q-gutter-md">
        <div v-for="pose in poseList" :key="pose.id" class="col-12 col-sm-6 col-md-4 col-lg-2">
          <q-card bordered class="q-pa-sm text-center">
            <!-- สวิตช์เปิด/ปิดท่า -->
            <q-toggle
              v-model="pose.isActive"
              color="primary"
              label-class="text-subtitle2"
              :label="pose.name"
            />

            <!-- ระยะเวลา -->
            <div class="q-mt-sm">
              <q-icon name="hourglass_empty" />
              <q-input
                v-model.number="pose.delay"
                type="number"
                label="ระยะเวลา"
                suffix="วินาที"
                min="5"
                max="20"
                dense
                outlined
                class="q-mt-xs"
              />
            </div>

            <!-- จำนวนรอบ -->
            <div class="q-mt-sm">
              <q-icon name="loop" />
              <q-input
                v-model.number="pose.repeat"
                type="number"
                label="จำนวนรอบ"
                suffix="ครั้ง"
                min="1"
                dense
                outlined
                class="q-mt-xs"
              />
            </div>

            <!-- ความไว -->
            <div class="q-mt-sm">
              <div>Sensitivity</div>
              <div class="row items-center justify-center">
                <q-btn
                  round
                  dense
                  flat
                  icon="remove"
                  @click="pose.sensitivity = Math.max(1, pose.sensitivity - 1)"
                />
                <div class="q-mx-md">{{ pose.sensitivity }}</div>
                <q-btn
                  round
                  dense
                  flat
                  icon="add"
                  @click="pose.sensitivity = pose.sensitivity + 1"
                />
              </div>
            </div>
          </q-card>
        </div>
      </div>
    </q-card>
  </q-page>
</template>

<script setup lang="ts">
import { useSensorStore } from 'src/stores/sensorStore/sensorStore'
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const sensorStore = useSensorStore()
const poseList = ref([
  { id: 1, name: 'นอนหงายตรงกลาง', isActive: true, delay: 5, repeat: 5, sensitivity: 5 },
  { id: 2, name: 'นอนตะแคงซ้าย', isActive: false, delay: 5, repeat: 5, sensitivity: 5 },
])

onMounted(async () => {
  await sensorStore.getSensorType()
  await sensorStore.getSensorProfileById(Number(route.query.id))
  console.log(sensorStore.getSensorProfileById(Number(route.query.id)))
})
</script>

<style scoped></style>
