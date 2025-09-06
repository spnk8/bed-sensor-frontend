<template>
  <q-page class="q-pa-md bg-page" style="overflow: hidden; font-family: 'Sarabun', sans-serif">
    <!-- Header -->
    <div class="row items-center q-mb-md">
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
      <q-toolbar-title class="form-title">เพิ่มแผนก</q-toolbar-title>
    </div>
    <q-separator />
    <br /><br />

    <q-form @submit.prevent="submitForm" class="form-full">
      <div class="row q-col-gutter-md">
        <div class="col-7">
          <!-- ชื่อแผนก -->
          <div class="row q-mb-md">
            <div
              class="col-2 text-left q-pr-md"
              style="display: flex; justify-content: left; align-items: center"
            >
              <label style="font-size: large">ชื่อแผนก</label>
            </div>
            <div class="col-9">
              <q-input
                v-model="form.department_name"
                label="ชื่อแผนก"
                filled
                dense
                lazy-rules
                :rules="[(val) => !!val || 'กรุณากรอกชื่อแผนก']"
              />
            </div>
          </div>

          <!-- เลือกตึก (multi select) -->
          <div class="row q-mb-md">
            <div
              class="col-2 text-left q-pr-md"
              style="display: flex; justify-content: left; align-items: center"
            >
              <label style="font-size: large">เลือกตึก</label>
            </div>
            <div class="col-9">
              <q-select
                v-model="form.building_ids"
                :options="buildingStore.buildings"
                option-label="build_name"
                option-value="id"
                multiple
                filled
                dense
                emit-value
                map-options
                :rules="[(val) => (val && val.length > 0) || 'กรุณาเลือกตึก']"
              />
            </div>
          </div>

          <!-- เลือกชั้น (multi select) -->
          <div class="row q-mb-md">
            <div
              class="col-2 text-left q-pr-md"
              style="display: flex; justify-content: left; align-items: center"
            >
              <label style="font-size: large">เลือกชั้น</label>
            </div>
            <div class="col-9">
              <q-select
                v-model="form.floor_ids"
                :options="floorStore.floors"
                option-label="floor_name"
                option-value="id"
                multiple
                filled
                dense
                emit-value
                map-options
                :rules="[(val) => (val && val.length > 0) || 'กรุณาเลือกชั้น']"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- ปุ่มบันทึก/ยกเลิก -->
      <div class="row justify-end q-mt-md">
        <q-btn
          label="บันทึก"
          type="submit"
          class="q-mr-sm q-px-lg"
          style="background-color: #222d32; color: white"
        />
        <q-btn
          label="ยกเลิก"
          @click="cancelForm"
          color="white"
          class="black-border q-px-lg"
          text-color="black"
        />
      </div>
    </q-form>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useBuildingStore } from 'src/stores/locationStore/buildingStore'
import { useFloorStore } from 'src/stores/locationStore/floorStore'
import { useDepartmentStore } from 'src/stores/departmentStore/departmentStore'
import type { DepartmentFormPayload } from '@/models'

const router = useRouter()
const route = useRoute()
const buildingStore = useBuildingStore()
const floorStore = useFloorStore()
const departmentStore = useDepartmentStore()
const editingId = ref<number | null>(null)

// 🔹 Type ของฟอร์ม
interface DepartmentForm {
  department_name: string
  building_ids: number[]
  floor_ids: number[]
}

// 🔹 Reactive form
const form = ref<DepartmentForm>({
  department_name: '',
  building_ids: [],
  floor_ids: [],
})

// 🔹 Type ของ Department ที่ได้จาก API
interface DepartmentBuildingDTO {
  id: number
  building: { id: number; build_name: string }
  floor: { id: number; floor_name: string }
}

interface DepartmentDTO {
  id: number
  name: string
  departmentBuildings: DepartmentBuildingDTO[]
}

const cancelForm = () => router.go(-1)

const submitForm = async () => {
  if (!form.value.department_name) {
    alert('กรุณากรอกชื่อแผนก')
    return
  }
  if (!form.value.building_ids.length) {
    alert('กรุณาเลือกตึก')
    return
  }
  if (!form.value.floor_ids.length) {
    alert('กรุณาเลือกชั้น')
    return
  }

  // map building_ids + floor_ids → mappings
  const mappings = form.value.building_ids.flatMap((bId) =>
    form.value.floor_ids.map((fId) => ({ building_id: bId, floor_id: fId })),
  )

  const payload: DepartmentFormPayload = {
    department_name: form.value.department_name,
    mappings,
  }

  try {
    if (editingId.value) {
      await departmentStore.updateDepartment(editingId.value, payload)
    } else {
      await departmentStore.createDepartment(payload)
    }
    await router.push('/department-management')
  } catch (err) {
    console.error(err)
    alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล')
  }
}

onMounted(async () => {
  await buildingStore.fetchBuildings()
  await floorStore.fetchFloors()

  // ถ้าแก้ไขข้อมูล
  if (route.params.id) {
    const id = Number(route.params.id)
    const dept: DepartmentDTO | null = await departmentStore.fetchDepartmentById(id)
    if (dept) {
      editingId.value = dept.id
      form.value.department_name = dept.name
      form.value.building_ids = dept.departmentBuildings.map((b) => b.building.id)
      form.value.floor_ids = dept.departmentBuildings.map((f) => f.floor.id)
    }
  }
})
</script>

<style scoped>
.form-title {
  font-size: 2rem;
  font-family: 'Sarabun', 'Prompt', Arial, sans-serif;
}
.black-border {
  border: 1px solid black;
}
.btn-save {
  background-color: #222d32;
  color: white;
  font-size: 1.1rem;
}
.btn-cancel {
  background: white;
  border: 1.5px solid #222d32;
  color: #222d32;
  font-size: 1.1rem;
}
.page-no-scroll {
  overflow: hidden;
}
/* .bg-page {
  background: white;
  font-family: 'Sarabun', sans-serif;
} */
</style>
