<template>
  <q-layout view="lHh Lpr lFf">
    <!-- Main Page -->
    <q-page class="q-pa-md">
      <div class="text-h5 q-mb-md">แดรชบอร์ด</div>

      <q-card class="q-mb-md bg-cyan-1 text-black" @click="goToSleepPage" clickable bordered>
        <q-card-section class="row items-center justify-between">
          <div>สุขภาพการนอน</div>
          <q-icon name="bed" size="md" />
        </q-card-section>
      </q-card>

      <q-card class="q-mb-md bg-pink-2 text-black">
        <q-card-section class="row items-center justify-between">
          <div>อัตราการเต้นหัวใจ</div>
          <q-icon name="favorite" color="red" size="md" />
        </q-card-section>
      </q-card>

      <q-card class="bg-yellow-2 text-black">
        <q-card-section class="row items-center justify-between">
          <div>การแจ้งเตือน</div>
          <q-icon name="warning" color="yellow-10" size="md" />
        </q-card-section>
      </q-card>
    </q-page>
  </q-layout>
</template>

<style scoped>
.q-avatar {
  background-color: #ddd;
}
</style>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
const goToSleepPage = () => router.push('/sleep-dashboard')
</script>
