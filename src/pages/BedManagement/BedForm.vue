<template>
  <q-page class="q-pa-md bg-page">
    <!-- Header -->
    <div class="row items-center q-mb-md">
      <q-icon
        v-for="size in ['md']"
        :key="size"
        :size="size"
        name="info"
        class="text-h5 q-mr-sm"
        style="display: inline-block; vertical-align: middle"
      />
      <q-toolbar-title class="form-title">
        {{ editingId ? 'แก้ไขเตียง' : 'เพิ่มเตียง' }}
      </q-toolbar-title>
    </div>
    <q-separator class="q-mb-md" />

    <q-form @submit.prevent="submitForm" class="form-full">
      <div class="row q-col-gutter-md">
        <!-- Form -->
        <div class="col-7">
          <!-- Department -->
          <div class="row q-mb-md">
            <div class="col-3 flex items-center">
              <label style="font-size: large">แผนก</label>
            </div>
            <div class="col-9">
              <q-select
                v-model="form.departmentId"
                :options="departments"
                option-label="name"
                option-value="id"
                emit-value
                map-options
                filled
                dense
                :disable="editingId !== null"
                :rules="[(val) => !!val || 'กรุณาเลือกแผนก']"
              />
            </div>
          </div>

          <!-- Building -->
          <div class="row q-mb-md">
            <div class="col-3 flex items-center">
              <label style="font-size: large">ตึก</label>
            </div>
            <div class="col-9">
              <q-select
                v-model="form.buildingId"
                :options="filteredBuildings"
                option-label="name"
                option-value="id"
                filled
                dense
                emit-value
                map-options
                :disable="editingId !== null || !form.departmentId"
                :rules="[(val) => !!val || 'กรุณาเลือกตึก']"
              />
            </div>
          </div>

          <!-- Floor -->
          <div class="row q-mb-md">
            <div class="col-3 flex items-center">
              <label style="font-size: large">ชั้น</label>
            </div>
            <div class="col-9">
              <q-select
                v-model="form.floorId"
                :options="filteredFloors"
                option-label="name"
                option-value="id"
                emit-value
                map-options
                :disable="!form.buildingId"
                filled
                dense
                :rules="[(val) => !!val || 'กรุณาเลือกชั้น']"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Buttons -->
      <div class="row justify-end q-mt-md">
        <q-btn label="บันทึก" type="submit" class="q-mr-sm q-px-lg" color="primary" />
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
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useDepartmentStore } from 'src/stores/departmentStore/departmentStore'
import { useBedStore } from 'src/stores/bedStore/bedStore'

const router = useRouter()
const route = useRoute()

// Stores
const departmentStore = useDepartmentStore()
const bedStore = useBedStore()

const editingId = ref<number | null>(null)

interface BedForm {
  departmentId: number | null
  buildingId: number | null
  floorId: number | null
}

const form = ref<BedForm>({
  departmentId: null,
  buildingId: null,
  floorId: null,
})

// Load data
const departments = ref<{ id: number; name: string }[]>([])
const buildings = ref<{ id: number; name: string; departmentId: number }[]>([])
const floors = ref<{ id: number; name: string; buildingId: number }[]>([])

const departmentBuildings = ref<
  Array<{
    id: number
    department: { id: number; department_name: string }
    building: { id: number; build_name: string }
    floor: { id: number; floor_name: string }
  }>
>([])

