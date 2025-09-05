<template>
  <q-page class="q-pa-md bg-page" style="overflow: hidden; font-family: 'Sarabun', sans-serif">
    <div class="row items-center justify-between q-mb-md no-wrap">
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
      <q-toolbar-title style="vertical-align: middle" class="form-title">
        จัดการข้อมูลผู้ป่วย
      </q-toolbar-title>

      <div class="row items-center">
        <q-input
          outlined
          dense
          v-model="search"
          type="text"
          placeholder="ค้นหา"
          class="q-mx-md"
          style="width: 330px"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </div>

      <!-- Template -->
      <q-btn
        class="q-px-md bg-white text-black"
        flat
        style="border: 1px solid #ccc"
        @click="goToPatientForm"
      >
        <div class="row items-center no-wrap">
          <span class="q-mr-sm">เพิ่มผู้ใช้</span>
          <q-btn
            round
            icon="add"
            color="black"
            text-color="white"
            class="q-ml-sm"
            style="width: 2px; height: 2px; font-size: 10px"
          />
        </div>
      </q-btn>
    </div>

    <!-- Table -->
    <div>
      <q-table
        :rows="rows"
        :columns="filteredColumns"
        row-key="id"
        separator="cell"
        class="sensor-table"
        flat
        bordered
        :rows-per-page-options="[5, 10, 13]"
        :pagination="{ rowsPerPage: 13, page: 1 }"
        :pagination-label="getPaginationLabel"
        rows-per-page-label="จำนวนต่อหน้า:"
      >
        <template v-slot:body-cell-status="props">
          <q-td :props="props" class="text-center">
            <q-icon
              :name="props.row.status === 1 ? 'circle' : 'circle'"
              :color="props.row.status === 1 ? 'green' : 'red'"
              size="16px"
            />
          </q-td>
        </template>

        <!-- ปุ่ม Action -->
        <template v-slot:body-cell-manage="props">
          <q-td :props="props">
            <q-btn
              dense
              text-color="white"
              icon="search"
              label="ข้อมูลผู้ป่วย"
              class="q-mr-xs q-mb-xs"
              size="sm"
              @click="showPatientDetail(props.row)"
              style="min-width: 120px; border-radius: 4px; background-color: #222d32"
            />
            <q-btn
              dense
              text-color="white"
              icon="folder_open"
              label="ประวัติการรักษา"
              class="q-mr-xs q-mb-xs"
              size="sm"
              @click="showPatientHistory(props.row)"
              style="min-width: 140px; border-radius: 4px; background-color: #222d32"
              ><!-- ประวัติรักษา -->
              <q-menu anchor="bottom right" self="top right">
                <q-list style="min-width: 350px">
                  <q-item-label
                    header
                    class="text-bold text-white q-pa-sm row justify-between items-center"
                    style="background-color: #222d32"
                  >
                    <span>ประวัติการรักษา</span>

                    <q-btn flat dense round icon="close" color="white" v-close-popup />
                  </q-item-label>

                  <q-separator />
                  <q-list style="padding-bottom: 100px">
                    <q-item
                      v-for="(row, index) in historyMed"
                      :key="index"
                      class="q-py-md full-width"
                      style="
                        border: 1px solid #ccc;
                        border-left: 5px solid red;
                        border-radius: 8px;
                        min-height: 80px;
                        width: 100%;
                      "
                    >
                      <!-- ส่วนข้อมูลหลัก -->
                      <q-item-section>
                        <div class="row justify-between">
                          <q-td :props="historyMed">
                            <q-expansion-item
                              v-for="(record, idx) in props.row.history"
                              :key="idx"
                              expand-separator
                              icon="event"
                              :label="record.date"
                              header-class="bg-grey-2 text-dark"
                            >
                              <q-card>
                                <q-card-section>
                                  <div><b>รายละเอียด:</b> {{ row }}</div>
                                  <div><b>แพทย์ผู้รักษา:</b> {{ record.doctor }}</div>
                                  <div><b>ยา:</b> {{ record.medicine }}</div>
                                </q-card-section>
                              </q-card>
                            </q-expansion-item>
                          </q-td>
                        </div>
                      </q-item-section>
                    </q-item>

                    <div style="height: 350px"></div>
                  </q-list>
                </q-list> </q-menu
            ></q-btn>
            <q-btn dense round flat icon="menu" style="font-size: 24px; color: #222d32">
              <q-menu>
                <q-list style="min-width: 150px">
                  <q-item clickable @click="editData(props.row.patient_id)" v-close-popup>
                    <q-item-section>แก้ไขข้อมูล</q-item-section>
                  </q-item>

                  <q-item
                    v-if="authStore.currentUser?.role_id !== 1"
                    clickable
                    v-close-popup
                    @click="confirmDelete(props.row.patient_id)"
                  >
                    <q-item-section>ลบข้อมูล</q-item-section>
                  </q-item>
                </q-list>
              </q-menu>
            </q-btn>
          </q-td>
        </template>
      </q-table>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { QTableProps } from 'quasar'
