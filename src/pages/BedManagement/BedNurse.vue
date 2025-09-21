<template>
  <q-page class="q-pa-md bg-page" style="overflow: hidden; font-family: 'Sarabun', sans-serif">
    <div class="row items-center justify-between q-mb-md no-wrap">
      <div>
        <q-icon
          name="hotel"
          class="text-h5 q-mr-sm"
          style="display: inline-block; vertical-align: middle"
        />
      </div>
      <q-toolbar-title class="form-title">จัดการเตียง - พยาบาล</q-toolbar-title>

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
        :columns="nurseColumns"
        row-key="bed_id"
        separator="cell"
        class="global-table"
        flat
        bordered
        :rows-per-page-options="[5, 10, 13]"
        :pagination="{ rowsPerPage: 13, page: 1 }"
        :pagination-label="getPaginationLabel"
        rows-per-page-label="จำนวนต่อหน้า:"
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

        <!-- Actions for Nurse -->
        <template v-slot:body-cell-actions="props">
          <q-td :props="props">
            <q-btn
              round
              dense
              color="primary"
              icon="visibility"
              @click="viewBedDetails(props.row)"
              class="q-mr-xs"
            >
              <q-tooltip>ดูรายละเอียด</q-tooltip>
            </q-btn>
            <q-btn
              v-if="!props.row.patient_id"
              round
              dense
              color="positive"
              icon="person_add"
              @click="assignPatient(props.row)"
              class="q-mr-xs"
            >
              <q-tooltip>จัดผู้ป่วยเข้าเตียง</q-tooltip>
            </q-btn>
            <q-btn
              v-if="props.row.patient_id"
              round
              dense
              color="warning"
              icon="transfer_within_a_station"
              @click="transferPatient(props.row)"
              class="q-mr-xs"
            >
              <q-tooltip>โอนย้ายผู้ป่วย</q-tooltip>
            </q-btn>
            <q-btn
              v-if="props.row.patient_id"
              round
              dense
              color="negative"
              icon="person_remove"
              @click="removePatient(props.row)"
            >
              <q-tooltip>ทำให้เตียงว่าง</q-tooltip>
            </q-btn>
          </q-td>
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
            <div class="col-md-6">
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
                  </div>
                </q-card-section>
              </q-card>
            </div>
            <div class="col-md-6">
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
          </div>
        </q-card-section>
      </q-card>
    </q-dialog>

    <!-- Assign Patient Dialog -->
    <q-dialog v-model="showAssignDialog" persistent>
      <q-card style="width: 500px">
        <q-card-section class="row items-center">
          <div class="text-h6">จัดผู้ป่วยเข้าเตียง {{ selectedBed?.bed_id }}</div>
          <q-space />
          <q-btn icon="close" flat round dense @click="closeAssignDialog" />
        </q-card-section>
        <q-card-section>
          <div class="q-gutter-md">
            <q-input
              outlined
              v-model="patientId"
              label="รหัสผู้ป่วย"
              placeholder="กรอกรหัสผู้ป่วย"
              dense
            />
            <q-input
              outlined
              v-model="patientName"
              label="ชื่อผู้ป่วย (ถ้าทราบ)"
              placeholder="ชื่อผู้ป่วย"
              dense
            />
          </div>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="ยกเลิก" @click="closeAssignDialog" />
          <q-btn
            color="primary"
            label="ยืนยัน"
            @click="confirmAssignPatient"
            :disable="!patientId"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Transfer Patient Dialog -->
    <q-dialog v-model="showTransferDialog" persistent>
      <q-card style="width: 500px">
        <q-card-section class="row items-center">
          <div class="text-h6">โอนย้ายผู้ป่วยจากเตียง {{ selectedBed?.bed_id }}</div>
          <q-space />
          <q-btn icon="close" flat round dense @click="closeTransferDialog" />
        </q-card-section>
        <q-card-section>
          <div class="q-gutter-md">
            <div><strong>ผู้ป่วยปัจจุบัน:</strong> ID {{ selectedBed?.patient_id }}</div>
            <q-select
              outlined
              v-model="targetBedId"
              :options="availableBedsOptions"
              option-value="value"
              option-label="label"
              label="เลือกเตียงปลายทาง"
              dense
            />
          </div>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="ยกเลิก" @click="closeTransferDialog" />
          <q-btn
            color="warning"
            label="โอนย้าย"
            @click="confirmTransferPatient"
            :disable="!targetBedId"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useBedStore } from 'src/stores/bedStore/bedStore'
import { Notify } from 'quasar'
import type { Bed } from 'src/models'

const bedStore = useBedStore()

// Reactive data
const search = ref('')
const showDetailsDialog = ref(false)
const showAssignDialog = ref(false)
const showTransferDialog = ref(false)
const selectedBed = ref<Bed | null>(null)
const patientId = ref('')
const patientName = ref('')
const targetBedId = ref<number | null>(null)

