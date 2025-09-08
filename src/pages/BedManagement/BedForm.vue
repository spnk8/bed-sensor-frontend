<template>
  <q-page class="q-pa-md bg-page">
    <!-- Header -->
    <div class="row items-center q-mb-md">
      <q-icon name="bed" class="text-h5 q-mr-sm" />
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
              <label class="text-lg">แผนก</label>
            </div>
            <div class="col-9">
              <q-select
                v-model="form.departmentId"
                :options="departments"
                option-label="name"
                option-value="id"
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
              <label class="text-lg">ตึก</label>
            </div>
            <div class="col-9">
              <q-select
                v-model="form.buildingId"
                :options="filteredBuildings"
                option-label="name"
                option-value="id"
                filled
                dense
                :disable="editingId !== null"
                :rules="[(val) => !!val || 'กรุณาเลือกตึก']"
              />
            </div>
          </div>

          <!-- Floor -->
          <div class="row q-mb-md">
            <div class="col-3 flex items-center">
              <label class="text-lg">ชั้น</label>
            </div>
            <div class="col-9">
              <q-select
                v-model="form.floorId"
                :options="filteredFloors"
                option-label="name"
                option-value="id"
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
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useDepartmentStore } from 'src/stores/departmentStore/departmentStore'
// import { useBuildingStore } from 'src/stores/locationStore/buildingStore'
// import { useFloorStore } from 'src/stores/locationStore/floorStore'
import { useBedStore } from 'src/stores/bedStore/bedStore'

const router = useRouter()
const route = useRoute()

// Stores
const departmentStore = useDepartmentStore()
// const buildingStore = useBuildingStore()
// const floorStore = useFloorStore()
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
    department?: { id: number; department_name: string }
    building?: { id: number; build_name: string }
    floor?: { id: number; floor_name: string }
  }>
>([])

onMounted(async () => {
  await departmentStore.fetchDepartments()

  // Departments
  departments.value = departmentStore.departments.map((d) => ({
    id: d.id,
    name: d.name,
  }))

  // สร้าง departmentBuildings array เดียวจากทุก department
  departmentBuildings.value = departmentStore.departments.flatMap((d) =>
    d.departmentBuildings.map((db) => ({
      id: db.id, // ใช้ id ของ department_building
      department: { id: d.id, department_name: d.name },
      building: db.building,
      floor: db.floor,
    })),
  )

  // Buildings และ Floors สำหรับ dropdown
  buildings.value = departmentBuildings.value
    .map((db) => ({
      id: db.building?.id || 0,
      name: db.building?.build_name || '',
      departmentId: db.department?.id || 0,
    }))
    .filter((v, i, a) => a.findIndex((x) => x.id === v.id) === i) // remove duplicate

  floors.value = departmentBuildings.value
    .map((db) => ({
      id: db.floor?.id || 0,
      name: db.floor?.floor_name || '',
      buildingId: db.building?.id || 0,
    }))
    .filter((v, i, a) => a.findIndex((x) => x.id === v.id) === i)

  // Edit mode
  if (route.params.id) {
    const bedId = Number(route.params.id)
    const bed = await bedStore.fetchBedById(bedId)
    if (bed) {
      editingId.value = bedId
      form.value.departmentId = bed.departmentBuilding?.department?.id || null
      form.value.buildingId = bed.departmentBuilding?.building?.id || null
      form.value.floorId = bed.departmentBuilding?.floor?.id || null
    }
  }
})

// Cascade dropdown
const filteredBuildings = computed(() =>
  buildings.value.filter((b) => b.departmentId === form.value.departmentId),
)

const filteredFloors = computed(() =>
  floors.value.filter((f) => f.buildingId === form.value.buildingId),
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
        db.department?.id === form.value.departmentId &&
        db.building?.id === form.value.buildingId &&
        db.floor?.id === form.value.floorId,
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
  font-size: 1.8rem;
  font-weight: 600;
}
.black-border {
  border: 1px solid black;
}
</style>
