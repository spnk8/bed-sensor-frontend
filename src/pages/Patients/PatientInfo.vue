<template>
  <q-page class="q-pa-md full-height">
    <div class="justify-between q-mb-md no-wrap">
      <q-btn @click="router.push('/patients-page')">Back</q-btn>
    </div>
    <div class="row q-col-gutter-md q-pa-md" style="max-width: 100%; height: 300px">
      <!-- Info -->
      <div class="col-9">
        <q-card-section class="bg-dark text-white q-pa-sm row justify-between">
          <strong class="center">ข้อมูลผู้ป่วย</strong
          ><q-btn dense round flat icon="more_vert" size="sm">
            <q-menu>
              <q-list style="min-width: 150px">
                <q-item clickable v-close-popup>
                  <q-item-section>แก้ไขข้อมูล</q-item-section>
                </q-item>
                <q-item clickable v-close-popup>
                  <q-item-section>ลบข้อมูล</q-item-section>
                </q-item>
              </q-list>
            </q-menu>
          </q-btn>
        </q-card-section>
        <q-card class="q-pa-md" style="height: 275px">
          <q-card-section class="row items-center">
            <q-avatar size="100px" class="q-mr-md">
              <img :src="patient?.image || 'https://cdn.quasar.dev/img/avatar.png'" />
            </q-avatar>
            <div>
              <div class="text-h3">คุณ {{ patient?.name }}</div>
              <div class="text-h5">หมายเลขประจำตัว {{ patient?.id }}</div>
              <div class="text-h5">
                เพศ: <span v-if="patient?.sex === 'F'">หญิง</span>
                <span v-else-if="patient?.sex === 'M'">ชาย</span>
                | อายุ:
                {{ patientStore.calculateAge(birthDate) }} ปี
              </div>
              <div class="text-h5">
                หมายเหตุ: {{ patient?.remark ?? '' }} | เบอร์ญาติ:
                {{ patient?.telFam }}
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
              {{ patient?.heartRate }} bpm<q-icon name="favorite" color="red" size="xl" />
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <div
      class="row q-col-gutter-md q-pa-md"
      style="max-width: 100%; height: 300px; margin-top: 30px"
    >
      <!-- Position -->
      <div class="col-4">
        <q-card-section class="bg-dark text-white q-pa-sm">
          <strong class="center">Position</strong>
        </q-card-section>
        <q-card class="q-pa-md" style="height: 350px">
          <q-icon name="hotel" size="xl" />
          <div class="text-subtitle1">{{ positionPatient }}</div>
        </q-card>
      </div>

      <!-- Status -->
      <div class="col col-2">
        <div style="margin-bottom: 12px">
          <q-card-section class="bg-dark text-white q-pa-sm">
            <strong class="center">Status</strong>
          </q-card-section>
          <q-card class="q-pa-md flex flex-center" style="height: 150px">
            <q-icon
              :name="patient?.status === '1' ? 'error' : 'check_circle'"
              :color="patient?.status === '1' ? 'red' : 'green'"
              size="xl"
            ></q-icon>
            <div class="text-h3">
              {{ patient?.status === '1' ? 'Critical' : 'Normal' }}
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
            <div class="text-h3">{{ patient?.oxygen }}</div>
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
            <div class="text-h5">{{ patient?.oxygen }}</div>
          </q-card>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { type Patient } from 'src/models'
import { usePatientStore } from 'src/stores/patientStore/patientStore'
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const patientStore = usePatientStore()
const route = useRoute()
const patient = ref<Patient | null>(null)
const birthDate = ref<Date | null>(null)
const router = useRouter()

onMounted(() => {
  console.log('hiee')
  const patientId = Number(route.params.id)
  if (patientId) {
    patientStore.fetchPatientById(patientId).catch((err) => {
      console.error('Error fetching patient:', err)
    })
    patient.value = patientStore.patients.find((p) => p.id == patientId) || null
  }

  if (patient.value?.birthDate) {
    birthDate.value = new Date(patient.value.birthDate)
  }
})

const positionPatient = computed(() => {
  switch (patient.value?.condition) {
    case '1':
      return 'ไม่อยู่เตียง'
    case '2':
      return 'นั่งอยู่เตียง'
    case '3':
      return 'นอนตรงกลาง'
    case '4':
      return 'นอนตะแคงซ้าย'
    case '5':
      return 'นอนตะแคงขวา'
    default:
      return 'ไม่ทราบสถานะ'
  }
})
</script>

<style scoped>
.patient-container {
  border: 1px solid #ddd;
  overflow: hidden;
  background: white;
  width: 100%;
}
</style>