onMounted(async () => {
  try {
    // 1) load from backend
    await departmentStore.fetchDepartments()
    console.log('fetchDepartments done, count=', departmentStore.departments.length)

    // 2) build departments array for select
    departments.value = departmentStore.departments.map((d) => ({
      id: d.id,
      name: d.department_name, //
    }))
    console.log('departments mapped:', departments.value)

    // 3) build departmentBuildings safely
    departmentBuildings.value = departmentStore.departments.flatMap((d) =>
      (d.departmentBuildings || [])
        .filter((db) => db.building && db.floor)
        .map((db) => ({
          id: db.id,
          department: { id: d.id, department_name: d.department_name },
          building: db.building,
          floor: db.floor,
        })),
    )
    console.log('departmentBuildings:', departmentBuildings.value)

    // 4) build unique buildings & floors
    buildings.value = departmentBuildings.value
      .map((db) => ({
        id: db.building.id,
        name: db.building.build_name,
        departmentId: db.department.id,
      }))
      .filter((v, i, a) => a.findIndex((x) => x.id === v.id) === i)

    floors.value = departmentBuildings.value
      .map((db) => ({
        id: db.floor.id,
        name: db.floor.floor_name,
        buildingId: db.building.id,
      }))
      .filter((v, i, a) => a.findIndex((x) => x.id === v.id) === i)

    // edit mode: load bed
    if (route.params.id) {
      const bedId = Number(route.params.id)
      const bed = await bedStore.fetchBedById(bedId)
      if (bed) {
        editingId.value = bedId
        form.value.departmentId = bed.departmentBuilding?.department?.id ?? null
        form.value.buildingId = bed.departmentBuilding?.building?.id ?? null
        form.value.floorId = bed.departmentBuilding?.floor?.id ?? null
      }
    }
  } catch (err) {
    console.error('onMounted error:', err)
  }
})

const filteredBuildings = computed(() => {
  if (!form.value.departmentId) return []
  return departmentBuildings.value
    .filter((db) => db.department.id === form.value.departmentId)
    .map((db) => ({ id: db.building.id, name: db.building.build_name }))
    .filter((v, i, a) => a.findIndex((x) => x.id === v.id) === i)
})

const filteredFloors = computed(() => {
  if (!form.value.buildingId) return []
  return departmentBuildings.value
    .filter((db) => db.building.id === form.value.buildingId)
    .map((db) => ({ id: db.floor.id, name: db.floor.floor_name }))
    .filter((v, i, a) => a.findIndex((x) => x.id === v.id) === i)
})

watch(
  () => form.value.departmentId,
  (val) =>
    console.log('selected departmentId=', val, 'filteredBuildings=', filteredBuildings.value),
)
watch(
  () => form.value.buildingId,
  (val) => console.log('selected buildingId=', val, 'filteredFloors=', filteredFloors.value),
)

// Form submit
const submitForm = async () => {
  try {
    if (!form.value.departmentId || !form.value.buildingId || !form.value.floorId) {
      alert('กรุณาเลือกข้อมูลให้ครบถ้วน')
      return
    }

    // หา department_building_id ที่ตรงกับ Department + Building + Floor
    const selectedDepartmentBuilding = departmentBuildings.value.find(
      (db) =>
        db.department.id === form.value.departmentId &&
        db.building.id === form.value.buildingId &&
        db.floor.id === form.value.floorId,
    )

    if (!selectedDepartmentBuilding) {
      alert('ไม่พบข้อมูล Department/Building/Floor ที่เลือก')
      return
    }

    const payload = {
      department_building_id: selectedDepartmentBuilding.id,
      // patient_id และ sensor_id จะเพิ่มทีหลัง
    }

    if (editingId.value) {
      await bedStore.updateBed(editingId.value, payload)
    } else {
      await bedStore.createBed(payload)
    }

    // ✅ ใช้ await หรือ void เพื่อไม่ให้ eslint ฟ้อง
    await router.push('/bed-management')
  } catch (error) {
    console.error('Error submitting bed form:', error)
    alert('เกิดข้อผิดพลาดในการบันทึกเตียง')
  }
}

const cancelForm = () => {
  router.go(-1)
}
</script>

<style scoped>
.form-title {
  font-size: 2rem;
  font-family: 'Sarabun', 'Prompt', Arial, sans-serif;
}
.black-border {
  border: 1px solid black;
}
</style>
