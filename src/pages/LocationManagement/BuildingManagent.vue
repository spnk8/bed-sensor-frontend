<template>
  <q-page class="q-pa-md bg-page" style="overflow: hidden">
    <!-- Header -->
    <div class="row q-mb-md">
      <div class="col-auto flex items-center">
        <q-toolbar-title class="text-h4 q-pa-none" style="min-width: 0"
          >จัดการอาคาร</q-toolbar-title
        >
      </div>
      <div class="col flex items-center justify-end">
        <q-input
          outlined
          dense
          v-model="search"
          placeholder="ค้นหา"
          class="q-mr-sm"
          style="width: 210px"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
        <div class="rowcol-2">
          <q-btn
            style="background-color: #222d32; color: white"
            label="เพิ่ม"
            icon="add"
            class="q-mr-sm"
          >
            <q-menu>
              <q-list style="min-width: 150px">
                <q-item clickable v-close-popup @click="router.push('/building-form')">
                  <q-item-section>เพื่มอาคาร</q-item-section>
                </q-item>
              </q-list>
            </q-menu>
          </q-btn>
        </div>
      </div>
    </div>
    <q-separator />
    <br />

    <!-- Main: Building List + Table -->
    <div class="row q-col-gutter-md q-mb-md" style="min-height: 300px">
      <!-- Left: Building List -->
      <div class="col-12 col-md-3">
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
            min-height: 480px;
            padding: 18px 0 18px 0;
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
            <span class="q-pl-md" style="flex: 1; font-size: 1.1rem">{{ building.name }}</span>
            <q-btn flat round dense icon="more_vert" @click.stop>
              <q-menu>
                <q-list>
                  <q-item clickable v-close-popup @click="router.push('/building-form')">
                    <q-item-section>เพิ่มชั้น</q-item-section>
                  </q-item>
                </q-list>
              </q-menu>
            </q-btn>
          </div>
        </div>
      </div>

      <!-- Right: Table Floor -->
      <div class="col-12 col-md-9">
        <div class="table-wrapper">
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
              min-height: 515px;
              border: 1px solid #bbb;
              border-top: none;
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
              <div class="col text-center">{{ floor.name }}</div>
              <div class="col text-center">{{ floor.nameEn }}</div>
              <div class="col text-center">{{ floor.remark }}</div>
              <div class="col text-center">
                <q-btn flat dense color="primary" icon="edit" size="sm" />
                <q-btn flat dense color="negative" icon="delete" size="sm" />
              </div>
            </div>
            <div v-if="!selectedFloors.length" class="q-pa-md text-grey-5 text-center">
              ไม่มีข้อมูลชั้นอาคาร
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom: Google Map -->
    <div class="q-mt-md">
      <div
        style="
          background: #fff;
          border-radius: 18px;
          overflow: hidden;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.07);
          height: 260px;
          border: 1px solid #bbb;
        "
      >
        <iframe
          src="https://www.google.com/maps?q=13.7563,100.5018&hl=th&z=15&output=embed"
          width="100%"
          height="260"
          frameborder="0"
          style="border: 0; border-radius: 18px"
          allowfullscreen
        ></iframe>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()

type FloorType = { id: number; name: string; nameEn: string; remark: string }
type BuildingType = { id: number; name: string; floors: FloorType[] }

const search = ref('')
const buildings = ref<BuildingType[]>([
  {
    id: 1,
    name: 'อาคาร 1',
    floors: [
      { id: 1, name: 'ชั้น 1', nameEn: 'Floor 1', remark: 'Remark 1' },
      { id: 2, name: 'ชั้น 2', nameEn: 'Floor 2', remark: 'Remark 2' },
    ],
  },
  {
    id: 2,
    name: 'อาคาร 2',
    floors: [
      { id: 1, name: 'ชั้น 1', nameEn: 'Floor 1', remark: 'A' },
      { id: 2, name: 'ชั้น 2', nameEn: 'Floor 2', remark: 'B' },
      { id: 3, name: 'ชั้น 3', nameEn: 'Floor 3', remark: '-' },
    ],
  },
  {
    id: 3,
    name: 'อาคาร 3',
    floors: [{ id: 1, name: 'ชั้น 1', nameEn: 'First', remark: '-' }],
  },
  {
    id: 4,
    name: 'อาคาร 4',
    floors: [
      { id: 1, name: 'ชั้น 1', nameEn: 'F1', remark: '' },
      { id: 2, name: 'ชั้น 2', nameEn: 'F2', remark: '' },
      { id: 3, name: 'ชั้น 3', nameEn: 'F3', remark: '' },
      { id: 4, name: 'ชั้น 4', nameEn: 'F4', remark: '' },
    ],
  },
])

const currentBuildingId = ref<number | null>(buildings.value[0]?.id ?? null)

const filteredBuildings = computed(() => {
  if (!search.value) return buildings.value
  const term = search.value.toLowerCase()
  return buildings.value.filter(
    (b) => b.name.toLowerCase().includes(term) || String(b.id).includes(term),
  )
})

const selectedFloors = computed<FloorType[]>(() => {
  const building = buildings.value.find((b) => b.id === currentBuildingId.value)
  return building ? building.floors : []
})

function selectBuilding(id: number) {
  currentBuildingId.value = id
}
</script>

<style scoped>
.bg-page {
  background: #eceff1;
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
