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
      <q-toolbar-title class="form-title"> จัดการเตียง</q-toolbar-title>

      <div class="rowcol-2">
        <q-input
          outlined
          dense
          v-model="search"
          placeholder="ค้นหาเตียง / แผนก / ตึก"
          class="q-mx-md"
          style="width: 330px"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </div>

      <!-- Add Bed -->
      <q-btn
        class="q-px-md bg-white text-black"
        flat
        style="border: 1px solid #ccc"
        @click="$router.push('/bed-form')"
      >
        <div class="row items-center no-wrap">
          <span class="q-mr-sm">เพิ่ม</span>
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
        :rows="filteredBeds"
        :columns="columns"
        row-key="bed_id"
        separator="cell"
        class="bed-table"
        flat
        bordered
        :rows-per-page-options="[5, 10, 13]"
        :pagination="{ rowsPerPage: 13, page: 1 }"
        :pagination-label="getPaginationLabel"
        rows-per-page-label="จำนวนต่อหน้า:"
      >
        <!-- Toggle Status -->
        <template v-slot:body-cell-sensorStatus="props">
          <q-td :props="props">
            <q-toggle
              v-model="props.row.sensorStatus"
              true-value="Active"
              false-value="Inactive"
              color="blue"
            />
          </q-td>
        </template>

        <!-- ปุ่ม Action -->
        <!--ผูกผู้ป่วยกับเตียงเป็นDialog-->
        <template v-slot:body-cell-manage="props">
          <q-td :props="props">
            <q-btn
              round
              dense
              color="primary"
              icon="person_add"
              @click="props.row"
              class="q-mr-xs"
            />
            <q-btn
              round
              dense
              color="primary"
              icon="edit"
              style="margin-right: 4px"
              @click="router.push({ name: 'Bed Form', query: { id: props.row.id } })"
            />
            <q-btn
              round
              dense
              color="negative"
              icon="delete"
              @click="confirmDelete(props.row.id)"
            />
          </q-td>
        </template>
      </q-table>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { QTableProps } from 'quasar'
import type { BedRow, Sensor } from 'src/models'
import { useRouter } from 'vue-router'
import { useSensorStore } from 'src/stores/sensorStore/sensorStore'
import { useDialogStore } from 'src/stores/dialogStore/dialogStore'
import { useBedStore } from 'src/stores/bedStore/bedStore'
// import { useDepartmentStore } from '@/stores/departmentStore/departmentStore'

const router = useRouter()
const sensorStore = useSensorStore()
const dialogStore = useDialogStore()
const sensors = ref<Sensor[]>([])
const bedStore = useBedStore()
const beds = ref<BedRow[]>([])
// const departmentStore = useDepartmentStore()

// ค้นหา
const search = ref('')
const filteredBeds = computed(() => {
  if (!search.value) return beds.value
  const keyword = search.value.toLowerCase()
  return beds.value.filter((row) => {
    const searchableFields = [
      row.bed_id?.toString(),
      row.departmentBuilding?.department?.name,
      row.departmentBuilding?.building?.build_name,
      row.departmentBuilding?.floor?.floor_name,
    ].filter(Boolean)
    return searchableFields.join(' ').toLowerCase().includes(keyword)
  })
})

const confirmDelete = async (id: number) => {
  const isConfirmed = await dialogStore.openDialog(
    'คุณต้องการลบข้อมูลนี้ใช่หรือไม่?',
    'confirm-cancel',
  )
  if (isConfirmed) {
    await sensorStore.deleteSensor(id)
    await sensorStore.getSensors()
    sensors.value = sensorStore.sensors
  }
}

// ✅ ฟังก์ชันสำหรับแสดงข้อความ pagination เป็นภาษาไทย
function getPaginationLabel(firstRowIndex: number, endRowIndex: number, totalRowsNumber: number) {
  return `${firstRowIndex}-${endRowIndex} จากทั้งหมด ${totalRowsNumber}`
}

onMounted(async () => {
  await bedStore.fetchBeds()
  console.log('Beds from store:', bedStore.beds)

  beds.value = bedStore.beds.map((b) => ({
    bed_id: b.bed_id,
    department_name: b.departmentBuilding?.department?.name ?? '-',
    building_name: b.departmentBuilding?.building?.build_name ?? '-',
    floor_name: b.departmentBuilding?.floor?.floor_name ?? '-',
    sensor: b.sensor_id ? { name: 'Sensor ' + b.sensor_id } : {},
    patient: b.patient_id ? { name: 'Patient ' + b.patient_id } : {},
  }))
})

