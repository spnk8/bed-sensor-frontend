<template>
  <q-page class="q-pa-md bg-page" style="overflow: hidden; font-family: 'Sarabun', sans-serif">
    <div class="row items-center justify-between q-mb-md no-wrap">
      <div>
        <q-icon
          name="admin_panel_settings"
          class="text-h5 q-mr-sm"
          style="display: inline-block; vertical-align: middle"
        />
      </div>
      <q-toolbar-title class="form-title">จัดการเตียง - ผู้ดูแลระบบ</q-toolbar-title>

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

      <!-- Admin Actions -->
      <div class="row">
        <q-btn
          class="q-px-md bg-primary text-white q-mr-sm"
          @click="$router.push('/bed-form')"
        >
          <q-icon name="add" class="q-mr-sm" />
          เพิ่มเตียง
        </q-btn>

        <q-btn class="q-px-md bg-white text-black" flat style="border: 1px solid #ccc">
          <q-menu>
            <q-list style="min-width: 150px">
              <q-item clickable v-close-popup @click="exportBedData">
                <q-item-section>ส่งออกข้อมูล</q-item-section>
              </q-item>
              <q-item clickable v-close-popup @click="importBedData">
                <q-item-section>นำเข้าข้อมูล</q-item-section>
              </q-item>
              <q-item clickable v-close-popup @click="generateReport">
                <q-item-section>รายงานการใช้งาน</q-item-section>
              </q-item>
            </q-list>
          </q-menu>
          <span class="q-mr-sm">เครื่องมือ</span>
          <q-btn
            round
            icon="build"
            color="black"
            text-color="white"
            class="q-ml-sm"
            style="width: 2px; height: 2px; font-size: 10px"
          >
          </q-btn>
        </q-btn>
      </div>
    </div>

    <!-- Statistics Cards -->
    <div class="row q-gutter-md q-mb-md">
      <div class="col-md-3 col-sm-6 col-xs-12">
        <q-card class="stats-card bg-blue-1">
          <q-card-section>
            <div class="row items-center">
              <div class="col">
                <div class="text-h6 text-blue-8">{{ occupiedBeds }}</div>
                <div class="text-subtitle2 text-blue-6">เตียงที่มีผู้ป่วย</div>
              </div>
              <div class="col-auto">
                <q-icon name="hotel" class="text-h3 text-blue-4" />
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-md-3 col-sm-6 col-xs-12">
        <q-card class="stats-card bg-green-1">
          <q-card-section>
            <div class="row items-center">
              <div class="col">
                <div class="text-h6 text-green-8">{{ availableBeds }}</div>
                <div class="text-subtitle2 text-green-6">เตียงว่าง</div>
              </div>
              <div class="col-auto">
                <q-icon name="bed" class="text-h3 text-green-4" />
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-md-3 col-sm-6 col-xs-12">
        <q-card class="stats-card bg-orange-1">
          <q-card-section>
            <div class="row items-center">
              <div class="col">
                <div class="text-h6 text-orange-8">{{ bedsWithSensors }}</div>
                <div class="text-subtitle2 text-orange-6">เตียงมีเซนเซอร์</div>
              </div>
              <div class="col-auto">
                <q-icon name="sensors" class="text-h3 text-orange-4" />
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-md-3 col-sm-6 col-xs-12">
        <q-card class="stats-card bg-purple-1">
          <q-card-section>
            <div class="row items-center">
              <div class="col">
                <div class="text-h6 text-purple-8">{{ totalBeds }}</div>
                <div class="text-subtitle2 text-purple-6">เตียงทั้งหมด</div>
              </div>
              <div class="col-auto">
                <q-icon name="inventory" class="text-h3 text-purple-4" />
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Table -->
    <div>
      <q-table
        :rows="filteredBeds"
        :columns="adminColumns"
        row-key="bed_id"
        separator="cell"
        class="global-table"
        flat
        bordered
        :rows-per-page-options="[5, 10, 13]"
        :pagination="{ rowsPerPage: 13, page: 1 }"
        :pagination-label="getPaginationLabel"
        rows-per-page-label="จำนวนต่อหน้า:"
        selection="multiple"
        v-model:selected="selected"
      >
        <!-- Patient Status -->
        <template v-slot:body-cell-patient="props">
          <q-td :props="props">
            <div v-if="props.row.patient_id">
              <q-badge color="positive" label="มีผู้ป่วย" />
              <div class="text-caption">ID: {{ props.row.patient_id }}</div>
            </div>
            <q-badge v-else color="grey" label="ว่าง" />
          </q-td>
        </template>

        <!-- Sensor Status -->
        <template v-slot:body-cell-sensor="props">
          <q-td :props="props">
            <div v-if="props.row.sensor_id">
              <q-badge color="info" label="มีเซนเซอร์" />
              <div class="text-caption">ID: {{ props.row.sensor_id }}</div>
            </div>
            <q-badge v-else color="grey" label="ไม่มี" />
          </q-td>
        </template>

        <!-- Actions for Admin -->
        <template v-slot:body-cell-actions="props">
          <q-td :props="props">
            <q-btn
              round
              dense
              color="primary"
              icon="create"
              @click="editBed(props.row)"
              class="q-mr-xs"
            >
              <q-tooltip>แก้ไขเตียง</q-tooltip>
            </q-btn>
            <q-btn
              round
              dense
              color="info"
              icon="visibility"
              @click="viewBedDetails(props.row)"
              class="q-mr-xs"
            >
              <q-tooltip>ดูรายละเอียด</q-tooltip>
            </q-btn>
            <q-btn
              round
              dense
              color="warning"
              icon="settings"
              @click="configureBed(props.row)"
              class="q-mr-xs"
            >
              <q-tooltip>ตั้งค่าเตียง</q-tooltip>
            </q-btn>
            <q-btn
              round
              dense
              color="negative"
              icon="delete"
              @click="deleteBed(props.row)"
            >
              <q-tooltip>ลบเตียง</q-tooltip>
            </q-btn>
          </q-td>
        </template>

        <!-- Bulk Actions -->
        <template v-slot:top-right>
          <div v-if="selected.length > 0" class="row q-gutter-sm">
            <q-btn
              color="negative"
              icon="delete"
              label="ลบที่เลือก"
              @click="deleteBulk"
            />
            <q-btn
              color="primary"
              icon="create"
              label="แก้ไขกลุ่ม"
              @click="editBulk"
            />
          </div>
        </template>
      </q-table>
    </div>

    <!-- Bed Details Dialog -->
    <q-dialog v-model="showDetailsDialog" maximized>
      <q-card>
        <q-card-section class="row items-center">
          <div class="text-h6">รายละเอียดเตียง {{ selectedBed?.bed_id }}</div>
          <q-space />
          <q-btn icon="close" flat round dense @click="showDetailsDialog = false" />
        </q-card-section>
        <q-card-section v-if="selectedBed">
          <div class="row q-gutter-md">
            <div class="col-md-4">
              <q-card>
                <q-card-section>
                  <div class="text-h6 q-mb-md">ข้อมูลเตียง</div>
                  <div class="q-gutter-md">
                    <div><strong>หมายเลขเตียง:</strong> {{ selectedBed.bed_id }}</div>
                    <div><strong>แผนก:</strong> {{ getBedLocation(selectedBed) }}</div>
                    <div><strong>สถานะ:</strong>
                      <q-badge
                        :color="selectedBed.patient_id ? 'positive' : 'grey'"
                        :label="selectedBed.patient_id ? 'มีผู้ป่วย' : 'ว่าง'"
                      />
                    </div>
                    <div><strong>วันที่สร้าง:</strong> {{ formatDate(selectedBed.created_at) }}</div>
                    <div><strong>อัพเดทล่าสุด:</strong> {{ formatDate(selectedBed.updated_at) }}</div>
                  </div>
                </q-card-section>
              </q-card>
            </div>
            <div class="col-md-4">
              <q-card>
                <q-card-section>
                  <div class="text-h6 q-mb-md">ข้อมูลเซนเซอร์</div>
                  <div v-if="selectedBed.sensor_id">
                    <div><strong>รหัสเซนเซอร์:</strong> {{ selectedBed.sensor_id }}</div>
                    <div><strong>สถานะ:</strong> <q-badge color="positive" label="เชื่อมต่อแล้ว" /></div>
                  </div>
                  <div v-else class="text-grey">ไม่มีเซนเซอร์</div>
                </q-card-section>
              </q-card>
            </div>
            <div class="col-md-4">
              <q-card>
                <q-card-section>
                  <div class="text-h6 q-mb-md">ข้อมูลผู้ป่วย</div>
                  <div v-if="selectedBed.patient_id">
                    <div><strong>รหัสผู้ป่วย:</strong> {{ selectedBed.patient_id }}</div>
                    <div><strong>สถานะ:</strong> <q-badge color="positive" label="มีผู้ป่วย" /></div>
                  </div>
                  <div v-else class="text-grey">ไม่มีผู้ป่วย</div>
                </q-card-section>
              </q-card>
            </div>
          </div>
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useBedStore } from 'src/stores/bedStore/bedStore'
import { useDialogStore } from 'src/stores/dialogStore/dialogStore'
import { Notify } from 'quasar'
import { date } from 'quasar'
import type { Bed } from 'src/models'

