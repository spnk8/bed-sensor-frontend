<template>
  <q-page class="q-pa-md" style="margin: 25px">
    <div class="row q-col-gutter-md q-pa-md" style="max-width: 100%; height: 300px">
      <!-- ข้อมูลผู้ป่วย -->
      <div class="col-9">
        <q-card-section class="bg-dark text-white q-pa-sm">
          <strong class="center">ข้อมูลผู้ป่วย</strong>
        </q-card-section>
        <q-card class="q-pa-md" style="height: 275px">
          <q-card-section class="row items-center">
            <q-avatar size="100px" class="q-mr-md">
              <img src="https://cdn.quasar.dev/img/avatar.png" />
            </q-avatar>
            <div>
              <div class="text-h6">คุณ {{ patientStore.patient.name }}</div>
              <div class="text-subtitle2">หมายเลขประจำตัว {{ patientStore.patient.id }}</div>
              <div>
                เพศ: {{ patientStore.patient.sex }} | อายุ:
                {{ patientStore.calculateAge(patientStore.patient.birthDate) }} ปี
              </div>
              <div>
                ประวัติแพ้ยา: {{ patientStore.patient.remark }} | เบอร์ติดต่อ:
                {{ patientStore.patient.telFam }}
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- อัตราการเต้นหัวใจ -->
      <div class="col-3">
        <q-card-section class="bg-dark text-white q-pa-sm">
          <strong class="center">อัตราการเต้นหัวใจ</strong>
        </q-card-section>
        <q-card class="q-pa-md flex flex-center" style="height: 275px">
          <q-card-section>
            <div class="text-h3 q-ml-sm">
              {{ patientStore.patient.heartRate }} bpm<q-icon
                name="favorite"
                color="red"
                size="xl"
              />
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>
    <q-separator />

    <div
      class="row q-col-gutter-md q-pa-md"
      style="max-width: 100%; height: 300px; margin-top: 30px"
    >
      <!-- ข้อมูลผู้ป่วย -->
      <div class="col-4">
        <q-card-section class="bg-dark text-white q-pa-sm">
          <strong class="center">Status</strong>
        </q-card-section>
        <q-card class="q-pa-md" style="height: 350px">
          <q-icon name="hotel" size="xl" />
          <div class="text-subtitle1">ไม่อยู่เตียง</div>
        </q-card>
      </div>

      <!-- อัตราการเต้นหัวใจ -->
      <div class="col col-2">
        <div style="margin-bottom: 12px">
          <q-card-section class="bg-dark text-white q-pa-sm">
            <strong class="center">Blood Oxygen</strong>
          </q-card-section>
          <q-card class="q-pa-md flex flex-center" style="height: 150px">
            <q-icon name="check_circle" color="green" size="xl"></q-icon>
            <div class="text-h3">Safe</div>
          </q-card>
        </div>

        <div>
          <q-card-section class="bg-dark text-white q-pa-sm">
            <strong class="center">Blood Oxygen</strong>
          </q-card-section>
          <q-card class="q-pa-md" style="height: 150px">
            <div class="text-subtitle1">%SpO2</div>
            <div class="text-h3">{{ patientStore.patient.oxygen }}</div>
          </q-card>
        </div>
      </div>

      <div class="col col-6">
        <div class="col-4">
          <q-card-section class="bg-dark text-white q-pa-sm">
            <strong class="center">Chart</strong>
          </q-card-section>
          <q-card class="q-pa-md" style="height: 350px">
            <div class="text-subtitle1">%SpO2</div>
            <div class="text-h5">99</div>
          </q-card>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { usePatientStore } from 'src/stores/patientStore/patientStore'

const patientStore = usePatientStore()
</script>
<style scoped>
.patient-container {
  border: 1px solid #ddd;
  overflow: hidden;
  background: white;
  width: 100%;
}
</style>
