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
          ประวัติการแจ้งเตือน
        </q-toolbar-title>
      </div>

      <div class="rowcol-2">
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
    </div>

    <!-- Table -->
    <div>
      <q-table
        :rows="rows"
        :columns="visibleColumns"
        row-key="id"
        virtual-scroll
        style="height: 770px"
        flat
        class="sensor-table"
        bordered
        :rows-per-page-options="[15]"
      >
        <!-- ปุ่ม Action -->

        <template v-slot:body-cell-sensor="props">
          <q-td :props="props">
            <q-btn
              unelevated
              color="black"
              icon="folder"
              label="เซ็นเซอร์"
              @click="showSensorDetail(props.row)"
              style="min-width: 120px"
            />
          </q-td>
        </template>
        <template v-slot:body-cell-Additional_info="props">
          <q-td :props="props">
            <q-btn
              unelevated
              color="black"
              icon="person"
              label="ข้อมูลผู้ป่วย"
              @click="showPatientDetail(props.row)"
              style="min-width: 120px; margin-right: 8px"
            />
            <q-btn
              unelevated
              color="black"
              icon="warning"
              label="ข้อมูลการแจ้งเตือน"
              @click="showPatientInfo(props.row)"
              style="min-width: 120px; margin-right: 8px"
            />
            <!-- Add your second rectangle button here if needed -->
          </q-td>
        </template>
      </q-table>
      <q-dialog v-model="patientInfoDialog">
        <q-card style="min-width: 700px; max-width: 900px">
          <q-card-section class="row items-center justify-between">
            <div class="text-h6" style="width: 100%; text-align: center">ข้อมูลการแจ้งเตือน</div>
            <q-btn
              icon="close"
              flat
              round
              dense
              @click="patientInfoDialog = false"
              style="position: absolute; top: 8px; right: 8px"
            />
          </q-card-section>
          <q-card-section>
            <div style="margin-bottom: 18px">
              <b>รหัสผู้ป่วย:</b> {{ patientInfoDetail?.Patient_Id }}
            </div>
            <div style="margin-bottom: 18px">
              <b>ชื่อผู้ป่วย:</b> {{ getName(String(patientInfoDetail?.Patient_Id)) }}
            </div>
            <div style="margin-bottom: 18px">
              <b>วัน-เวลาแจ้งเตือน:</b> {{ patientInfoDetail?.Noti_time }}
            </div>
            <div style="margin-bottom: 18px">
              <b>ประเภทแจ้งเตือน:</b> {{ patientInfoDetail?.Noti_type }}
            </div>
            <div style="margin-bottom: 18px">
              <b>รายละเอียด:</b> {{ patientInfoDetail?.Noti_desc }}
            </div>
            <div style="margin-bottom: 18px">
              <b>สถานะ:</b> {{ getStatusText(patientInfoDetail?.Status ?? null) }}
            </div>
            <div style="margin-bottom: 18px">
              <b>ผู้ใช้งาน:</b> {{ getUserName(patientInfoDetail?.User_id ?? 0) }}
            </div>
          </q-card-section>
          <q-card-actions align="center">
            <q-btn
              class="button"
              label="ยืนยัน"
              color="black"
              @click="patientInfoDialog = false"
              style="width: 120px"
            />
          </q-card-actions>
        </q-card>
      </q-dialog>
      <q-dialog v-model="patientDetailDialog">
        <q-card style="min-width: 700px; max-width: 900px">
          <q-card-section class="row items-center justify-between">
            <div class="text-h6" style="width: 100%; text-align: center">ข้อมูลผู้ป่วย</div>
            <q-btn
              icon="close"
              flat
              round
              dense
              @click="patientDetailDialog = false"
              style="position: absolute; top: 8px; right: 8px"
            />
          </q-card-section>
          <q-card-section>
            <div style="margin-bottom: 18px">
              <b>รหัสผู้ป่วย:</b> {{ patientDetail?.Patient_Id }}
            </div>
            <div style="margin-bottom: 18px">
              <b>ชื่อผู้ป่วย:</b> {{ getName(String(patientDetail?.Patient_Id)) }}
            </div>
            <!-- Add more patient info fields as needed -->
          </q-card-section>
          <q-card-actions align="center">
            <q-btn
              class="button"
              label="ยืนยัน"
              color="black"
              @click="patientDetailDialog = false"
              style="width: 120px"
            />
          </q-card-actions>
        </q-card>
      </q-dialog>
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
  <q-dialog v-model="sensorDialog">
    <q-card style="min-width: 500px; max-width: 700px">
      <q-card-section class="row items-center justify-between">
        <div class="text-h6" style="width: 100%; text-align: center">ข้อมูลเซ็นเซอร์</div>
        <q-btn
          icon="close"
          flat
          round
          dense
          @click="sensorDialog = false"
          style="position: absolute; top: 8px; right: 8px"
        />
      </q-card-section>
      <q-card-section>
        <div style="margin-bottom: 18px"><b>Sensor ID:</b> {{ sensorDetail.Sensor_id }}</div>
        <div style="margin-bottom: 18px"><b>Sensor Type:</b> {{ sensorDetail.Sensor_type }}</div>
        <div style="margin-bottom: 18px"><b>Device ID:</b> {{ sensorDetail.Device_id }}</div>
      </q-card-section>
      <q-card-actions align="center">
        <q-btn
          class="button"
          label="ยืนยัน"
          color="black"
          @click="sensorDialog = false"
          style="width: 120px"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { QTableProps } from 'quasar'
