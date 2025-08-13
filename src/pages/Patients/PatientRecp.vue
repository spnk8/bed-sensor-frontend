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
          <q-td :props="props">
            <q-toggle
              v-model="props.row.status"
              :true-value="1"
              :false-value="0"
              color="blue"
              :label="props.row.status === 1 ? 'Active' : 'Inactive'"
              @update:model-value="(val) => updateStatus(props.row, val)"
            />
          </q-td>
        </template>

        <!-- ปุ่ม Action -->
        <template v-slot:body-cell-manage="props">
          <q-td :props="props">
            <q-btn
              round
              dense
              color="primary"
              icon="build"
              @click="editData(props.row.patient_id)"
              class="q-mr-xs"
            />
            <q-btn
              round
              dense
              color="negative"
              icon="delete"
              @click="confirmDelete(props.row.patient_id)"
            />
          </q-td>
        </template>
      </q-table>

      <!-- Template Create -->
      <q-dialog v-model="templateDialog">
        <q-card style="width: 600px; height: 280px" class="card_template">
          <q-card-section>
            <div class="text-h4" style="text-align: center">ตั้งชื่อ Template</div>
          </q-card-section>

          <q-card-section>
            <div class="col q-col-gutter-md">
              <div class="col-12">
                <q-input
                  outlined
                  dense
                  v-model="name"
                  placeholder="Template Name"
                  class="q-mx-md"
                  style="width: 500px"
                >
                </q-input>
              </div>
              <div class="col-12" style="margin-left: 17px">
                <q-btn-dropdown style="width: 500px" class="q-pa-xs">
                  <template v-slot:label>
                    <div class="row justify-between items-center full-width">
                      <span class="text-left" style="margin-left: 7px">DROPDOWN BUTTON</span>
                    </div>
                  </template>
                  <q-list>
                    <q-item clickable v-close-popup>
                      <q-item-section>
                        <q-item-label>Photos</q-item-label>
                      </q-item-section>
                    </q-item>

                    <q-item clickable v-close-popup>
                      <q-item-section>
                        <q-item-label>Videos</q-item-label>
                      </q-item-section>
                    </q-item>

                    <q-item clickable v-close-popup>
                      <q-item-section>
                        <q-item-label>Articles</q-item-label>
                      </q-item-section>
                    </q-item>
                  </q-list>
                </q-btn-dropdown>
              </div>
            </div>
          </q-card-section>

          <q-card-actions align="center" style="margin: 12px">
            <q-btn
              class="button"
              label="ยืนยัน"
              color="black"
              v-close-popup
              style="margin-right: 26px"
            />
            <q-btn flat class="button" label="ยกเลิก" color="secondry" v-close-popup />
          </q-card-actions>
        </q-card>
      </q-dialog>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { QTableProps } from 'quasar'
import { useRouter } from 'vue-router'
import { name } from '@vue/eslint-config-prettier/skip-formatting'
import { useDialogStore } from 'src/stores/dialogStore/dialogStore'
import type { Patient } from 'src/models'
import { usePatientStore } from 'src/stores/patientStore/patientStore'
import { useAuthStore } from 'src/stores/authStore/authStore'
 // Import your patient store
const patientStore = usePatientStore()
const templateDialog = ref(false)
const router = useRouter()
const dialogStore = useDialogStore()
const goToPatientForm = () => router.push('/patientform-page') // Update redirect
const patients = ref<Patient[]>([])
const editData = (patient_id: number) => router.push(`/patientform-page/${patient_id}`) // Update edit
const authStore = useAuthStore()

const confirmDelete = async (patient_id: number) => {
  const isConfirmed = await dialogStore.openDialog(
    'คุณต้องการลบข้อมูลนี้ใช่หรือไม่?',
    'confirm-cancel',
  )

  if (isConfirmed) {
    await patientStore.deletePatient(patient_id)
    await patientStore.fetchAllPatients()
    patients.value =  patientStore.patients
  }
}
// ค้นหาด้วย Sensor ID
const search = ref('')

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

const updateStatus = async (row: Patient, newStatus: 0 | 1 | undefined) => {
  // Ensure newStatus is a valid status value
  if (newStatus !== 0 && newStatus !== 1) {
    console.warn('Invalid status value:', newStatus)
    return
  }
  
  // TypeScript now knows newStatus is 0 | 1
  await patientStore.updatePatient(row.patient_id, { ...row, status: newStatus })
  if (authStore.currentUser?.role_id === 3) {
    await patientStore.fetchAllPatients()
    patients.value = patientStore.patients
  } else {
    // You may want to get the user's floor_id from authStore or another source
    const floor_id = authStore.currentUser?.floor_id
    if (floor_id) {
      await patientStore.fetchAllPatientsByFloor(floor_id)
      patients.value = patientStore.patients
    } else {
      patients.value = []
    }
  }
  patients.value =  patientStore.patients
}

// ✅ ฟังก์ชันสำหรับแสดงข้อความ pagination เป็นภาษาไทย
function getPaginationLabel(firstRowIndex: number, endRowIndex: number, totalRowsNumber: number) {
  return `${firstRowIndex}-${endRowIndex} จากทั้งหมด ${totalRowsNumber}`
}

onMounted(async () => {
  // If role_id is 3, fetch all patients. Otherwise, fetch by floor.
  if (authStore.currentUser?.role_id === 3) {
    await patientStore.fetchAllPatients()
    patients.value = patientStore.patients
  } else {
    // You may want to get the user's floor_id from authStore or another source
    const floor_id = authStore.currentUser?.floor_id
    if (floor_id) {
      await patientStore.fetchAllPatientsByFloor(floor_id)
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
    label: 'ชื่อ',
    field: 'name',
    align: 'left',
    sortable: true,
  },
  {
    name: 'room_id',
    label: 'ห้อง',
    field: 'room_id',
    align: 'left',
    sortable: true,
  },
  {
    name: 'status',
    label: 'สถานะ',
    field: 'status',
    align: 'center',
    sortable: true,
  },
  {
    name: 'manage',
    label: 'จัดการ',
    field: 'manage',
    align: 'center',
    sortable: false,
  },
]

// Use QTableProps and filter columns for status
const filteredColumns = computed<QTableProps['columns']>(() => {
  if (showStatusColumn.value) {
    return columns
  }
  return columns.filter(col => col.name !== 'status')
})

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