// columns Table
const columns: QTableProps['columns'] = [
  {
    name: 'id',
    label: 'หมายเลขเตียง',
    field: (row: BedRow) => row.bed_id,
    align: 'center',
    sortable: true,
  },
  {
    name: 'department',
    label: 'แผนก',
    field: (row: BedRow) => row.department_name || '-',
    align: 'center',
    sortable: true,
  },
  {
    name: 'building',
    label: 'ตึก',
    field: (row: BedRow) => row.building_name || '-',
    align: 'center',
    sortable: true,
  },
  {
    name: 'floor',
    label: 'ชั้น',
    field: (row: BedRow) => row.floor_name || '-',
    align: 'center',
    sortable: true,
  },
  {
    name: 'sensor',
    label: 'Sensor',
    field: (row: BedRow) => row.sensor?.name || '-',
    align: 'center',
    sortable: true,
  },
  {
    name: 'patient',
    label: 'Patient',
    field: (row: BedRow) => row.patient?.name || '-',
    align: 'center',
    sortable: true,
  },
  {
    name: 'manage',
    label: 'จัดการ',
    field: 'bed_id',
    align: 'center',
    sortable: false,
  },
]
</script>

<style scoped>
.button {
  width: 100px;
  border: 1px solid black;
  border-radius: 0%;
}

.card_template {
  border: 1px solid black;
  border-radius: 2;
}

/* .bg-page {
  background: white;
  font-family: 'Sarabun', sans-serif;
} */

.form-title {
  font-size: 2rem;
  font-family: 'Sarabun', 'Prompt', Arial, sans-serif;
}

/* ✅ เพิ่ม styling เหมือน sensor table - คัดลอกจาก NotificationHistory */
:deep(.bed-table) {
  border: 1px solid #000;
  border-radius: 0;
  width: 100%;
  font-family: 'Sarabun', sans-serif;
  min-height: 600px;
}

:deep(.bed-table thead tr) {
  background-color: #222d32;
}

:deep(.bed-table thead th) {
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
  vertical-align: middle;
  box-sizing: border-box;
}

:deep(.bed-table thead th:first-child),
:deep(.bed-table tbody td:first-child) {
  border-left: 1px solid #000;
}

:deep(.bed-table tbody td) {
  border-right: 1px solid #000;
  border-bottom: 1px solid #000;
  padding: 8px 12px;
  text-align: center !important;
  font-size: 14px !important;
  height: 50px !important;
  max-height: 50px !important;
  min-height: 50px !important;
  vertical-align: middle;
  box-sizing: border-box !important;
}

:deep(.bed-table .q-table__middle tbody tr) {
  height: 50px !important;
  max-height: 50px !important;
  min-height: 50px !important;
  box-sizing: border-box !important;
  border-bottom: 1px solid #000;
}

/* ✅ เพิ่ม zebra striping - สลับสีเทา-ขาว */
:deep(.bed-table .q-table__middle tbody tr:nth-child(even)) {
  background-color: #f5f5f5;
}

:deep(.bed-table .q-table__middle tbody tr:nth-child(odd)) {
  background-color: #ffffff;
}

:deep(.bed-table .q-table__middle tbody tr:hover) {
  background-color: #e3f2fd !important;
}

/* ✅ Pagination controls */
:deep(.bed-table .q-table__bottom) {
  display: flex;
  justify-content: flex-end;
  margin-top: 0 !important;
  padding-top: 0 !important;
}

:deep(.bed-table .q-table__bottom .q-table__control) {
  justify-content: flex-end;
}

/* ✅ ลบกรอบของ dropdown pagination */
:deep(.bed-table .q-table__bottom .q-field--outlined .q-field__control) {
  border: none;
}

:deep(.bed-table .q-table__bottom .q-field__control:before) {
  border: none;
}

:deep(.bed-table .q-table__bottom .q-field__control:after) {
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

:deep(.bed-table th:nth-child(1)),
:deep(.bed-table td:nth-child(1)) {
  width: 170px !important;
  min-width: 100px !important;
  max-width: 200px !important;
  white-space: nowrap;
  text-align: center;
}
</style>
