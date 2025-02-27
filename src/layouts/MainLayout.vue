<template>
  <q-layout view="hHh Lpr lFf">
    <q-header elevated>
      <q-toolbar>
        <q-toolbar-title> Quasar App </q-toolbar-title>

        <q-menu anchor="bottom right" self="top right">
          <!-- <q-btn flat dense round icon="menu" aria-label="Menu" @click="toggleLeftDrawer" /> -->
        </q-menu>

        <q-btn flat dense round icon="notifications" aria-label="Noti">
          <q-badge color="red" floating>2</q-badge>
          <q-menu anchor="bottom right" self="top right">
            <q-list style="min-width: 350px">
              <q-item-label
                header
                class="text-bold text-white q-pa-sm row justify-between items-center"
                style="background-color: #222d32"
              >
                <span>การแจ้งเตือน</span>

                <q-btn flat dense round icon="check" color="white" @click="confirmAll" />
              </q-item-label>

              <q-separator />
              <q-list style="padding-bottom: 100px">
                <q-item
                  v-for="(noti, index) in notifications"
                  :key="index"
                  class="q-py-md full-width"
                  style="
                    border: 1px solid #ccc;
                    border-left: 5px solid red;
                    border-radius: 8px;
                    min-height: 80px;
                    width: 100%;
                  "
                  :style="{ borderLeft: `5px solid ${noti.type === 'red' ? 'red' : 'yellow'}` }"
                >
                  <!-- ส่วนข้อมูลหลัก -->
                  <q-item-section>
                    <div class="row justify-between">
                      <!-- ข้อความหลัก -->
                      <div>
                        <q-item-label class="text-bold">{{ noti.title }}</q-item-label>
                        <q-item-label caption>{{ noti.description }}</q-item-label>
                      </div>
                      <!-- ข้อความ "ห้อง 402/เตียง 3" อยู่ทางขวา -->
                      <div class="text-right text-bold">ห้อง 402/เตียง 3</div>
                    </div>

                    <!-- แถวที่สอง: เวลา + ปุ่ม -->
                    <div class="row justify-between items-center">
                      <q-item-label caption>{{ noti.time }}</q-item-label>

                      <div class="row items-center">
                        <q-btn
                          size="sm"
                          flat
                          dense
                          label="ยืนยัน"
                          :style="{ color: '#363636' }"
                          @click="confirmNoti(index)"
                        />
                        <q-separator vertical class="q-mx-sm" />
                        <q-btn
                          size="sm"
                          flat
                          dense
                          label="ดูรายละเอียด"
                          :style="{ color: '#363636' }"
                          @click="viewDetail(noti)"
                        />
                      </div>
                    </div>
                  </q-item-section>
                </q-item>

                <div style="height: 40px"></div>
              </q-list>
            </q-list>
          </q-menu>
        </q-btn>
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" show-if-above bordered class="column fit">
      <q-list>
        <q-item>
          <q-item-section avatar>
            <q-avatar size="60px">
              <img :src="'https://cdn.quasar.dev/img/avatar.png'" />
            </q-avatar>
          </q-item-section>
          <q-item-section>
            <q-item-label>{{ authStore.currectUser?.name }}</q-item-label>
            <q-item-label caption>role</q-item-label>
          </q-item-section>
        </q-item>

        <q-separator />

        <EssentialLink v-for="link in linksList" :key="link.title" v-bind="link" />
      </q-list>
      <q-space />

      <q-item clickable v-ripple @click="btnLogout">
        <q-item-section avatar>
          <q-icon name="logout" />
        </q-item-section>
        <q-item-section>Logout</q-item-section>
      </q-item>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import EssentialLink, { type EssentialLinkProps } from 'components/EssentialLink.vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from 'src/stores/authStore/authStore'
// import { useAuthStore } from 'src/stores/authStore/authStore'

// const authStore = useAuthStore()
const router = useRouter()
const authStore = useAuthStore()
const linksList: EssentialLinkProps[] = [
  {
    title: 'Patients',
    icon: 'bed',
    link: '/patients-page',
  },
  {
    title: 'Sensor Management',
    icon: 'code',
    link: 'https://github.com/quasarframework',
  },
  {
    title: 'Alert History',
    icon: 'record_voice_over',
    link: 'https://forum.quasar.dev',
  },
  {
    title: 'Dasboard',
    icon: 'chat',
    link: 'https://chat.quasar.dev',
  },
]

const notifications = ref([
  {
    title: 'อัตราการเต้นหัวใจสูง',
    description: 'คุณสมดี ใจดู',
    time: 'เวลา 19:01:21 10 ธันวาคม 2566',
    type: 'red', // ใช้สำหรับกำหนดสีแดง
  },
  {
    title: 'ออกจากเตียง',
    description: 'คุณบุญรอด ยั่งยืน',
    time: 'เวลา 19:01:21 10 ธันวาคม 2566',
    type: 'yellow', // ใช้สำหรับกำหนดสีเหลือง
  },
])

function confirmAll() {
  notifications.value = [] // เคลียร์ทั้งหมด
}

function confirmNoti(index: number) {
  notifications.value.splice(index, 1) // ลบแจ้งเตือนที่ยืนยันแล้ว
}

function viewDetail(noti: unknown) {
  console.log('เปิดรายละเอียด', noti)
}

const leftDrawerOpen = ref(false)

// function notificationOpen() {
//  authStore.login()
// }
// function toggleLeftDrawer() {
//   leftDrawerOpen.value = !leftDrawerOpen.value
// }

async function btnLogout() {
  authStore.logout()
  await router.replace('/')
}
</script>

<style scoped></style>
