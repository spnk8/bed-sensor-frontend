<template>
  <router-view />
  <ConfirmDialog />
  <NotidetailDialog :show="false" :details="{}" />
</template>

<script setup lang="ts">
import ConfirmDialog from 'components/dialog/ConfirmDialog.vue'
import NotidetailDialog from './components/dialog/NotidetailDialog.vue'
</script>
