<template>
  <q-page class="q-pa-md bg-page" style="overflow: hidden; font-family: 'Sarabun', sans-serif">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-md">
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
      <q-toolbar-title class="form-title">จัดการอาคาร</q-toolbar-title>
      <div class="row items-center">
        <q-input
          outlined
          dense
          v-model="search"
          placeholder="ค้นหา"
          class="q-mr-sm"
          style="width: 220px"
          bg-color="white"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>

        <q-btn
          class="q-px-md bg-white text-black"
          flat
          style="border: 1px solid #ccc"
          @click="$router.push('/building-form')"
        >
          <div class="row items-center no-wrap">
            <span class="q-mr-sm">เพิ่ม</span>
            <q-btn
              round
              icon="add"
              color="black"
              text-color="white"
              class="q-ml-sm"
              style="width: 2px; height: 2px; font-size: 10px"
            />
          </div>
        </q-btn>
      </div>
    </div>

    <q-separator />
    <br />

    <!-- Main: Building List + Table -->
    <div class="row q-col-gutter-md q-mb-md" style="height: calc(100vh - 170px)">
      <!-- Left: Building List -->
      <div class="col-12 col-md-3" style="height: 100%">
        <div
          class="table-section-header"
          style="
            border-radius: 8px 8px 0 0;
            border: 1px solid #bbb;
            font-size: 1.3rem;
            text-align: center;
          "
        >
          Building
        </div>
        <div
          style="
            background: #fff;
            border-radius: 0 0 8px 8px;
            border: 1px solid #bbb;
            border-top: none;
            height: calc(100% - 48px);
            padding: 18px 0;
            overflow-y: auto;
          "
        >
          <div
            v-for="building in filteredBuildings"
            :key="building.id"
            class="row items-center q-mx-md q-mb-md q-pa-sm transition"
            :class="['building-btn', { selected: currentBuildingId === building.id }]"
            @click="selectBuilding(building.id)"
            style="user-select: none"
          >
            <span class="q-pl-md" style="flex: 1; font-size: 1.1rem">{{
              building.build_name
            }}</span>
            <q-btn flat round dense icon="more_vert" @click.stop>
              <q-menu>
                <q-list>
                  <q-item
                    clickable
                    v-close-popup
                    @click="router.push('/floor-form?build_id=' + building.id)"
                  >
                    <q-item-section>เพิ่มชั้น</q-item-section>
                  </q-item>

                  <q-item
                    clickable
                    v-close-popup
                    @click="router.push(`/building-form/${building.id}`)"
                  >
                    <q-item-section>แก้ไขตึก</q-item-section>
                  </q-item>

                  <q-item clickable v-close-popup @click="handleDeleteBuilding(building.id)">
                    <q-item-section class="text-red">ลบตึก</q-item-section>
                  </q-item>
                </q-list>
              </q-menu>
            </q-btn>
          </div>
        </div>
      </div>

      <!-- Right: Table Floor -->
      <div class="col-12 col-md-9" style="height: 100%">
        <div class="table-wrapper" style="height: 100%">
          <div
            class="table-section-header row q-py-xs"
            style="border-radius: 8px 8px 0 0; border: 1px solid #bbb; border-bottom: none"
          >
            <div class="col text-center">ID</div>
            <div class="col text-center">Name</div>
            <div class="col text-center">Name EN</div>
            <div class="col text-center">Remark</div>
            <div class="col text-center">Action</div>
          </div>
          <div
            class="table-body"
            style="
              background: #fff;
              border-radius: 0 0 8px 8px;
              border: 1px solid #bbb;
              border-top: none;
              height: calc(100% - 48px);
              overflow-y: auto;
            "
          >
            <div
              v-for="floor in selectedFloors"
              :key="floor.id"
              class="row items-center q-py-sm table-row"
              style="border-bottom: 1px solid #eee"
            >
              <div class="col text-center">{{ floor.id }}</div>
              <div class="col text-center">{{ floor.floor_name }}</div>
              <div class="col text-center">{{ floor.floor_name_en }}</div>
              <div class="col text-center">{{ floor.remark }}</div>
              <div class="col text-center">
                <q-btn
                  flat
                  dense
                  color="primary"
                  icon="create"
                  size="sm"
                  @click="editFloor(floor.id)"
                >
                  <q-tooltip>แก้ไขชั้น</q-tooltip>
                </q-btn>
                <q-btn
                  flat
                  dense
                  color="negative"
                  icon="delete"
                  size="sm"
                  @click="handleDeleteFloor(floor.id)"
                >
                  <q-tooltip>ลบชั้น</q-tooltip>
                </q-btn>
              </div>
            </div>
            <div v-if="!selectedFloors.length" class="q-pa-md text-grey-5 text-center">
              ไม่มีข้อมูลชั้นอาคาร
            </div>
          </div>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, type Ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBuildingStore } from 'src/stores/locationStore/buildingStore'
