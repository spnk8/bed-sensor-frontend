<template>
  <q-page class="q-pa-md">
    <div class="row items-center q-mb-lg no-wrap q-gutter-x-md">
      <div class="col-6 row items-center">
        <q-icon name="info" size="md" class="q-mr-sm" />
        <q-toolbar-title class="text-h5">ผูกผู้ป่วยกับเซนเซอร์</q-toolbar-title>
      </div>

      <!-- เลือกผู้ป่วย -->
      <div class="col-6 row items-center">
        <q-toolbar-title class="text-subtitle1 q-mr-sm">ผู้ป่วย</q-toolbar-title>
        <q-select
          filled
          v-model="selectedPatientId"
          label="เลือกผู้ป่วย"
          dense
          :options="patientOptions"
          option-value="value"
          option-label="label"
          emit-value
          map-options
          style="width: 350px"
        />
      </div>
    </div>

    <q-separator />

    <!-- ปุ่มบันทึก -->
    <div class="row justify-end q-mt-md">
      <q-btn
        label="บันทึกการผูกเซนเซอร์"
        color="primary"
        icon="link"
        @click="bindSensorToPatient"
        :disable="selectedPatientId === null"
      />
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Notify } from 'quasar'
import { useSensorStore } from 'src/stores/sensorStore/sensorStore'
import { usePatientStore } from 'src/stores/patientStore/patientStore'
import { useDialogStore } from 'src/stores/dialogStore/dialogStore'

const sensorStore = useSensorStore()
const patientStore = usePatientStore()
const dialogStore = useDialogStore()
const route = useRoute()
const router = useRouter()

const selectedPatientId = ref<number | null>(null)
const sensorId = Number(route.query.id)

onMounted(async () => {
  await sensorStore.getSensors()
  await sensorStore.getSensorType()
  await patientStore.fetchAllPatients()
  console.log('✅ Patients loaded:', patientStore.patients)
})

const patientOptions = computed(() =>
  patientStore.patients.map((p) => ({
    label: `${p.name} (ID: ${p.patient_id})`,
    value: p.patient_id,
  })),
)

const bindSensorToPatient = async () => {
  console.log('🔍 เริ่ม bindSensorToPatient')
  const patientId = selectedPatientId.value
  console.log('📌 patientId:', patientId, 'sensorId:', sensorId)

  if (patientId == null || isNaN(sensorId)) {
    Notify.create({ type: 'warning', message: 'ไม่มีข้อมูล sensor หรือผู้ป่วย' })
    return
  }

  const patient = patientStore.patients.find((p) => p.patient_id === patientId)
  if (!patient) {
    Notify.create({ type: 'negative', message: 'ไม่พบผู้ป่วย' })
    return
  }

  const confirmed = await dialogStore.openDialog(
    `คุณต้องการผูกเซนเซอร์ (ID: ${sensorId}) กับผู้ป่วย ${patient.name} ใช่หรือไม่?`,
    'confirm-cancel',
  )

  if (!confirmed) {
    Notify.create({ type: 'warning', message: '❗️ ผู้ใช้ยกเลิกการผูก' })
    return
  }

  try {
    await patientStore.updatePatient(patientId, {
      ...patient,
      sensors_id: sensorId, // ✅ ใช้ field ให้ตรงกับฐานข้อมูลจริง
    })

    Notify.create({ type: 'positive', message: '✅ ผูกเซนเซอร์กับผู้ป่วยเรียบร้อยแล้ว' })
    await patientStore.fetchAllPatients()
    router.go(-1)
  } catch (error) {
    console.error('❌ ผูกเซนเซอร์ไม่สำเร็จ:', error)
    Notify.create({ type: 'negative', message: '❌ ผูกเซนเซอร์ไม่สำเร็จ' })
  }
}
</script>
