<template>
  <q-page padding>
    <div class="row items-center justify-between q-mb-md no-wrap">
      <div class="row items-center">
        <q-icon
          name="info"
          class="text-h5 q-mr-sm"
          style="display: inline-block; vertical-align: middle"
        />
        <h4
          class="q-mb-none text-h5"
          style="display: inline-block; vertical-align: middle; line-height: 1"
        >
          ข้อมูลผู้ป่วย
        </h4>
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
      <div v-for="(patient, index) in patients" :key="index" class="col-12 col-md-6">
        <div class="patient-container">
          <!-- Header -->
          <div class="header-section row items-center q-pa-sm bg-dark text-white border-bottom">
            <div class="col">NO.{{ patient.id }} {{ patient.name }}</div>
            <q-icon v-if="patient.status === 'critical'" name="error" color="red" size="sm" />
            <q-space />
            <q-btn dense round flat icon="more_vert">
              <q-menu>
                <q-list style="min-width: 150px">
                  <q-item clickable v-close-popup @click="viewDetails">
                    <q-item-section>ดูข้อมูลเพิ่มเติม</q-item-section>
                  </q-item>
                  <!-- กดเพื่อเปิดแก้ไขฟอร์มตาม patient.id @click="editData(patient.id)-->
                  <q-item clickable v-close-popup @click="editData()">
                    <q-item-section>แก้ไขข้อมูล</q-item-section>
                  </q-item>
                  <q-item clickable v-close-popup @click="confirmDelete">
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
              <div class="text-bold">{{ patient.condition }}</div>
              <q-img :src="patient.image" alt="Patient Condition" class="icon-img" contain />
            </div>

            <!-- ขวา: ค่าออกซิเจน -->
            <div class="col-6 flex flex-center column q-pa-md oxygen-container">
              <div class="oxygen-header">ออกซิเจนในเลือด</div>
              <div class="oxygen-value">%SpO2</div>
              <div class="oxygen-number">{{ patient.oxygen }}</div>
            </div>
          </div>

          <!-- BPM Section -->
          <div class="row border-top bpm-section">
            <div class="col-6 q-pa-md"></div>
            <!-- ช่องว่างด้านซ้าย -->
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
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useDialogStore } from 'stores/dialogStore/dialogStore'

// router patientId เพื่อเปิด edit ฟอร์ม
// const editData = (patientId: string) => {
//   router.push(`/patientform-page/edit/${patientId}`)
// }

const dialogStore = useDialogStore()

async function confirmDelete() {
  const isConfirmed = await dialogStore.openDialog('คุณต้องการลบรายการที่เลือกใช่หรือไม่?')
  if (isConfirmed) {
    console.log('ลบข้อมูล')
    // เพิ่มโค้ดลบข้อมูลที่นี่ เช่น API call
  } else {
    console.log('ยกเลิกการลบ')
  }
}

onMounted(() => {})
const router = useRouter()

const goToPatientForm = async () => {
  try {
    await router.push('/patientform-page')
  } catch (error) {
    console.error('Navigation error:', error)
  }
}
const viewDetails = () => {
  console.log('ดูข้อมูลเพิ่มเติม')
}
const editData = () => {
  console.log('edit')
}

// const deleteData = () => {
//   console.log('ลบข้อมูล')
// }

const search = ref('')
const patients = ref([
  {
    id: 1,
    name: 'นายสมดี',
    status: 'critical',
    image: '/bedicon/left.jpeg',
    condition: 'ต้องการความช่วยเหลือ',
    oxygen: 99,
    heartRate: 140,
  },
  {
    id: 2,
    name: 'นายบุญรอด',
    status: 'critical',
    image: '/bedicon/center.png',
    condition: 'ต้องการความช่วยเหลือ',
    oxygen: 99,
    heartRate: 140,
  },
  {
    id: 3,
    name: 'นายบุญมี',
    status: 'stable',
    image: '/bedicon/sit.png',
    condition: 'ไม่อยู่บนเตียง',
    oxygen: 84,
    heartRate: 150,
  },
  {
    id: 4,
    name: 'นายมีบุญ',
    status: 'stable',
    image: '/bedicon/outofbed.jpeg',
    condition: 'ไม่อยู่บนเตียง',
    oxygen: 84,
    heartRate: 150,
  },
])

async function clickMore() {
  await router.push('/patientinfo-page')
}

function clickEdit() {}

function clickDelete() {}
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
  width: 110px; /* หรือปรับขนาดตามต้องการ */
  height: auto;
  border-radius: 8px;
}

.image-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 220px; /* ปรับขนาดให้เท่ากัน */
  max-height: 200px;
}

/* ปรับขนาดรูปภาพให้ไม่ซูมและเท่ากัน */
.icon-img {
  width: 150%;
  max-width: 200px;
  height: auto;
  object-fit: contain; /* ป้องกันการซูม */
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
  box-shadow: 0px 3px 5px rgba(0, 0, 0, 0.2); /* เพิ่มเงาด้านล่าง */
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
  border: 1px solid #333; /* เพิ่มเส้นกรอบ */
  border-radius: 8px;
  padding: 0px;
  background: white;
  width: 45%;
  margin: auto;
  box-shadow: 0px 3px 5px rgba(0, 0, 0, 0.2); /* เพิ่มเงา */
}

.oxygen-number {
  font-size: 36px;

  margin-bottom: 10px; /* เพิ่ม margin ล่าง */
}
</style>