import { useFloorStore } from 'src/stores/locationStore/floorStore'
import { storeToRefs } from 'pinia'
import type { Floor } from 'src/models'
import { useDialogStore } from 'stores/dialogStore/dialogStore'

const route = useRoute()
const router = useRouter()
const dialogStore = useDialogStore()
const buildingStore = useBuildingStore()
const floorStore = useFloorStore()
const floors = storeToRefs(floorStore).floors as Ref<Floor[]>
const siteId = ref<number | null>(null)
const currentBuildingId = ref<number | null>(null)
const search = ref('')

onMounted(async () => {
  siteId.value = Number(route.query.site_id)

  await buildingStore.fetchBuildings()
  await floorStore.fetchFloors()

  console.log('🧱 floors:', floors.value)

  // เลือก building แรกของ site เป็น default
  const buildingsForSite = buildingStore.buildings.filter((b) => b.site_id === siteId.value)
  if (buildingsForSite.length > 0) {
    currentBuildingId.value = buildingsForSite[0]?.id ?? null
  }
})

// Buildings ที่กรองด้วย siteId และ search
const filteredBuildings = computed(() => {
  const buildings = buildingStore.buildings.filter((b) => b.site_id === siteId.value)
  if (!search.value) return buildings
  const term = search.value.toLowerCase()
  return buildings.filter((b) => b.build_name.toLowerCase().includes(term))
})

// Floors ของ building ที่ถูกเลือก
const selectedFloors = computed(() => {
  return floors.value.filter((f) => f.building?.id === currentBuildingId.value)
})

function selectBuilding(id: number) {
  currentBuildingId.value = id
  console.log('🔁 Changed building to:', id)
  console.log('📦 Floors for this building:', selectedFloors.value)
}

async function editFloor(floorId: number) {
  await router.push(`/floor-form/${floorId}`)
}

const handleDeleteFloor = async (id: number) => {
  const confirmed = await dialogStore.openDialog('คุณต้องการลบ Floor นี้หรือไม่?', 'confirm-cancel')
  if (confirmed) {
    await floorStore.deleteFloor(id)
  }
}

const handleDeleteBuilding = async (id: number) => {
  const confirmed = await dialogStore.openDialog(
    'คุณต้องการลบตึกนี้หรือไม่?\n⚠️ หมายเหตุ: เมื่อคุณลบตึก ข้อมูลชั้น (Floor) ทั้งหมดภายในตึกนี้จะถูกลบไปด้วย',
    'confirm-cancel',
  )
  if (confirmed) {
    await buildingStore.deleteBuilding(id)
  }
}
</script>

<style scoped>
.form-title {
  font-size: 2rem;
  font-family: 'Sarabun', 'Prompt', Arial, sans-serif;
}

.bg-page {
  background: white;
}
.table-wrapper {
  width: 100%;
  height: 100%;
  border-radius: 8px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
}
.building-btn {
  border-radius: 22px;
  background: #263238;
  color: #fff;
  font-weight: 400;
  transition: background 0.18s;
  min-height: 40px;
  margin-bottom: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
}
.building-btn.selected {
  background: #999999 !important;
  color: #fff;
  box-shadow: 2px 4px 12px rgba(0, 0, 0, 0.13);
}
.table-section-header {
  background: #222d32 !important;
  color: #fff !important;
  min-height: 60px;
  font-size: 1.12rem;
  font-weight: 500;
  display: flex;
  align-items: center;
  padding: 0 16px;
  letter-spacing: 1px;
}
.table-header {
  font-size: 16px;
  font-weight: 400;
  letter-spacing: 1px;
}
.table-body .table-row:hover {
  background: #ececec;
}
</style>
