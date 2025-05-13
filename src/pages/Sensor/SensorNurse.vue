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
        <q-toolbar-title style="vertical-align: middle"> ตั้งค่าเซนเซอร์ </q-toolbar-title>
      </div>

      <div class="rowcol-2">
        <q-input
          outlined
          dense
          v-model="search"
          placeholder="Sensor ID"
          class="q-mx-md"
          style="max-width: 250px"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </div>

      <!-- Template -->
      <div class="rowcol-2">
        <q-btn color="primary" label="เพิ่มเทมเพลต" icon="add" class="q-mr-sm" />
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
            <q-btn label="Setting" color="grey" size="sm" icon="build" />
          </q-td>
        </template>
      </q-table>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { QTableProps } from 'quasar'
import type { Sensor } from 'src/models'

// ข้อมูล Mock Frontend
const sensors = ref<Sensor[]>([
  {
    patientID: '1',
    patientName: 'Tony Stark',
    id: '1',
    sensorType: 'bedsensor',
    sensorStatus: 'Active',
  },
  {
    patientID: '2',
    patientName: 'John Farmer',
    id: '2',
    sensorType: 'bedsensor',
    sensorStatus: 'Inactive',
  },
  {
    patientID: '2',
    patientName: 'John Farmer',
    id: '2',
    sensorType: 'bedsensor',
    sensorStatus: 'Inactive',
  },
  {
    patientID: '2',
    patientName: 'John Farmer',
    id: '2',
    sensorType: 'bedsensor',
    sensorStatus: 'Inactive',
  },
  {
    patientID: '2',
    patientName: 'John Farmer',
    id: '2',
    sensorType: 'bedsensor',
    sensorStatus: 'Inactive',
  },
  {
    patientID: '2',
    patientName: 'John Farmer',
    id: '2',
    sensorType: 'bedsensor',
    sensorStatus: 'Inactive',
  },
  {
    patientID: '2',
    patientName: 'John Farmer',
    id: '2',
    sensorType: 'bedsensor',
    sensorStatus: 'Inactive',
  },
  {
    patientID: '2',
    patientName: 'John Farmer',
    id: '2',
    sensorType: 'bedsensor',
    sensorStatus: 'Inactive',
  },
  {
    patientID: '2',
    patientName: 'John Farmer',
    id: '2',
    sensorType: 'bedsensor',
    sensorStatus: 'Inactive',
  },
  {
    patientID: '2',
    patientName: 'John Farmer',
    id: '2',
    sensorType: 'bedsensor',
    sensorStatus: 'Inactive',
  },
  {
    patientID: '2',
    patientName: 'John Farmer',
    id: '2',
    sensorType: 'bedsensor',
    sensorStatus: 'Inactive',
  },
  {
    patientID: '2',
    patientName: 'John Farmer',
    id: '2',
    sensorType: 'bedsensor',
    sensorStatus: 'Inactive',
  },
  {
    patientID: '2',
    patientName: 'John Farmer',
    id: '2',
    sensorType: 'bedsensor',
    sensorStatus: 'Inactive',
  },
  {
    patientID: '2',
    patientName: 'John Farmer',
    id: '2',
    sensorType: 'bedsensor',
    sensorStatus: 'Inactive',
  },
  {
    patientID: '4',
    patientName: 'John Farmer',
    id: '4',
    sensorType: 'bedsensor',
    sensorStatus: 'Inactive',
  },
  {
    patientID: '3',
    patientName: 'John Farmer',
    id: '3',
    sensorType: 'bedsensor',
    sensorStatus: 'Inactive',
  },
])

// ค้นหาด้วย Sensor ID
const search = ref('')
const rows = computed(() => {
  if (!search.value) return sensors.value
  return sensors.value.filter((row) => row.id.toLowerCase().includes(search.value.toLowerCase()))
})

// columns Table
const columns: QTableProps['columns'] = [
  {
    name: 'patientID',
    label: 'Patient ID',
    field: 'patientID',
    align: 'left',
    sortable: true,
  },
  {
    name: 'patientName',
    label: 'ชื่อ-นามสกุล',
    field: 'patientName',
    align: 'left',
    sortable: true,
  },
  {
    name: 'id',
    label: 'Sensor ID',
    field: 'id',
    align: 'left',
    sortable: true,
  },
  {
    name: 'sensorType',
    label: 'Sensor Type',
    field: 'sensorType',
    align: 'left',
    sortable: true,
  },
  {
    name: 'sensorStatus',
    label: 'Sensor Status',
    field: 'sensorStatus',
    align: 'center',
    sortable: true,
  },
  {
    name: 'manage',
    label: 'Manage',
    field: 'manage',
    align: 'center',
    sortable: false,
  },
]
</script>

<style scoped></style>
