<template>
  <q-page class="q-pa-md" style="overflow: hidden">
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
        <q-toolbar-title style="vertical-align: middle"> จัดการเซนเซอร์</q-toolbar-title>
      </div>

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
        <q-btn
          style="background-color: #222d32; color: white"
          label="เพิ่ม"
          icon="add"
          class="q-mr-sm"
        >
          <q-menu>
            <q-list style="min-width: 150px">
              <q-item clickable v-close-popup @click="router.push('/sensorsform-page')">
                <q-item-section>Sensor</q-item-section>
              </q-item>
              <q-item clickable v-close-popup @click="templateDialog = true">
                <q-item-section>Template</q-item-section>
              </q-item>
              <q-item clickable v-close-popup @click="router.push('/sensorstatus-page')">
                <q-item-section>Sensor Status</q-item-section>
              </q-item>
            </q-list>
          </q-menu>
        </q-btn>
      </div>
    </div>

    <!-- Table -->
    <div>
      <q-table
        :rows="rows"
        :columns="columns"
        row-key="id"
        virtual-scroll
        style="height: 770px"
        flat
        bordered
        :rows-per-page-options="[15]"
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
              label="Setting"
              color="grey"
              size="sm"
              icon="build"
              @click="router.push({ name: 'SensorSetting', query: { id: props.row.id } })"
            />
            <q-btn
              color="grey"
              size="sm"
              icon="edit"
              style="margin: 6px"
              @click="router.push({ name: 'SensorForm', query: { id: props.row.id } })"
            />
            <q-btn color="grey" size="sm" icon="delete" @click="confirmDelete(props.row.id)" />
          </q-td>
        </template>
      </q-table>

      <!-- Template Create -->
      <q-dialog v-model="templateDialog" persistent>
        <q-card style="width: 600px; height: 280px" class="card_template">
          <q-card-section>
            <div class="text-h4" style="text-align: center">Set Template</div>
          </q-card-section>

          <q-card-section>
            <div class="col q-col-gutter-md">
              <div class="col-12">
                <q-input
                  outlined
                  dense
                  v-model="template_name"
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
                      <span class="text-left" style="margin-left: 7px">{{
                        sensorStore.selectedSensorType?.name || 'Select Sensor Type'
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
import { usePatientStore } from 'src/stores/patientStore/patientStore'

const templateDialog = ref(false)
const showDialog = ref(false)
const router = useRouter()
const sensorStore = useSensorStore()
const dialogStore = useDialogStore()
const patientStore = usePatientStore()
const template_name = ref('')
const sensors = ref<Sensor[]>([])

// ค้นหา Sensor
const search = ref('')
const rows = computed(() => {
  if (!search.value) return sensors.value
  const keyword = search.value.toString().toLowerCase()
  return sensors.value.filter((row) => {
    const rowString = Object.values(row).join(' ').toLowerCase()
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

onMounted(async () => {
  await sensorStore.getSensors()
  await sensorStore.getSensorType()
  await patientStore.fetchAllPatients()
  sensors.value = sensorStore.sensors
})

// columns Table
const columns: QTableProps['columns'] = [
  {
    name: 'id',
    label: 'Sensor ID',
    field: 'id',
    align: 'center',
    sortable: true,
  },
  {
    name: 'name',
    label: 'Sensor Name',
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
    label: 'Sensor Type',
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
    label: 'Patient ID',
    field: (row) => {
      const patient = patientStore.patients.find((p) => p.sensors_id === row.id)
      return patient ? `${patient.name} (ID: ${patient.patient_id})` : '-'
    },
    align: 'center',
    sortable: true,
  },
  {
    name: 'manage',
    label: 'Manage',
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
</style>