const bedStore = useBedStore()
const dialogStore = useDialogStore()

// Reactive data
const search = ref('')
const showDetailsDialog = ref(false)
const selectedBed = ref<Bed | null>(null)
const selected = ref<Bed[]>([])

// Computed statistics
const totalBeds = computed(() => bedStore.beds.length)
const occupiedBeds = computed(() => bedStore.beds.filter(bed => bed.patient_id).length)
const availableBeds = computed(() => bedStore.beds.filter(bed => !bed.patient_id).length)
const bedsWithSensors = computed(() => bedStore.beds.filter(bed => bed.sensor_id).length)

// Filtered beds for search
const filteredBeds = computed(() => {
  if (!search.value) return bedStore.beds
  const keyword = search.value.toLowerCase()
  return bedStore.beds.filter((bed) => {
    const searchableFields = [
      bed.bed_id?.toString(),
      bed.patient_id?.toString(),
      bed.sensor_id?.toString(),
      getBedLocation(bed)
    ].filter(Boolean)

    const rowString = searchableFields.join(' ').toLowerCase()
    return rowString.includes(keyword)
  })
})

// Table columns for admin
const adminColumns = [
  {
    name: 'bed_id',
    required: true,
    label: 'หมายเลขเตียง',
    align: 'center' as const,
    field: 'bed_id',
    sortable: true
  },
  {
    name: 'location',
    label: 'แผนก/อาคาร',
    align: 'left' as const,
    field: (row: Bed) => getBedLocation(row),
    sortable: true
  },
  {
    name: 'patient',
    label: 'ผู้ป่วย',
    align: 'center' as const,
    field: 'patient_id'
  },
  {
    name: 'sensor',
    label: 'เซนเซอร์',
    align: 'center' as const,
    field: 'sensor_id'
  },
  {
    name: 'created_at',
    label: 'วันที่สร้าง',
    align: 'center' as const,
    field: (row: Bed) => formatDate(row.created_at),
    sortable: true
  },
  {
    name: 'actions',
    label: 'จัดการ',
    align: 'center' as const,
    field: 'actions'
  }
]

