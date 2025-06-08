<template>
  <q-page class="q-pa-md" style="overflow: hidden">
    <div class="row items-center justify-between q-mb-md">
      <q-toolbar-title>จัดการโลเคชั่น</q-toolbar-title>
      <q-btn color="black" label="เพิ่ม" icon="add" />
    </div>
    <div class="row q-col-gutter-md">
      <!-- ซ้าย: รายการ site -->
      <div class="col-12 col-md-4">
        <div v-for="(site, idx) in sites" :key="site.id" class="q-mb-md my-location-card">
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
            style="width: 100%; height: auto; cursor: pointer"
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
          v-if="selectedSiteIndex !== null"
          style="
            background: #fff;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 2px 6px rgba(0, 0, 0, 0.07);
            height: 500px;
          "
        >
          <iframe
            :src="googleMapUrlMock()"
            width="100%"
            height="500"
            frameborder="0"
            style="border: 0; border-radius: 12px"
            allowfullscreen
          ></iframe>
        </div>
        <div v-else class="q-pa-lg text-grey-5">กรุณาเลือก Site เพื่อดูแผนที่</div>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()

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
</script>

<style scoped>
.my-location-card {
  position: relative;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.07);
  overflow: hidden;
}
</style>
