<template>
  <q-page padding>
    <div class="row items-center justify-between q-mb-md no-wrap">
      <div class="row items-center">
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
        <q-toolbar-title style="vertical-align: middle"> ข้อมูลผู้ป่วย </q-toolbar-title>
      </div>

      <!-- ช่องค้นหา -->
      <q-input
        outlined
        dense
        v-model="search"
        placeholder="กรอกรหัสผู้ป่วย"
        class="q-mx-md"
        style="max-width: 250px"
      >
        <template v-slot:append>
          <q-icon name="search" />
        </template>
      </q-input>
      <!-- ปุ่มเพิ่มผู้ป่วย + เมนูจัดเรียง -->
      <div class="row items-center">
        <q-btn
          @click="goToPatientForm"
          color="primary"
          label="เพิ่มผู้ป่วย"
          icon="add"
          class="q-mr-sm"
        />
        <q-btn-dropdown color="secondary" label="จัดเรียงตาม">
          <q-list>
            <q-item clickable v-close-popup>
              <q-item-section>หมายเลขเตียง</q-item-section>
            </q-item>
            <q-item clickable v-close-popup>
              <q-item-section>สถานะ</q-item-section>
            </q-item>
            <q-item clickable v-close-popup>
              <q-item-section>ชีพจร</q-item-section>
            </q-item>
            <q-item clickable v-close-popup>
              <q-item-section>ออกซิเจนในเลือด</q-item-section>
            </q-item>
          </q-list>
        </q-btn-dropdown>
      </div>
    </div>

    <div class="row q-col-gutter-md">
      <div v-for="(patient, index) in displayedPatients" :key="index" class="col-12 col-md-6">
        <div class="patient-container bordered black-border">
          <!-- Header -->
          <div class="header-section row items-center q-pa-sm bg-dark text-white border-bottom">
            <div class="col">เตียง {{ patient.bedID }} - {{ patient.name }}</div>
            <q-icon v-if="patient.statusLabel === 'Critical'" name="error" color="red" size="sm" />
            <q-space />
            <q-btn dense round flat icon="more_vert">
              <q-menu>
                <q-list style="min-width: 150px">
                  <q-item clickable v-close-popup @click="viewDetails(patient.id)">
                    <q-item-section>ดูข้อมูลเพิ่มเติม</q-item-section>
                  </q-item>
                  <q-item clickable @click="editData(patient.id)">
                    <q-item-section>แก้ไขข้อมูล</q-item-section>
                  </q-item>

                  <q-item clickable v-close-popup @click="confirmDelete(patient.id)">
                    <q-item-section>ลบข้อมูล</q-item-section>
                  </q-item>
                </q-list>
              </q-menu>
            </q-btn>
          </div>

          <!-- Content -->
          <div class="row no-wrap equal-height">
            <!-- ซ้าย: ไอคอน / รูปภาพ -->
            <div class="col-6 flex flex-center column q-pa-md border-right image-container">
              <div class="text-bold">{{ patient.conditionLabel }}</div>
              <q-img :src="patient.conditionImage" alt="Condition" class="icon-img" contain />
            </div>

            <!-- ขวา: ค่าออกซิเจน -->
            <div class="col-6 flex flex-center column q-pa-md oxygen-container">
              <div class="oxygen-header">ออกซิเจนในเลือด</div>
              <div class="oxygen-number">{{ patient.oxygen }}%</div>
            </div>
          </div>

          <!-- BPM Section -->
          <div class="row border-top bpm-section">
            <div class="col-6 q-pa-md"></div>
            <div class="col-6 q-pa-md border-left row items-center justify-center">
              <div class="text-h4">{{ patient.heartRate }}</div>
              <q-icon name="favorite" color="red" size="md" class="q-ml-xs" />
              <span class="text-body1 q-ml-xs">bpm</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { onMounted, computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { usePatientStore } from 'src/stores/patientStore/patientStore'
import { useDialogStore } from 'stores/dialogStore/dialogStore'
import { useWebSocket } from 'src/composables/useWebSocket'

const dialogStore = useDialogStore()
const patientStore = usePatientStore()
const router = useRouter()
const search = ref('')
const { patientVitals } = useWebSocket()

onMounted(async () => {
  await patientStore.fetchAllPatients()
})

const displayedPatients = computed(() => {
  // กรองผู้ป่วยตามชื่อผู้ป่วย (ทั้งชื่อจริงหรือชื่อเต็ม)
  return patientStore.patients
    .filter((patient) => {
      const name = patient.name.toLowerCase()
      const searchTerm = search.value.toLowerCase()
      return name.includes(searchTerm) // ตรวจสอบว่าชื่อผู้ป่วยตรงกับคำค้นหาหรือไม่
    })
    .map((patient) => {
      const liveVitals = patientVitals.value.find((p) => p.id === patient.id) ?? {
        heartRate: patient.heartRate,
        oxygen: patient.oxygen,
        condition: patient.condition,
      }

      return {
        ...patient,
        heartRate: liveVitals.heartRate,
        oxygen: liveVitals.oxygen,
        conditionLabel: patientStore.getConditionLabel(patient.condition, patient.status),
        conditionImage: patientStore.getImageCondition(patient.condition),
        statusLabel: patientStore.getStatusLabel(patient.status),
        sexLabel: patientStore.getSexLabel(patient.sex),
        age: patientStore.calculateAge(patient.birthDate),
      }
    })
})

//ไปหน้าเพิ่ม
const goToPatientForm = () => router.push('/patientform-page')
//ไปหน้า Details
const viewDetails = (id: number) => router.push(`/patientinfo-page/${id}`)
//ไปหน้า แก้ไข
const editData = (id: number) => router.push(`/patientform-page/${id}`)
//ไปหน้า ลบ
const confirmDelete = async (id: number) => {
  const isConfirmed = await dialogStore.openDialog(
    'คุณต้องการลบข้อมูลนี้ใช่หรือไม่?',
    'confirm-cancel',
  )

  if (isConfirmed) {
    await patientStore.deletePatient(id)
    await router.push('/patients-page')
  }
}
</script>

<style scoped>
/* ทำให้ทุกกล่องสูงเท่ากัน */
.equal-height {
  display: flex;
  align-items: stretch;
}

/* ป้องกัน BPM Section ไม่เท่ากัน */
.bpm-section {
  display: flex;
  align-items: stretch;
}

/* เส้นแบ่งระหว่างไอคอนและข้อมูลออกซิเจน */
.border-right {
  border-right: 1px solid #333;
}

/* เส้นแบ่งระหว่างออกซิเจนและ bpm */
.border-top {
  border-top: 1px solid #333;
}

/* เส้นแบ่งระหว่าง header กับ content */
.border-bottom {
  border-bottom: 1px solid #333;
}

/* เส้นข้างของ bpm */
.border-left {
  border-left: 1px solid #333;
}

.bpm-section {
  margin-top: -1px;
}

/* กล่องข้อมูล */
.patient-container {
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
  background: white;
  width: 100%;
}

/* กล่องออกซิเจน */
.status-box {
  border: 1px solid #333;
  text-align: center;
  margin: 8px;
}

/* bpm อยู่ตรงกลาง */
.row.items-center.justify-center {
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}

.patient-img {
  width: 110px;
  /* หรือปรับขนาดตามต้องการ */
  height: auto;
  border-radius: 8px;
}

.image-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 220px;
  /* ปรับขนาดให้เท่ากัน */
  max-height: 200px;
}