// Helper methods
const getBedLocation = (bed: Bed) => {
  if (!bed.departmentBuilding) return 'ไม่ทราบ'
  const department = bed.departmentBuilding.department?.name || 'ไม่มีแผนก'
  const building = bed.departmentBuilding.building?.build_name || 'ไม่มีอาคาร'
  return `${department} - ${building}`
}

const formatDate = (dateString?: string) => {
  if (!dateString) return '-'
  return date.formatDate(new Date(dateString), 'DD/MM/YYYY')
}

// Admin actions
const editBed = (bed: Bed) => {
  // TODO: ไปหน้าแก้ไขเตียง
  Notify.create({
    type: 'info',
    message: `แก้ไขเตียง ${bed.bed_id}`
  })
}

const viewBedDetails = (bed: Bed) => {
  selectedBed.value = bed
  showDetailsDialog.value = true
}

const configureBed = (bed: Bed) => {
  Notify.create({
    type: 'info',
    message: `ตั้งค่าเตียง ${bed.bed_id}`
  })
  // TODO: เปิด dialog ตั้งค่าเตียง
}

const deleteBed = async (bed: Bed) => {
  const isConfirmed = await dialogStore.openDialog(
    `คุณต้องการลบเตียง ${bed.bed_id} ใช่หรือไม่?`,
    'confirm-cancel'
  )

  if (isConfirmed) {
    try {
      await bedStore.deleteBed(bed.bed_id)
      Notify.create({
        type: 'positive',
        message: `ลบเตียง ${bed.bed_id} เรียบร้อยแล้ว`
      })
      await bedStore.fetchBeds()
    } catch {
      Notify.create({
        type: 'negative',
        message: 'เกิดข้อผิดพลาดในการลบเตียง'
      })
    }
  }
}

