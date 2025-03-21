<template>
  <q-layout view="hHh Lpr lFf">
    <q-header elevated>
      <q-toolbar>
        <q-toolbar-title> Quasar App </q-toolbar-title>

        <q-menu anchor="bottom right" self="top right">
          <!-- <q-btn flat dense round icon="menu" aria-label="Menu" @click="toggleLeftDrawer" /> -->
        </q-menu>

        <q-btn flat dense round icon="notifications" aria-label="Noti">
          <q-badge v-if="activeNotificationsCount > 0" color="red" floating>{{
            activeNotificationsCount
          }}</q-badge>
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
                  :style="{
                    borderLeft: `5px solid ${noti.notificationType === 3 ? 'red' : 'yellow'}`,
                  }"
                >
                  <!-- ส่วนข้อมูลหลัก -->
                  <q-item-section>
                    <div class="row justify-between">
                      <!-- ข้อความหลัก -->
                      <div>
                        <q-item-label class="text-bold">{{ noti.notificationTitle }}</q-item-label>
                        <q-item-label caption>คุณ {{ noti.patientName }}</q-item-label>
                      </div>
                      <!-- ข้อความ "ห้อง 402/เตียง 3" อยู่ทางขวา -->
                      <div class="text-right text-bold">
                        ห้อง {{ noti.patientRoomId }}/เตียง {{ noti.patientBedId }}
                      </div>
                    </div>

                    <!-- แถวที่สอง: เวลา + ปุ่ม -->
                    <div class="row justify-between items-center">
                      <q-item-label caption>{{ noti.createdDate }}</q-item-label>

                      <div class="row items-center">
                        <q-btn
                          size="sm"
                          flat
                          dense
                          label="ยืนยัน"
                          :style="{ color: '#363636' }"
                          @click="confirmNoti(noti.id)"
                        />
                        <q-separator vertical class="q-mx-sm" />
                        <q-btn
                          size="sm"
                          flat
                          dense
                          label="ดูรายละเอียด"
                          :style="{ color: '#363636' }"
                          @click="openNotiDetail(noti)"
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
            <q-item-label>{{ authStore.currentUser?.name }}</q-item-label>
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

  <NotidetailDialog
    :show="showDialog"
    :details="selectedNotification"
    @update:show="showDialog = $event"
  />
</template>

<script setup lang="ts">
import { ref, watchEffect, computed } from 'vue'
import EssentialLink, { type EssentialLinkProps } from 'components/EssentialLink.vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from 'src/stores/authStore/authStore'
import { useNotification } from 'src/stores/notificationStore/notificationStore'
import { usePatientStore } from 'src/stores/patientStore/patientStore'
import { useUserStore } from 'src/stores/userStore/userStore'
import NotidetailDialog from 'src/components/dialog/NotidetailDialog.vue'

const showDialog = ref(false)
const selectedNotification = ref<Record<string, string | number>>({})

//NotiDetail
function openNotiDetail(noti: Notification) {
  selectedNotification.value = {
    รหัสแจ้งเตือน: noti.id,
    ชื่อผู้ป่วย: noti.patientName,
    วันที่แจ้งเตือน: noti.createdDate,
    รายละเอียด: noti.notificationInfo,
    ห้อง: `ห้อง ${noti.patientRoomId} / เตียง ${noti.patientBedId}`,
    ผู้แจ้งเตือน: noti.userName,
  }
  showDialog.value = true
}

// ✅ กำหนด Type ชัดเจน
interface Notification {
  id: number
  notificationType: number
  notificationTitle: string
  notificationInfo: string
  patientName: string
  patientBedId: number
  patientRoomId: number
  userName: string
  createdDate: string
  isActive: boolean
}

const router = useRouter()
const authStore = useAuthStore()
const notificationStore = useNotification()
const patientStore = usePatientStore()
const userStore = useUserStore()
const leftDrawerOpen = ref(false)

// ✅ รายการลิงก์ของ Sidebar
const linksList: EssentialLinkProps[] = [
  { title: 'Patients', icon: 'bed', link: '/patients-page' },
  { title: 'Sensor Management', icon: 'code', link: '/sensorsmanagement-page' },
  { title: 'Alert History', icon: 'record_voice_over', link: '/notifications-page' },
  { title: 'Dashboard', icon: 'chat', link: '/dashboard-page' },
]

// ✅ รายการแจ้งเตือน (กำหนด Type)
const notifications = ref<Notification[]>([])

watchEffect(() => {
  notifications.value = notificationStore.notifications
    .filter((noti) => noti.isActive) // กรองเฉพาะแจ้งเตือนที่ isActive
    .map((noti) => {
      const patientDetails = patientStore.getPatientDetails(noti.patientId)

      return {
        id: noti.id,
        notificationType: noti.notificationType,
        notificationTitle: `${getNotificationTitle(noti.notificationType)}`,
        notificationInfo: `${getNotificationTitle(noti.notificationType)}: ${noti.notificationInfo}`,
        patientName: patientDetails.name || 'ไม่ทราบชื่อ',
        patientBedId: Number(patientDetails.bedID) || 0,
        patientRoomId: Number(patientDetails.roomID) || 0,
        userName: userStore.getUserName(noti.userId) || 'ไม่ทราบชื่อผู้แจ้งเตือน',
        createdDate: formatDate(noti.createdDate),
        isActive: noti.isActive,
      }
    })
})

async function confirmNoti(id: number) {
  await patientStore.fetchAllPatients()
  notificationStore.removeNotification(id)
}

async function confirmAll() {
  await patientStore.fetchAllPatients()
  notifications.value.forEach((noti) => {
    notificationStore.removeNotification(noti.id)
  })
}

const activeNotificationsCount = computed(() => {
  return notifications.value.filter((noti) => noti.isActive).length
})

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleString()
}

function getNotificationTitle(notificationType: number): string {
  switch (notificationType) {
    case 1:
      return 'Oxygen ต่ำ'
    case 2:
      return 'Heart Rate ผิดปกติ'
    case 3:
      return 'ท่านอนผิดปกติ'
    default:
      return 'แจ้งเตือน'
  }
}

// ✅ ฟังก์ชันออกจากระบบ
async function btnLogout() {
  authStore.logout()
  await router.replace('/')
}
</script>

<style scoped></style>
