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
      <q-toolbar-title class="form-title"> จัดการเซนเซอร์</q-toolbar-title>

      <div class="rowcol-2">
        <q-input
          outlined
          dense
          v-model="search"
          placeholder="Sensor ID"
          class="q-mx-md"
          style="width: 330px"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </div>

      <!-- Add Sensor -->
      <div class="rowcol-2">
        <q-btn class="q-px-md bg-white text-black" flat style="border: 1px solid #ccc">
          <q-menu>
            <q-list style="min-width: 150px">
              <q-item clickable v-close-popup @click="router.push('/sensorsform-page')">
                <q-item-section>เพิ่มเซนเซอร์</q-item-section>
              </q-item>
              <q-item clickable v-close-popup @click="templateDialog = true">
                <q-item-section>เพิ่มเทมเพลต</q-item-section>
              </q-item>
              <q-item clickable v-close-popup @click="router.push('/sensorstatus-page')">
                <q-item-section>เซนเซอร์สเตตัส</q-item-section>
              </q-item>
            </q-list>
          </q-menu>
          <span class="q-mr-sm">เพิ่ม</span>
          <q-btn
            round
            icon="add"
            color="black"
            text-color="white"
            class="q-ml-sm"
            style="width: 2px; height: 2px; font-size: 10px"
          >
          </q-btn>
        </q-btn>
      </div>
    </div>

    <!-- Table -->
    <div>
      <q-table
        :rows="rows"
        :columns="columns"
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
        <template v-slot:body-cell-manage="props">
          <q-td :props="props">
            <q-btn
              round
              dense
              color="primary"
              class="q-mr-xs"
              icon="build"
              @click="router.push({ name: 'SensorSetting', query: { id: props.row.id } })"
            />
            <q-btn
              round
              dense
              color="primary"
              icon="edit"
              style="margin-right: 4px"
              @click="router.push({ name: 'SensorForm', query: { id: props.row.id } })"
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

      <!-- Template Create -->
      <q-dialog
        v-model="templateDialog"
        persistent
        style="overflow: hidden; font-family: 'Sarabun', sans-serif"
      >
        <q-card style="width: 700px; height: 370px" class="card_template">
          <q-card-section>
            <div class="text-h4" style="text-align: center; margin-top: 50px">ตั้งค่าเทมเพลต</div>
          </q-card-section>

          <q-card-section>
            <div class="col q-col-gutter-md">
              <div class="col-12">
                <q-input
                  outlined
                  dense
                  v-model="template_name"
                  placeholder="ชื่อเทมเพลต"
                  class="q-mx-md"
                  style="width: 500px"
                >
                </q-input>
              </div>
              <div class="col-12" style="margin-left: 17px">
                <q-btn-dropdown style="width: 500px" class="q-pa-xs">
                  <template v-slot:label>
                    <div class="row justify-between items-center full-width">
                      <span class="text-left" style="margin-left: 7px">{{
                        sensorStore.selectedSensorType?.name || 'เลือกประเภทเซนเซอร์'
                      }}</span>
                    </div>
                  </template>
                  <q-list>
                    <q-item
                      v-for="type in sensorStore.sensorsType"
                      :key="type.id"
                      clickable
                      v-close-popup
                      @click="sensorStore.selectedSensorType = type"
                    >
                      <q-item-section>
                        <q-item-label>{{ type.name }}</q-item-label>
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
              v-close-popup
              style="margin-right: 26px; background-color: #222d32; color: white"
              @click="
                sensorStore.addTemplate({
                  name: template_name,
                  sensorType_Id: sensorStore.selectedSensorType?.id ?? null,
                })
              "
            />
            <q-btn
              flat
              class="button"
              label="ยกเลิก"
              color="secondry"
              v-close-popup
              @click="reset()"
            />
          </q-card-actions>
        </q-card>
      </q-dialog>
      <confirmDialog v-if="showDialog" @close="showDialog = false" />
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { QTableProps } from 'quasar'
import type { Sensor } from 'src/models'
import confirmDialog from 'src/components/dialog/ConfirmDialog.vue'
import { useRouter } from 'vue-router'
import { useSensorStore } from 'src/stores/sensorStore/sensorStore'
import { useDialogStore } from 'src/stores/dialogStore/dialogStore'

const templateDialog = ref(false)
const showDialog = ref(false)
const router = useRouter()
const sensorStore = useSensorStore()
const dialogStore = useDialogStore()
const template_name = ref('')
const sensors = ref<Sensor[]>([])

// ค้นหา Sensor
const search = ref('')
const rows = computed(() => {
  if (!search.value) return sensors.value
  const keyword = search.value.toString().toLowerCase()
  return sensors.value.filter((row) => {
    // สร้าง searchable string จาก fields ที่เป็น primitive values
    const searchableFields = [
      row.id?.toString(),
      row.name,
      row.mac,
      row.desc,
      row.sensorStatus,
      row.patientId?.toString(),
      row.patient?.name,
      row.patient?.patient_id?.toString(),
    ].filter(Boolean) // กรองค่า null/undefined ออก

    const rowString = searchableFields.join(' ').toLowerCase()
    return rowString.includes(keyword)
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

const reset = () => {
  template_name.value = ''
  sensorStore.selectedSensorType = null
}

// ✅ ฟังก์ชันสำหรับแสดงข้อความ pagination เป็นภาษาไทย
function getPaginationLabel(firstRowIndex: number, endRowIndex: number, totalRowsNumber: number) {
  return `${firstRowIndex}-${endRowIndex} จากทั้งหมด ${totalRowsNumber}`
}

onMounted(async () => {
  await sensorStore.getSensors()
  await sensorStore.getSensorType()
  sensors.value = sensorStore.sensors
  console.log('Sensors data:', sensors.value)
  console.log('First sensor:', sensors.value[0])
})

// columns Table
const columns: QTableProps['columns'] = [
  {
    name: 'id',
    label: 'รหัสเซนเซอร์',
    field: 'id',
    align: 'center',
    sortable: true,
  },
  {
    name: 'name',
    label: 'ชื่อเซนเซอร์',
    field: 'name',
    align: 'center',
    sortable: true,
  },
  {
    name: 'mac',
    label: 'Mac Address',
    field: 'mac',
    align: 'center',
    sortable: true,
  },
  {
    name: 'sensorType_Id',
    label: 'ประเภทเซนเซอร์',
    field: 'sensorType_Id',
    align: 'center',
    sortable: true,
    format: (val) => {
      const type = sensorStore.sensorsType.find((t) => t.id === val)
      return type ? type.name : '-'
    },
  },
  {
    name: 'patientID',
    label: 'รหัสผู้ป่วย',
    field: (row) => {
      if (row.patient) {
        return `${row.patient.name} (ID: ${row.patient.patient_id})`
      } else if (row.patientId) {
        return `ID: ${row.patientId}`
      }
      return '-'
    },
    align: 'center',
    sortable: true,
  },
  {
    name: 'manage',
    label: 'จัดการ',
    field: 'id',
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
:deep(.sensor-table) {
  border: 1px solid #000;
  border-radius: 0;
  width: 100%;
  font-family: 'Sarabun', sans-serif;
  min-height: 600px;
}

:deep(.sensor-table thead tr) {
  background-color: #222d32;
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
  vertical-align: middle;
  box-sizing: border-box;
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
  vertical-align: middle;
  box-sizing: border-box !important;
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
