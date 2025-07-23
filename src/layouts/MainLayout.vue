<template>
  <q-layout view="hHh Lpr lFf">
    <q-header elevated style="background-color: #00aed6">
      <q-toolbar>
        <q-toolbar-title> Health Mate </q-toolbar-title>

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
                        <q-item-label class="text-bold">{{ noti.notificationTitle }} {{ noti.notificationInfo }}</q-item-label>
                        <q-item-label caption>คุณ {{ noti.patientName }}</q-item-label>
                      </div>
                      <!-- ข้อความ "ห้อง 402/เตียง 3" อยู่ทางขวา -->
                      <div class="text-right text-bold">
                        ห้อง {{ noti.patientroom_id }}/เตียง {{ noti.patientbed_id }}
                      </div>
                    </div>

                    <!-- แถวที่สอง: เวลา + ปุ่ม -->
                    <div class="row justify-between items-center">
                      <q-item-label caption>{{ }}</q-item-label>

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
              <q-img :src="userImageUrl" />
            </q-avatar>
          </q-item-section>
          <q-item-section>
            <q-item-label>{{ authStore.currentUser?.name }}</q-item-label>
            <q-item-label caption>{{ NameRole(authStore.currentUser?.role_id!) }}</q-item-label>
          </q-item-section>
        </q-item>

        <q-separator />
        <EssentialLink v-for="link in filteredLinks" :key="link.title" v-bind="link" />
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
    @confirm-noti="confirmNoti"
  />
</template>

<script setup lang="ts">
import { ref, watchEffect, computed } from 'vue'
import EssentialLink, {
  type EssentialLinkProps as BaseEssentialLinkProps,
} from 'components/EssentialLink.vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from 'src/stores/authStore/authStore'
import { useNotification, getNotificationTitle } from 'src/stores/notificationStore/notificationStore'
import { usePatientStore } from 'src/stores/patientStore/patientStore'
import NotidetailDialog from 'src/components/dialog/NotidetailDialog.vue'
import { useProfileStore } from 'src/stores/profileStore/profileStore'
// import { watch } from 'vue'
import { onMounted } from 'vue'

// watch(
//   () => authStore.currentUser,
//   async () => {
//     // Refetch user image when currentUser changes
//     await fetchUserImageUrl()
//   }
// )

interface EssentialLinkProps extends BaseEssentialLinkProps {
  role: number[] | number
}
const showDialog = ref(false)
const selectedNotification = ref<Record<string, string | number>>({})
const profileStore = useProfileStore()
const userImageUrl = ref<string | undefined>(undefined)
// In your main layout or App.vue setup
async function fetchUserImageUrl() {
  await profileStore.getCurrentProfileById(authStore.currentUser?.profile_id || 0)
  console.log('[✅ userImageUrl]', profileStore.currentProfile)
  userImageUrl.value = profileStore.currentProfile?.photo || undefined
}
onMounted(async () => {
  await fetchUserImageUrl()
  // ดึง notifications จาก backend เมื่อโหลดหน้า
  await notificationStore.fetchNotifications()

  // ตั้งเวลาดึงข้อมูล notifications ทุก 5 นาที (backup สำหรับกรณี real-time ขาด)
  setInterval(() => {
    void notificationStore.fetchNotifications()
  }, 300000) // 5 นาที
})

function openNotiDetail(noti: Notification) {
  selectedNotification.value = {
    รหัสผู้ป่วย: noti.id,
    'ชื่อผู้ป่วย (ชื่อ-นามสกุล)': noti.patientName,
    ประเภท: noti.notificationTitle,
    รายละเอียด: noti.notificationInfo,
    ห้อง: `ห้อง ${noti.patientroom_id} / เตียง ${noti.patientbed_id}`,
    ผู้รับผิดชอบการแจ้งเตือน: noti.userName,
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
  patientbed_id: number
  patientroom_id: number
  userName: string
  isActive: boolean
}

const router = useRouter()
const authStore = useAuthStore()
const notificationStore = useNotification()
const patientStore = usePatientStore()
const leftDrawerOpen = ref(false)
authStore.loadLocalStorage()

// ✅ รายการลิงก์ของ Sidebar
const linksList: EssentialLinkProps[] = [
  { title: 'Patients', icon: 'bed', link: '/patients-page', role: [1] },
  { title: 'Sensor Management', icon: 'code', link: '/sensorsmanagement-page', role: [1] },
  {
    title: 'Sensor Management',
    icon: 'code',
    link: '/sensorsmanagementadmin-page',
    role: [2, 3],
  },
  { title: 'Dashboard', icon: 'desktop_windows', link: '/dashboard-nurse', role: [1] },
  { title: 'User Management', icon: 'person', link: '/user-management', role: [2, 3] },
  { title: 'Location Management', icon: 'location_on', link: '/location-management', role: [2, 3] },
    { title: 'Notification History', icon: 'notifications', link: '/notification-history', role: [1, 2, 3] },

]

const filteredLinks = computed(() => {
  const userRole = authStore.currentUser?.role_id
  if (!userRole) return []
  return linksList.filter((link) =>
    Array.isArray(link.role) ? link.role.includes(userRole) : link.role === userRole,
  )
})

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
        notificationTitle: `${getNotificationTitle(noti.notificationType, noti.sensorTypeName)}`,
        notificationInfo: noti.notificationInfo,
        patientName: noti.patientName || patientDetails.name || 'ไม่ทราบชื่อ',
        patientbed_id: noti.patientbed_id || Number(patientDetails.bed_id) || 0,
        patientroom_id: noti.patientroom_id || Number(patientDetails.room_id) || 0,
        userName: authStore.currentUser?.name || 'ไม่ทราบชื่อผู้แจ้งเตือน',
        isActive: noti.isActive,
      }
    })
})

async function confirmNoti(id: number) {
  console.log('[✅ ยืนยันจาก Dialog]', id)

  const result = await notificationStore.confirmNotification(id)

  if (result.success) {
    console.log('✅ ยืนยัน notification สำเร็จ')
    // รีเฟรช patient data หลังจากยืนยัน
    await patientStore.fetchAllPatients()
  } else {
    console.error('❌ ยืนยัน notification ไม่สำเร็จ:', result.message)
  }
}

async function confirmAll() {
  console.log('[✅ ยืนยันทั้งหมด]')

  const activeNotifications = notifications.value.filter(noti => noti.isActive)
  const notificationIds = activeNotifications.map(noti => noti.id)

  if (notificationIds.length === 0) {
    return
  }

  const result = await notificationStore.confirmNotificationsBulk(notificationIds)

  if (result.success) {
    console.log('✅ ยืนยันทั้งหมดสำเร็จ')
    // รีเฟรช patient data หลังจากยืนยัน
    await patientStore.fetchAllPatients()
  } else {
    console.error('❌ ยืนยันทั้งหมดไม่สำเร็จ:', result.message)
  }
}

const activeNotificationsCount = computed(() => {
  return notifications.value.filter((noti) => noti.isActive).length
})




// ✅ ฟังก์ชันออกจากระบบ
async function btnLogout() {
  authStore.logout()
  await router.replace('/')
}

function NameRole(roleId: number) {
  switch (roleId) {
    case 1:
      return 'Nurse'
    case 2:
      return 'Admin'
    case 3:
      return 'Super Admin'
    default:
      return '-'
  }
}
</script>

<style scoped></style>