import { useRouter } from 'vue-router'
import { useDialogStore } from 'src/stores/dialogStore/dialogStore'
import { type PatientHistory, type Patient } from 'src/models'
import { usePatientStore } from 'src/stores/patientStore/patientStore'
import { useAuthStore } from 'src/stores/authStore/authStore'
// Import your patient store
const patientStore = usePatientStore()
const router = useRouter()
const dialogStore = useDialogStore()
const goToPatientForm = () => router.push('/patientform-page') // Update redirect
const patients = ref<Patient[]>([])
const editData = (patient_id: number) => router.push(`/patientform-page/${patient_id}`) // Update edit
const authStore = useAuthStore()
const search = ref('') // ค้นหา Patient
const historyMed = ref<PatientHistory | null>(null)

const confirmDelete = async (patient_id: number) => {
  const isConfirmed = await dialogStore.openDialog(
    'คุณต้องการลบข้อมูลนี้ใช่หรือไม่?',
    'confirm-cancel',
  )

  if (isConfirmed) {
    await patientStore.deletePatient(patient_id)
    await patientStore.fetchAllPatients()
    patients.value = patientStore.patients
  }
}

const rows = computed(() => {
  if (!search.value) return patients.value
  const keyword = String(search.value).toLowerCase()
  return patients.value.filter((row) => {
    return (
      String(row.patient_id).includes(keyword) ||
      (row.name && row.name.toLowerCase().includes(keyword))
    )
  })
})

// const updateStatus = async (row: Patient, newStatus: 0 | 1 | undefined) => {
//   // Ensure newStatus is a valid status value
//   if (newStatus !== 0 && newStatus !== 1) {
//     console.warn('Invalid status value:', newStatus)
//     return
//   }

//   // TypeScript now knows newStatus is 0 | 1
//   await patientStore.updatePatient(row.patient_id, { ...row, status: newStatus })
//   if (authStore.currentUser?.role_id === 3) {
//     await patientStore.fetchAllPatients()
//     patients.value = patientStore.patients
//   } else {
//     // You may want to get the user's floor_id from authStore or another source
//     const floor_id = authStore.currentUser?.floor_id
//     if (floor_id) {
//       await patientStore.fetchAllPatientsByFloor(floor_id)
//       patients.value = patientStore.patients
//     } else {
//       patients.value = []
//     }
//   }
//   patients.value = patientStore.patients
// }

function getPaginationLabel(firstRowIndex: number, endRowIndex: number, totalRowsNumber: number) {
  return `${firstRowIndex}-${endRowIndex} จากทั้งหมด ${totalRowsNumber}`
}

onMounted(async () => {
  // If role_id is 3, fetch all patients. Otherwise, fetch by floor.
  if (authStore.currentUser?.role_id === 3) {
    await patientStore.fetchAllPatients()
    patients.value = patientStore.patients
  }
  if (authStore.currentUser?.role_id === 4) {
    const site = authStore.currentUser?.sites_id
    if (site) {
      await patientStore.fetchAllPatientsBySite(site)
      patients.value = patientStore.patients
    } else {
      patients.value = []
    }
  }
})
const showStatusColumn = computed(() => authStore.currentUser?.role_id === 3)

const columns: QTableProps['columns'] = [
  {
    name: 'patient_id',
    label: 'รหัสผู้ป่วย',
    field: 'patient_id',
    align: 'left',
    sortable: true,
  },
  {
    name: 'name',
    label: 'ชื่อ-นามสกุล',
    field: 'name',
    align: 'left',
    sortable: true,
  },
  {
    name: 'age',
    label: 'อายุ',
    field: 'birthDate',
    align: 'left',
    sortable: true,
    format: (val: string) => {
      if (!val) return '-'
      const birth = new Date(val)
      const diff = Date.now() - birth.getTime()
      const age = new Date(diff).getUTCFullYear() - 1970
      return age
    },
  },
  {
    name: 'sex',
    label: 'เพศ',
    field: 'sex',
    align: 'left',
    sortable: true,
    format: (val: string) => {
      if (val === 'M') return 'ชาย'
      if (val === 'F') return 'หญิง'
      return '-'
    },
  },
  {
    name: 'room_id',
    label: 'ห้อง',
    field: 'room_id',
    align: 'left',
    sortable: true,
  },
  {
    name: 'tel',
    label: 'เบอร์ติดต่อญาติ',
    field: 'telFam',
    align: 'left',
    sortable: true,
  },
  {
    name: 'manage',
    label: 'จัดการ',
    field: 'manage',
    align: 'left',
    sortable: false,
  },
]

