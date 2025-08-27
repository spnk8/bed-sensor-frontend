<template>
  <q-dialog v-model="isDialogVisible" persistent>
    <q-card style="width: 700px; height: 370px" class="card_template">
      <q-card-section>
        <div class="text-h4" style="text-align: center; margin-top: 50px">
          ผูกผู้ป่วยกับเซนเซอร์
        </div>
      </q-card-section>

      <q-card-section>
        <div class="col q-col-gutter-md">
          <div class="col-12">
            <q-select
              filled
              v-model="selectedPatientId"
              label="เลือกผู้ป่วย"
              dense
              :options="patientOptions"
              option-value="value"
              option-label="label"
              class="q-mx-md"
              emit-value
              map-options
              style="width: 500px"
              @update:model-value="
                selectedPatient = patientStore.patients.find((p) => p.patient_id === $event)
              "
            />
          </div>
          <div class="col-12" style="margin-left: 17px">
            <div class="col-6 row items-center">
              <q-toolbar-title class="text-subtitle1 q-mr-sm"
                >ผู้ป่วย {{ selectedPatient?.name }}</q-toolbar-title
              >
              <q-toolbar-title class="text-subtitle1 q-mr-sm"
                >เซนเซอร์ {{ sensorStore.selectedSensor?.name }}</q-toolbar-title
              >
            </div>
          </div>
        </div>
      </q-card-section>

      <q-card-actions align="center" style="margin: 12px">
        <q-btn
          class="button"
          label="ยืนยัน"
          color="primary"
          @click="bindSensorToPatient"
          :disable="selectedPatientId === null"
          v-close-popup
          style="margin-right: 26px"
        />
        <q-btn
          flat
          class="button card_template"
          label="ยกเลิก"
          color="secondry"
          v-close-popup
          @click="closeDialog()"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { Notify } from 'quasar'
import { type Patient, type Sensor } from 'src/models'
import { usePatientStore } from 'src/stores/patientStore/patientStore'
import { useSensorStore } from 'src/stores/sensorStore/sensorStore'
import { computed, onMounted, ref } from 'vue'

defineProps<{
  sensor: Sensor
}>()
const sensorStore = useSensorStore()
const patientStore = usePatientStore()
const isDialogVisible = ref(true)
const selectedPatient = ref<Patient | null | undefined>(null)
const selectedPatientId = ref<number | null>(null)
const emit = defineEmits(['close'])
const sensorId = ref(Number(sensorStore.selectedSensor?.id))

onMounted(async () => {
  patientStore.forceResetLoading()
  await sensorStore.getSensors()
  await sensorStore.getSensorType()
  await patientStore.fetchAllPatients()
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
  console.log('📌 patientId:', patientId, 'sensorId:', sensorId.value)

  if (patientId == null || isNaN(sensorId.value)) {
    Notify.create({ type: 'warning', message: 'ไม่มีข้อมูล sensor หรือผู้ป่วย' })
    return
  }

  const patient = patientStore.patients.find((p) => p.patient_id === patientId)
  if (!patient) {
    Notify.create({ type: 'negative', message: 'ไม่พบผู้ป่วย' })
    return
  }
  try {
    await patientStore.updatePatient(patientId, {
      ...patient,
      sensor_id: sensorId.value,
    })
    Notify.create({ type: 'positive', message: '✅ ผูกเซนเซอร์กับผู้ป่วยเรียบร้อยแล้ว' })
    selectedPatient.value = null
    selectedPatientId.value = null
    patientStore.forceResetLoading()
    await patientStore.fetchAllPatients()
    closeDialog()
  } catch (error) {
    console.error('❌ ผูกเซนเซอร์ไม่สำเร็จ:', error)
    Notify.create({ type: 'negative', message: '❌ ผูกเซนเซอร์ไม่สำเร็จ' })
  }
}

function closeDialog() {
  isDialogVisible.value = false
  emit('close', true)
}
</script>

<style scoped>
.image_adjust {
  justify-content: center;
  align-items: center;
  display: flex;
  margin-top: 4%;
}

.card_template {
  border: 1px solid black;
  border-radius: 2;
}
</style>
