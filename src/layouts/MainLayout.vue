<template>
  <q-layout view="hHh Lpr lFf">
    <q-header elevated>
      <q-toolbar>
        <!-- <q-btn flat dense round icon="menu" aria-label="Menu" @click="toggleLeftDrawer" /> -->

        <q-toolbar-title> 8bit App </q-toolbar-title>

        <q-btn flat dense round icon="notifications" aria-label="Noti" @click="notificationOpen"
          ><q-menu anchor="bottom right" self="top right">
            <q-list style="min-width: 350px">
              <q-item clickable v-close-popup>
                <q-item-section>Notification 1</q-item-section>
              </q-item>
              <q-item clickable v-close-popup>
                <q-item-section>Notification 2</q-item-section>
              </q-item>
            </q-list>
          </q-menu></q-btn
        >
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
    link: 'patients-page',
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

const leftDrawerOpen = ref(false)

// function toggleLeftDrawer() {
//   leftDrawerOpen.value = !leftDrawerOpen.value
// }

function notificationOpen() {}

async function btnLogout() {
  authStore.logout()
  await router.replace('/')
}
</script>

<style scoped></style>