/* ปรับขนาดรูปภาพให้ไม่ซูมและเท่ากัน */
.icon-img {
  width: 150%;
  max-width: 200px;
  height: auto;
  object-fit: contain;
  /* ป้องกันการซูม */
}

/* ส่วนหัวข้อ "ออกซิเจนในเลือด" */
.oxygen-header {
  font-size: 18px;
  background: #2c2c2c;
  color: white;
  padding: 5px 10px;
  font-weight: bold;
  text-align: center;
  border-radius: 8px 8px 0 0;
  width: 100%;
  box-shadow: 0px 3px 5px rgba(0, 0, 0, 0.2);
  /* เพิ่มเงาด้านล่าง */
}

/* ข้อมูล %SpO2 */
.oxygen-value {
  font-size: 28px;
  font-weight: bold;
  margin: 8px 0;
  margin-bottom: 12;
}

/* ทำให้กล่องออกซิเจนมีกรอบ */
.oxygen-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 1px solid #333;
  /* เพิ่มเส้นกรอบ */
  border-radius: 8px;
  padding: 0px;
  background: white;
  width: 45%;
  margin: auto;
  box-shadow: 0px 3px 5px rgba(0, 0, 0, 0.2);
  /* เพิ่มเงา */
}

.oxygen-number {
  font-size: 36px;

  margin-bottom: 10px;
  /* เพิ่ม margin ล่าง */
}

.black-border {
  border: 1px solid black;
}
</style>