import type { HistoryNotification } from 'src/models'
import { name } from '@vue/eslint-config-prettier/skip-formatting'
import { useUserStore } from 'src/stores/userStore/userStore'
// import { useDialogStore } from 'src/stores/dialogStore/dialogStore'
import { useProfileStore } from 'src/stores/profileStore/profileStore'
// import { useRoleStore } from 'src/stores/roleStore/roleStore'
import { useHisNotiStore } from 'src/stores/HistoryNotification/historyNotificationStore'
import { usePatientStore } from 'src/stores/patientStore/patientStore'
import { useAuthStore } from 'src/stores/authStore/authStore'
const authStore = useAuthStore()
const userStore = useUserStore()
const patientDetailDialog = ref(false)
const patientDetail = ref<HistoryNotification | null>(null)
const HisNotiStore = useHisNotiStore()
const sensorDialog = ref(false)
const sensorDetail = ref<{
  Sensor_id: number | null
  Sensor_type: string | null
  Device_id: string | null
}>({
  Sensor_id: null,
  Sensor_type: null,
  Device_id: null,
})
// const roleStore = useRoleStore()
const templateDialog = ref(false)
// const userStore = useUserStore()
// const dialogStore = useDialogStore()
const profileStore = useProfileStore()
const HisNotis = ref<HistoryNotification[]>([])
const patientStore = usePatientStore()
const patientInfoDialog = ref(false)
const patientInfoDetail = ref<HistoryNotification | null>(null)

function showSensorDetail(row: HistoryNotification) {
  sensorDetail.value.Sensor_id = row.Sensor_id
  sensorDetail.value.Sensor_type = row.Sensor_type
  sensorDetail.value.Device_id = row.Device_id
  sensorDialog.value = true
}
const search = ref('')

const rows = computed(() => {
  if (!search.value) return HisNotis.value
  const keyword = String(search.value).toLowerCase()
  return HisNotis.value.filter((row) => {
    return (
      String(row.Id).includes(keyword) ||
      (row.Patient_Id && row.Patient_Id.toString().toLowerCase().includes(keyword)) ||
      (row.Patient_indate && row.Patient_indate.toString().toLowerCase().includes(keyword)) ||
      getName(String(row.Patient_Id)).toLowerCase().includes(keyword)
    )
  })
})

onMounted(async () => {
  HisNotis.value = await HisNotiStore.getHisNoti()
  await patientStore.fetchAllPatients()
  await userStore.getUsers()
  await profileStore.fetchAllprofiles()
  console.log('Fetched HisNotis:', HisNotis.value)
  console.log('Fetched patients:', patientStore.patients)
})

// columns Table
const columns: QTableProps['columns'] = [
  {
    name: 'Id',
    label: 'รหัสการแจ้งเตือน',
    field: 'Id',
    align: 'left',
    sortable: true,
  },
  {
    name: 'Patient_id',
    label: 'รหัสผู้ป่วย',
    field: 'Patient_Id',
    align: 'left',
    sortable: true,
  },
  {
    name: 'Patient_id',
    label: 'ชื่อผู้ป่วย',
    field: (row) => getName(String(row.Patient_Id)),
    align: 'left',
    sortable: true,
  },
  {
    name: 'Noti_time',
    label: 'วัน-เวลาแจ้งเตือน',
    field: 'Noti_time',
    align: 'left',
    sortable: true,
  },
  {
    name: 'sensor',
    label: 'เซ็นเซอร์',
    field: 'sensor',
    align: 'center',
    sortable: false,
  },
  {
    name: 'Additional_info',
    label: 'ดูข้อมูลเพิ่มเติม',
    field: 'Additional_info',
    align: 'center',
    sortable: false,
  },
]
const visibleColumns = computed(() => {
  // Only show "sensor" column for role 2 or 3
  if (authStore.currentUser?.role_id === 2 || authStore.currentUser?.role_id === 3) {
    return columns
  }
  // Filter out the "sensor" column for other roles
  return columns.filter((col) => col.name !== 'sensor')
})

function getName(code: string) {
  const name = patientStore.patients.find((r) => String(r.patient_id) === code)
  return name ? name.name : code
}
function showPatientInfo(row: HistoryNotification) {
  patientInfoDetail.value = row
  patientInfoDialog.value = true
}

function getUserName(userId: number) {
  const user = userStore.users.find((u) => u.id === userId)
  
  const profile = profileStore.profiles.find((u) => u.id === user?.profile_id)
  return profile ? profile.name + profile.surname : 'ไม่พบชื่อผู้ใช้'
}

function getStatusText(status: number | null) {
  if (status === 1) return 'ดำเนินการแล้ว'
  if (status === 0) return 'ยังไม่ดำเนินการแล้ว'
  return ''
}
function showPatientDetail(row: HistoryNotification) {
  patientDetail.value = row
  patientDetailDialog.value = true
}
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

/* .bg-page {
  background: #f7f9fa;
  font-family: 'Sarabun', sans-serif;
} */

.card_template {
  border: 1px solid black;
  border-radius: 2;
}

:deep(.sensor-table thead tr) {
  background-color: #222d32;
}

:deep(.sensor-table thead th) {
  color: white;
  font-size: 16px;
  border-right: 1px solid #000;
}

:deep(.sensor-table thead th:first-child),
:deep(.sensor-table tbody td:first-child) {
  border-left: 1px solid #000; /* ✅ เพิ่มเส้นซ้าย */
}

:deep(.sensor-table tbody td) {
  border-right: 1px solid #000;
  border-bottom: 1px solid #ccc;
}

:deep(.sensor-table .q-table__middle) {
  min-height: 700px;
}

:deep(.sensor-table .q-table__middle tbody tr) {
  height: 48px;
  border-bottom: 1px solid #ccc;
}
</style>
