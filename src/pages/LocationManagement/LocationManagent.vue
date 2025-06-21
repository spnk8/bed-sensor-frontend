<template>
  <q-page class="q-pa-md bg-page" style="overflow: hidden; min-height: 100vh">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-md">
      <div>
        <q-toolbar-title class="text-h4" style="padding: 0">จัดการโลเคชั่น</q-toolbar-title>
      </div>
      <div class="row items-center">
        <q-input
          outlined
          dense
          v-model="search"
          placeholder="ค้นหา"
          class="q-mr-sm"
          style="width: 220px"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
        <q-btn color="black" label="เพิ่ม" icon="add" @click="$router.push('/sites-form')" />
      </div>
    </div>
    <q-separator />
    <br />

    <div class="row q-col-gutter-md" style="min-height: 75vh">
      <!-- ซ้าย: รายการ site -->
      <div class="col-12 col-md-4" style="max-height: 80vh; overflow-y: auto">
        <div v-for="(site, idx) in filteredSites" :key="site.id" class="q-mb-md my-location-card">
          <!-- Header ของ card -->
          <div class="q-pa-sm bg-grey-2 row justify-between items-center text-grey-9">
            <div>{{ site.name }}</div>
            <q-btn flat round dense icon="more_vert" @click.stop>
              <q-menu>
                <q-list>
                  <q-item clickable v-close-popup @click="router.push('/building-management')">
                    <q-item-section>แก้ไขอาคาร</q-item-section>
                  </q-item>
                </q-list>
              </q-menu>
            </q-btn>
          </div>
          <!-- รูป กดแล้วโชว์แผนที่ขวา -->
          <img
            :src="site.image"
            alt="site"
            style="width: 100%; height: 300px; object-fit: cover; cursor: pointer"
            @click="showMapMock(idx)"
          />
          <!-- bottom stats -->
          <div class="q-pa-sm bg-grey-2 row justify-around text-grey-9">
            <div><q-icon name="person" size="20px" /> {{ site.userCount }}</div>
            <div><q-icon name="apartment" size="20px" /> {{ site.buildingCount }}</div>
            <div><q-icon name="memory" size="20px" /> {{ site.sensorCount }}</div>
          </div>
        </div>
      </div>
      <!-- ขวา: แผนที่ -->
      <div class="col-12 col-md-8">
        <div
          style="
            background: #fff;
            border-radius: 18px;
            overflow: hidden;
            box-shadow: 0 2px 6px rgba(0, 0, 0, 0.07);
            height: 82vh;
            min-height: 380px;
            display: flex;
            align-items: center;
            justify-content: center;
          "
        >
          <iframe
            v-if="selectedSiteIndex !== null"
            :src="googleMapUrlMock()"
            width="100%"
            height="100%"
            frameborder="0"
            style="border: 0; border-radius: 18px; min-height: 380px"
            allowfullscreen
          ></iframe>
          <div v-else class="q-pa-lg text-grey-5" style="width: 100%; text-align: center">
            กรุณาเลือก Site เพื่อดูแผนที่
          </div>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()

const search = ref('')
const sites = ref([
  {
    id: 1,
    name: 'site 1',
    image:
      'https://images.unsplash.com/photo-1519125323398-675f0ddb6308?auto=format&fit=crop&w=600&q=80',
    userCount: 169,
    buildingCount: 23,
    sensorCount: 104,
    lat: 13.7563,
    lng: 100.5018,
  },
  {
    id: 2,
    name: 'site 2',
    image:
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80',
    userCount: 200,
    buildingCount: 30,
    sensorCount: 150,
    lat: 13.7563,
    lng: 100.5118,
  },
  {
    id: 3,
    name: 'site 3',
    image:
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80',
    userCount: 200,
    buildingCount: 30,
    sensorCount: 150,
    lat: 13.7563,
    lng: 100.5118,
  },
  {
    id: 4,
    name: 'site 4',
    image:
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80',
    userCount: 200,
    buildingCount: 30,
    sensorCount: 150,
    lat: 13.7563,
    lng: 100.5218,
  },
])

const selectedSiteIndex = ref<number | null>(null)

function showMapMock(index: number) {
  selectedSiteIndex.value = index
}

function googleMapUrlMock(): string {
  const idx = selectedSiteIndex.value
  const site = typeof idx === 'number' ? sites.value[idx] : undefined
  return site ? `https://www.google.com/maps?q=${site.lat},${site.lng}&hl=th&z=16&output=embed` : ''
}

const filteredSites = computed(() => {
  const term = search.value.trim().toLowerCase()
  if (!term) return sites.value
  return sites.value.filter(
    (s) => s.name.toLowerCase().includes(term) || String(s.id).includes(term),
  )
})
</script>

<style scoped>
.bg-page {
  background: #f7f9fa;
}
.my-location-card {
  position: relative;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.07);
  overflow: hidden;
}
</style>
