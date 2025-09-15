<template>
  <q-page class="q-pa-md bg-page" style="overflow: hidden; font-family: 'Sarabun', sans-serif">
    <div class="row items-center justify-between q-mb-md no-wrap">
      <div class="row items-center col-8">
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
          ตั้งค่าเซนเซอร์
        </q-toolbar-title>
      </div>

      <div class="rowcol-2">
        <q-input
          outlined
          dense
          v-model="search"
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

      <div class="rowcol-2">
        <q-btn
          class="q-px-md bg-white text-black"
          flat
          style="border: 1px solid #ccc"
          @click="templateDialog = true"
        >
          <span class="q-mr-sm">เพิ่ม</span>
          <q-btn
            round
            icon="add"
            color="black"
            text-color="white"
            class="q-ml-sm"
            style="width: 2px; height: 2px; font-size: 10px"
            @click="templateDialog = true"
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
        <!-- ปุ่ม Action -->
        <template v-slot:body-cell-manage="props">
          <q-td :props="props">
            <q-btn
              round
              dense
              color="primary"
              icon="person_add"
              @click="pairSensorToPatient(props.row)"
              class="q-mr-xs"
            />
            <q-btn
              round
              dense
              color="primary"
              icon="person_off"
              @click="sensorStore.unPairPatient(props.row.id)"
              class="q-mr-xs"
            />
            <q-btn
              round
              dense
              color="primary"
              icon="build"
              @click="router.push({ name: 'SensorSetting', query: { id: props.row.id } })"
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
    </div>
    <PairPatient
      v-if="sensorStore.selectedSensor && pairSensorDialog"
      :sensor="sensorStore.selectedSensor"
      @close="refreshDialog(true)"
    ></PairPatient>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { QTableProps } from 'quasar'
import type { Sensor } from 'src/models'
import { useRouter } from 'vue-router'
import { useSensorStore } from 'src/stores/sensorStore/sensorStore'
import PairPatient from 'src/components/dialog/PairPatient.vue'

const templateDialog = ref(false)
const pairSensorDialog = ref(false)
const router = useRouter()
const sensorStore = useSensorStore()
const template_name = ref('')

// ค้นหาด้วย Sensor ID และข้อมูลอื่นๆ
const search = ref('')
const rows = computed(() => {
  if (!search.value) return sensorStore.sensors
  const keyword = search.value.toString().toLowerCase()
  return sensorStore.sensors.filter((row) => {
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

const reset = () => {
  template_name.value = ''
  sensorStore.selectedSensorType = null
}

const refreshDialog = async (Refresh: boolean) => {
  pairSensorDialog.value = false
  if (Refresh) {
    await sensorStore.getSensors()
  }
}
// ✅ ฟังก์ชันสำหรับแสดงข้อความ pagination เป็นภาษาไทย
function getPaginationLabel(firstRowIndex: number, endRowIndex: number, totalRowsNumber: number) {
  return `${firstRowIndex}-${endRowIndex} จากทั้งหมด ${totalRowsNumber}`
}

function pairSensorToPatient(sensor: Sensor) {
  pairSensorDialog.value = true
  sensorStore.selectedSensor = sensor
}

onMounted(async () => {
  await sensorStore.getSensors()
  await sensorStore.getSensorType()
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
    field: 'manage',
    align: 'center',
    sortable: false,
  },
]
</script>

<style scoped>
.form-title {
  font-size: 2rem;
  font-family: 'Sarabun', 'Prompt', Arial, sans-serif;
}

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
  box-sizing: border-box;
}

:deep(.sensor-table .q-table__middle tbody tr) {
  height: 50px !important;
  max-height: 50px !important;
  min-height: 50px !important;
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
