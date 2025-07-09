<template>
  <q-page class="q-pa-md bg-white page-no-scroll" style="min-height: 100vh">
    <!-- Header -->
    <div class="row items-center q-mb-md">
      <q-toolbar-title class="form-title">เพิ่มอาคาร</q-toolbar-title>
    </div>
    <q-separator />
    <br /><br />

    <q-form @submit.prevent="submitForm" class="form-full">
      <div class="row q-col-gutter-md">
        <div class="col-7">
          <div class="row q-mb-lg form-row">
            <div class="col-3 form-label">
              <label>ชื่อ</label>
            </div>
            <div class="col-9">
              <q-input
                filled
                v-model="name"
                lazy-rules
                :rules="[(val) => !!val || 'กรุณาใส่ชื่ออาคาร']"
                dense
                class="form-input"
              />
            </div>
          </div>
          <div class="row q-mb-lg form-row">
            <div class="col-3 form-label">
              <label>ละติจูด</label>
            </div>
            <div class="col-9">
              <q-input
                filled
                v-model="mac"
                lazy-rules
                :rules="[(val) => !!val || 'กรุณาใส่ละติจูด']"
                dense
                class="form-input"
              />
            </div>
          </div>
          <div class="row q-mb-lg form-row">
            <div class="col-3 form-label">
              <label>ลองติจูด</label>
            </div>
            <div class="col-9">
              <q-input
                filled
                v-model="desc"
                lazy-rules
                :rules="[(val) => !!val || 'กรุณาใส่ลองติจูด']"
                dense
                class="form-input"
              />
            </div>
          </div>
          <div class="row q-mb-lg form-row">
            <div class="col-3 form-label">
              <label>โลเคชั่น</label>
            </div>
            <div class="col-9">
              <q-select
                filled
                v-model="sensorsType"
                label="ประเภทเซ็นเซอร์"
                dense
                class="form-input"
                :options="sensorStore.sensorsType"
                option-label="name"
                option-value="id"
                lazy-rules
                :rules="[(val) => !!val || 'กรุณาเลือกโลเคชั่น']"
              />
            </div>
          </div>
        </div>
      </div>
      <!-- ปุ่มล่างสุดขวา -->
      <div
        class="row justify-end q-mt-lg"
        style="position: absolute; right: 48px; bottom: 0px; width: calc(100% - 80px); z-index: 9"
      >
        <q-btn label="บันทึก" type="submit" class="q-mr-sm q-px-xl btn-save" />
        <q-btn label="ยกเลิก" @click="cancelForm" class="q-px-xl btn-cancel" />
      </div>
    </q-form>
  </q-page>
</template>

<script setup lang="ts">
import { type Sensor } from 'src/models'
import { type SensorType } from 'src/models'
import { useSensorStore } from 'src/stores/sensorStore/sensorStore'
import { nextTick, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

const sensorStore = useSensorStore()
const name = ref('')
const mac = ref('')
const desc = ref('')
const sensorsType = ref<SensorType | null>(null)
const router = useRouter()

const cancelForm = () => {
  clearForm()
  router.go(-1)
}
const clearForm = () => {
  name.value = ''
  mac.value = ''
  desc.value = ''
  sensorsType.value = null
}
const submitForm = async () => {
  if (!name.value || !mac.value || !desc.value || !sensorsType.value) {
    return
  }
  const sensorformData: Partial<Sensor> = {
    name: name.value.trim(),
    mac: mac.value.trim(),
    desc: desc.value?.trim(),
    sensorType_Id: sensorsType.value.id,
  }
  try {
    await sensorStore.addSensor(sensorformData)
    clearForm()
    await nextTick()
    router.go(-1)
  } catch (error) {
    console.error('Error adding sensor:', error)
  }
}
onMounted(async () => {
  await sensorStore.getSensorType()
})
</script>

<style scoped>
.bg-white {
  background: #fff;
  overflow: hidden !important;
  min-height: 100vh;
  height: 100vh; /* เพิ่มให้สูงแค่พอดีจอ */
}
.page-no-scroll {
  /* เพิ่มกัน scroll ซ้ำอีกชั้น */
  overflow: hidden !important;
  min-height: 100vh;
  height: 100vh;
}
.form-title {
  font-size: 2.4rem;
  font-family: 'Sarabun', 'Prompt', Arial, sans-serif;
  margin-bottom: 8px;
}
.form-label {
  font-size: 1.25rem;
  font-family: 'Sarabun', 'Prompt', Arial, sans-serif;
  font-weight: 500;
  align-items: center;
  display: flex;
  min-width: 90px;
}
.form-input :deep(.q-field__control) {
  font-size: 1.1rem;
  font-family: 'Sarabun', 'Prompt', Arial, sans-serif;
}
.form-row {
  min-height: 64px;
}
.btn-save {
  background-color: #222d32 !important;
  color: white !important;
  font-size: 1.1rem;
  font-family: 'Sarabun', 'Prompt', Arial, sans-serif;
  min-width: 130px;
}
.btn-cancel {
  background: #fff;
  border: 1.5px solid #222d32;
  color: #222d32;
  font-size: 1.1rem;
  font-family: 'Sarabun', 'Prompt', Arial, sans-serif;
  min-width: 110px;
}
.form-full {
  position: relative;
  min-height: 70vh;
}
</style>