// Computed statistics
const totalBeds = computed(() => bedStore.beds.length)
const occupiedBeds = computed(() => bedStore.beds.filter(bed => bed.patient_id).length)
const availableBeds = computed(() => bedStore.beds.filter(bed => !bed.patient_id).length)
const bedsWithSensors = computed(() => bedStore.beds.filter(bed => bed.sensor_id).length)

// Available beds for transfer
const availableBedsOptions = computed(() => {
  return bedStore.beds
    .filter(bed => !bed.patient_id && bed.bed_id !== selectedBed.value?.bed_id)
    .map(bed => ({
      value: bed.bed_id,
      label: `เตียงที่ ${bed.bed_id} - ${getBedLocation(bed)}`
    }))
})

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

// Table columns for nurses
const nurseColumns = [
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

const viewBedDetails = (bed: Bed) => {
  selectedBed.value = bed
  showDetailsDialog.value = true
}

const assignPatient = (bed: Bed) => {
  selectedBed.value = bed
  showAssignDialog.value = true
}

const transferPatient = (bed: Bed) => {
  selectedBed.value = bed
  showTransferDialog.value = true
}

const removePatient = async (bed: Bed) => {
  try {
    // Update bed to remove patient
    await bedStore.updateBed(bed.bed_id, {
      patient_id: null
    })

    Notify.create({
      type: 'positive',
      message: `ทำให้เตียง ${bed.bed_id} ว่างเรียบร้อยแล้ว`
    })

    await bedStore.fetchBeds()
  } catch {
    Notify.create({
      type: 'negative',
      message: 'เกิดข้อผิดพลาดในการทำให้เตียงว่าง'
    })
  }
}

const confirmAssignPatient = async () => {
  if (!selectedBed.value || !patientId.value) return

  try {
    // Update bed with patient
    await bedStore.updateBed(selectedBed.value.bed_id, {
      patient_id: parseInt(patientId.value)
    })

    Notify.create({
      type: 'positive',
      message: `จัดผู้ป่วย ${patientId.value} เข้าเตียง ${selectedBed.value.bed_id} เรียบร้อยแล้ว`
    })

    await bedStore.fetchBeds()
    closeAssignDialog()
  } catch {
    Notify.create({
      type: 'negative',
      message: 'เกิดข้อผิดพลาดในการจัดผู้ป่วยเข้าเตียง'
    })
  }
}

const confirmTransferPatient = async () => {
  if (!selectedBed.value || !targetBedId.value || !selectedBed.value.patient_id) return

  try {
    const currentPatientId = selectedBed.value.patient_id

    // Remove patient from current bed
    await bedStore.updateBed(selectedBed.value.bed_id, {
      patient_id: null
    })

    // Add patient to target bed
    await bedStore.updateBed(targetBedId.value, {
      patient_id: currentPatientId
    })

    Notify.create({
      type: 'positive',
      message: `โอนย้ายผู้ป่วยจากเตียง ${selectedBed.value.bed_id} ไปเตียง ${targetBedId.value} เรียบร้อยแล้ว`
    })

    await bedStore.fetchBeds()
    closeTransferDialog()
  } catch {
    Notify.create({
      type: 'negative',
      message: 'เกิดข้อผิดพลาดในการโอนย้ายผู้ป่วย'
    })
  }
}

const closeAssignDialog = () => {
  showAssignDialog.value = false
  selectedBed.value = null
  patientId.value = ''
  patientName.value = ''
}

const closeTransferDialog = () => {
  showTransferDialog.value = false
  selectedBed.value = null
  targetBedId.value = null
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

/* Table styles */
:deep(.bed-table) {
  background-color: white;
  border-radius: 8px;
  overflow: hidden;
}

:deep(.bed-table .q-table__top) {
  padding: 12px 16px;
  background-color: #f5f5f5;
}

:deep(.bed-table .q-table__middle) {
  max-height: 400px;
  overflow-y: auto;
}

:deep(.bed-table .q-table__middle tbody tr) {
  height: 50px !important;
  max-height: 50px !important;
  min-height: 50px !important;
}

:deep(.bed-table .q-table__middle tbody tr:nth-child(even)) {
  background-color: #f9f9f9;
}

:deep(.bed-table .q-table__middle tbody tr:hover) {
  background-color: #e3f2fd !important;
}

/* ✅ Remove table container border - BedNurse */
:deep(.q-table__container) {
  border: none !important;
}

:deep(.q-table--bordered) {
  border: none !important;
}

:deep(.global-table.q-table--bordered) {
  border: none !important;
}

/* ✅ Remove pagination border - BedNurse */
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
