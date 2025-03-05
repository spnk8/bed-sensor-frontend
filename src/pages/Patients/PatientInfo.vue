<template>
  <q-page class="q-pa-md full-height">
    <div class="justify-between q-mb-md no-wrap">
      <q-btn @click="router.push('/patients-page')">Back</q-btn>
    </div>
    <div class="row q-col-gutter-md q-pa-md" style="max-width: 100%; height: 300px">
      <!-- Info -->
      <div class="col-9">
        <q-card-section class="bg-dark text-white q-pa-sm row justify-between">
          <strong class="center">ข้อมูลผู้ป่วย</strong><q-btn dense round flat icon="more_vert" size="sm">
            <q-menu>
              <q-list style="min-width: 150px">
                <q-item clickable v-close-popup @click="patientInfo && editData(patientInfo.id)">
                  <q-item-section>แก้ไขข้อมูล</q-item-section>
                </q-item>
                <q-item clickable v-close-popup @click="patientInfo && confirmDelete(patientInfo.id)">
                  <q-item-section>ลบข้อมูล</q-item-section>
                </q-item>
              </q-list>
            </q-menu>
          </q-btn>
        </q-card-section>
        <q-card class="q-pa-md" style="height: 275px">
          <q-card-section class="row items-center">
            <q-avatar size="100px" class="q-mr-md">
              <img :src="patientInfo?.image || 'https://cdn.quasar.dev/img/avatar.png'" />
            </q-avatar>
            <div>
              <div class="text-h3">คุณ {{ patientInfo?.name }}</div>
              <div class="text-h5">หมายเลขประจำตัว {{ patientInfo?.id }}</div>
              <div class="text-h5">
                เพศ: <span v-if="patientInfo?.sex === 'F'">หญิง</span>
                <span v-else-if="patientInfo?.sex === 'M'">ชาย</span>
                | อายุ:
                {{ patientInfo?.age }} ปี
              </div>
              <div class="text-h5">
                หมายเหตุ: {{ patientInfo?.remark ?? '' }} | เบอร์ญาติ:
                {{ patientInfo?.telFam }}
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- HeartRate -->
      <div class="col-3">
        <q-card-section class="bg-dark text-white q-pa-sm">
          <strong class="center">อัตราการเต้นหัวใจ</strong>
        </q-card-section>
        <q-card class="q-pa-md flex flex-center" style="height: 275px">
          <q-card-section>
            <div class="text-h3 q-ml-sm">
              {{ patientInfo?.heartRate }} bpm<q-icon name="favorite" color="red" size="xl" />
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <div class="row q-col-gutter-md q-pa-md" style="max-width: 100%; height: 300px; margin-top: 30px">
      <!-- Position -->
      <div class="col-4">
        <q-card-section class="bg-dark text-white q-pa-sm">
          <strong class="center">Position</strong>
        </q-card-section>
        <q-card class="q-pa-md" style="height: 350px">
          <q-icon name="hotel" size="xl" />
          <div class="text-subtitle1">{{ patientInfo?.conditionLabel }}</div>
        </q-card>
      </div>

      <!-- Status -->
      <div class="col col-2">
        <div style="margin-bottom: 12px">
          <q-card-section class="bg-dark text-white q-pa-sm">
            <strong class="center">Status</strong>
          </q-card-section>
          <q-card class="q-pa-md flex flex-center" style="height: 150px">
            <q-icon :name="patientInfo?.status === '1' ? 'error' : 'check_circle'"
              :color="patientInfo?.status === '1' ? 'red' : 'green'" size="xl"></q-icon>
            <div class="text-h3">
              {{ patientInfo?.status === '1' ? 'Critical' : 'Normal' }}
            </div>
          </q-card>
        </div>

        <!-- Blood Oxygen -->
        <div>
          <q-card-section class="bg-dark text-white q-pa-sm">
            <strong class="center">Blood Oxygen</strong>
          </q-card-section>
          <q-card class="q-pa-md" style="height: 150px">
            <div class="text-subtitle1">%SpO2</div>
            <div class="text-h3">{{ patientInfo?.oxygen }}</div>
          </q-card>
        </div>
      </div>

      <!-- Chart -->
      <div class="col col-6">
        <div class="col-4">
          <q-card-section class="bg-dark text-white q-pa-sm">
            <strong class="center">Chart</strong>
          </q-card-section>
          <q-card class="q-pa-md" style="height: 350px">
            <div class="text-subtitle1">%SpO2</div>
            <div class="text-h5">{{ patientInfo?.oxygen }}</div>
          </q-card>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { usePatientStore } from 'src/stores/patientStore/patientStore'
import { useRoute, useRouter } from 'vue-router'
import { computed, onMounted } from 'vue'
import { useDialogStore } from 'stores/dialogStore/dialogStore'
import { useWebSocket } from 'src/composables/useWebSocket'

const dialogStore = useDialogStore()
const patientStore = usePatientStore()
const route = useRoute()
const router = useRouter()
const { patientVitals } = useWebSocket()

onMounted(async () => {
  await patientStore.fetchPatientById(Number(route.params.id))
})


const patientInfo = computed(() => {
  const patient = patientStore.patientData
  if (!patient) return null
  const liveVitals = patientVitals.value.find(p => p.id === patient.id) ?? {
    heartRate: patient.heartRate,
    oxygen: patient.oxygen,
  }


  return {
    ...patient,
    heartRate: liveVitals.heartRate ?? patient.heartRate,
    oxygen: liveVitals.oxygen ?? patient.oxygen,
    conditionLabel: patientStore.getConditionLabel(patient.condition, patient.status),
    conditionImage: patientStore.getImageCondition(patient.condition),
    statusLabel: patientStore.getStatusLabel(patient.status),
    sexLabel: patientStore.getSexLabel(patient.sex),
    age: patientStore.calculateAge(patient.birthDate),
  }
})

//ไปหน้าแก้ไข
const editData = (id: number) => router.push(`/patientform-page/${id}`)

//ลบข้อมูล
const confirmDelete = async (id: number) => {
  const isConfirmed = await dialogStore.openDialog('คุณต้องการลบข้อมูลนี้ใช่หรือไม่?', 'confirm-cancel')

  if (isConfirmed) {
    await patientStore.deletePatient(id)
    router.go(-1)
  }
}

</script>


<style scoped>
.patient-container {
  border: 1px solid #ddd;
  overflow: hidden;
  background: white;
  width: 100%;
}
</style>