const deleteBulk = async () => {
  const isConfirmed = await dialogStore.openDialog(
    `คุณต้องการลบเตียงที่เลือก ${selected.value.length} รายการใช่หรือไม่?`,
    'confirm-cancel'
  )

  if (isConfirmed) {
    try {
      for (const bed of selected.value) {
        await bedStore.deleteBed(bed.bed_id)
      }
      Notify.create({
        type: 'positive',
        message: `ลบเตียง ${selected.value.length} รายการเรียบร้อยแล้ว`
      })
      selected.value = []
      await bedStore.fetchBeds()
    } catch {
      Notify.create({
        type: 'negative',
        message: 'เกิดข้อผิดพลาดในการลบเตียง'
      })
    }
  }
}

const editBulk = () => {
  Notify.create({
    type: 'info',
    message: `แก้ไขเตียงที่เลือก ${selected.value.length} รายการ`
  })
  // TODO: เปิด dialog แก้ไขกลุ่ม
}

// Tool actions
const exportBedData = () => {
  Notify.create({
    type: 'info',
    message: 'ส่งออกข้อมูลเตียง'
  })
  // TODO: implement export
}

const importBedData = () => {
  Notify.create({
    type: 'info',
    message: 'นำเข้าข้อมูลเตียง'
  })
  // TODO: implement import
}

const generateReport = () => {
  Notify.create({
    type: 'info',
    message: 'สร้างรายงานการใช้งานเตียง'
  })
  // TODO: implement report generation
}

const getPaginationLabel = (firstRowIndex: number, endRowIndex: number, totalRowsNumber: number) => {
  return `${firstRowIndex}-${endRowIndex} จากทั้งหมด ${totalRowsNumber}`
}

// Lifecycle
onMounted(async () => {
  await bedStore.fetchBeds()
})
</script>

<style scoped>
.form-title {
  font-size: 2rem;
  font-family: 'Sarabun', 'Prompt', Arial, sans-serif;
}

/* Statistics Cards */
.stats-card {
  border-radius: 8px;
  transition: transform 0.2s;
}

.stats-card:hover {
  transform: translateY(-2px);
}

/* ✅ Remove table container border - BedAdmin */
:deep(.q-table__container) {
  border: none !important;
}

:deep(.q-table--bordered) {
  border: none !important;
}

:deep(.global-table.q-table--bordered) {
  border: none !important;
}

/* ✅ Remove pagination border - BedAdmin */
:deep(.q-table__bottom) {
  border: none !important;
}

/* ✅ Hide the separator line completely */
:deep(.q-table__separator) {
  display: none !important;
}

/* ✅ Make headers larger and bolder */
:deep(.global-table thead th) {
  font-size: 20px !important;
  font-weight: 900 !important;
}

:deep(.global-table tbody td) {
  font-size: 16px !important;
  font-weight: 400 !important;
}
</style>
