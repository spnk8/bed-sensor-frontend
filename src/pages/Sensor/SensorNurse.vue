<template>
  <q-page class="q-pa-md bg-page" style="overflow: hidden; font-family: 'Sarabun', sans-serif">
    <div class="text-center q-py-xl">
      <q-icon name="block" size="96px" color="grey-4" />
      <div class="text-h4 text-grey-6 q-mt-md q-mb-sm">หน้านี้ถูกปิดใช้งาน</div>
      <div class="text-body1 text-grey-5">
        ฟีเจอร์ตั้งค่าเซนเซอร์สำหรับพยาบาลถูกย้ายไปหน้าอื่นแล้ว
      </div>
      <div class="q-mt-lg">
        <q-btn 
          color="primary" 
          label="กลับหน้าแรก" 
          @click="router.push('/dashboard-nurse')" 
          class="q-px-lg"
        />
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<style scoped>
/* Disabled page styles */
.q-page {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 80vh;
}
</style>
