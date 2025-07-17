<template>
  <router-view />
  <ConfirmDialog />
  <NotidetailDialog :show="false" :details="{}" />
</template>

<script setup lang="ts">
import ConfirmDialog from 'components/dialog/ConfirmDialog.vue'
import NotidetailDialog from './components/dialog/NotidetailDialog.vue'
import { useAuthStore } from 'src/stores/authStore/authStore'

const authStore = useAuthStore()
authStore.loadLocalStorage()
</script>
