<template>
  <q-page class="q-pa-md" style="overflow: hidden">
    <div class="row items-center justify-between q-mb-md no-wrap">
      <div class="row items-center col-8">
        <div>
          <q-icon
            v-for="size in ['md']"
            :key="size"
            :size="size"
            name="info"
            class="text-h5 q-mr-sm"
            style="display: inline-block; vertical-align: middle"
          />
        </div>
        <q-toolbar-title style="vertical-align: middle"> ตั้งค่าเซนเซอร์ </q-toolbar-title>
      </div>
    </div>

    <q-form>
      <div class="row q-col-gutter-md">
        <!-- ส่วนข้อมูลผู้ป่วย -->
        <div class="col-7">
          <div class="row q-mb-md">
            <div
              class="col-3 text-left q-pr-md"
              style="display: flex; justify-content: left; align-items: center"
            >
              <label style="font-size: large">Sensor Name</label>
            </div>
            <div class="col-9">
              <q-input
                filled
                v-model="name"
                lazy-rules
                :rules="[(val) => !!val || 'กรุณาใส่ชื่อ-นามสกุล']"
                dense
              />
            </div>
          </div>

          <div class="row q-mb-md">
            <div class="col-3 text-left q-pr-md" style="display: flex; align-items: center">
              <label style="font-size: large">Mac Address</label>
            </div>
            <div class="col-9">
              <q-input filled v-model="mac" dense />
            </div>
          </div>

          <div class="row q-mb-md">
            <div class="col-3 text-left q-pr-md" style="display: flex; align-items: center">
              <label style="font-size: large">Type</label>
            </div>
            <div class="col-9" style="margin-top: 35px">
              <q-select
                filled
                v-model="sensorsType"
                label="ประเภทเซ็นเซอร์"
                dense
                class="q-mb-md"
                :options="sensorStore.sensorsType"
                option-label="name"
                option-value="id"
                emit-value
                map-options
                :error="!sensorStore.sensorsType"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- ปุ่มกด -->
      <div class="row justify-end q-mt-md">
        <q-btn
          label="บันทึก"
          type="submit"
          class="q-mr-sm q-px-lg"
          style="background-color: #222d32; color: white"
        />
        <q-btn
          label="ยกเลิก"
          @click="cancelForm"
          color="white"
          class="black-border q-px-lg"
          text-color="black"
        />
      </div>
    </q-form>
  </q-page>
</template>

<script setup lang="ts">
import { useSensorStore } from 'src/stores/sensorStore/sensorStore'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

const sensorStore = useSensorStore()

const name = ref('')
const mac = ref('')
const router = useRouter()
const sensorsType = ref('')

const cancelForm = () => {
  router.go(-1)
}

onMounted(async () => {
  await sensorStore.getSensorType()
})
</script>

<style scoped>
.black-border {
  border: 1px solid black;
}
</style>
