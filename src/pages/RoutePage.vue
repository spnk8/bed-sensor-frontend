<template>
  <q-page padding>
    {{ route }}
    <q-btn @click="router.push('/')"></q-btn>
  </q-page>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
</script>