// Use QTableProps and filter columns for status
const filteredColumns = computed<QTableProps['columns']>(() => {
  if (showStatusColumn.value) {
    return columns
  }
  return columns.filter((col) => col.name !== 'status')
})

async function showPatientDetail(row: Patient) {
  await router.push(`/patientinfo-page/${row.patient_id}`)
}

function showPatientHistory(row: Patient) {
  return row
}
</script>

<style scoped>
.form-title {
  font-size: 2rem;
  font-family: 'Sarabun', 'Prompt', Arial, sans-serif;
}

/* .bg-page {
  background: white;
  font-family: 'Sarabun', sans-serif;
} */

.button {
  width: 100px;
  border: 1px solid black;
  border-radius: 0%;
}

.card_template {
  border: 1px solid black;
  border-radius: 2;
}

/* ✅ เพิ่ม styling เหมือน sensor table - คัดลอกจาก NotificationHistory */
:deep(.sensor-table) {
  border: 1px solid #000;
  border-radius: 0;
  width: 100%;
  font-family: 'Sarabun', sans-serif;
  min-height: 600px;
}

:deep(.sensor-table thead tr) {
  background-color: #222d32;
  height: 50px !important;
  max-height: 50px !important;
  min-height: 50px !important;
  box-sizing: border-box !important;
}

:deep(.sensor-table thead th) {
  color: white;
  font-size: 16px;
  font-weight: bold;
  border-right: 1px solid #000;
  border-bottom: 1px solid #000;
  padding: 8px 12px;
  text-align: center !important;
  height: 50px !important;
  max-height: 50px !important;
  min-height: 50px !important;
  box-sizing: border-box !important;
  vertical-align: middle;
}

:deep(.sensor-table thead th:first-child),
:deep(.sensor-table tbody td:first-child) {
  border-left: 1px solid #000;
}

:deep(.sensor-table tbody td) {
  border-right: 1px solid #000;
  border-bottom: 1px solid #000;
  padding: 8px 12px;
  text-align: center !important;
  font-size: 14px !important;
  height: 50px !important;
  max-height: 50px !important;
  min-height: 50px !important;
  box-sizing: border-box !important;
  vertical-align: middle;
}

:deep(.sensor-table .q-table__middle tbody tr) {
  height: 50px !important;
  max-height: 50px !important;
  min-height: 50px !important;
  box-sizing: border-box !important;
  border-bottom: 1px solid #000;
}

/* ✅ เพิ่ม zebra striping - สลับสีเทา-ขาว */
:deep(.sensor-table .q-table__middle tbody tr:nth-child(even)) {
  background-color: #f5f5f5;
}

:deep(.sensor-table .q-table__middle tbody tr:nth-child(odd)) {
  background-color: #ffffff;
}

:deep(.sensor-table .q-table__middle tbody tr:hover) {
  background-color: #e3f2fd !important;
}

/* ✅ Pagination controls */
:deep(.sensor-table .q-table__bottom) {
  display: flex;
  justify-content: flex-end;
  margin-top: 0 !important;
  padding-top: 0 !important;
}

:deep(.sensor-table .q-table__bottom .q-table__control) {
  justify-content: flex-end;
}

/* ✅ ลบกรอบของ dropdown pagination */
:deep(.sensor-table .q-table__bottom .q-field--outlined .q-field__control) {
  border: none;
}

:deep(.sensor-table .q-table__bottom .q-field__control:before) {
  border: none;
}

:deep(.sensor-table .q-table__bottom .q-field__control:after) {
  border: none;
}

/* ✅ ซ่อน scrollbar ทั้งหมด */
:deep(*) {
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* Internet Explorer 10+ */
}

:deep(*::-webkit-scrollbar) {
  width: 0px;
  background: transparent; /* Chrome/Safari/Webkit */
}
</style>
