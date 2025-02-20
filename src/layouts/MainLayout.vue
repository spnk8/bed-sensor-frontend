<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated>
      <q-toolbar>
        <q-btn flat dense round icon="menu" aria-label="Menu" @click="toggleLeftDrawer" />

        <q-toolbar-title> Quasar App </q-toolbar-title>

        <div>Quasar v{{ $q.version }}</div>
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" show-if-above bordered class="column fit">
      <q-list>
        <q-item-label header> Name </q-item-label>

        <EssentialLink v-for="link in linksList" :key="link.title" v-bind="link" />
      </q-list>
      <q-space />

      <q-item clickable v-ripple @click="(clickLogout, router.replace('/'))">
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

const router = useRouter()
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

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value
}

function clickLogout() {
  console.log('logout')
}
</script>
