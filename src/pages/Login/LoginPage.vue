<template>
  <q-page padding class="q-pa-md" style="max-width: 600px"
    ><div style="max-width: 600px" class="fixed-center">
      <q-form @submit="clickLogin" class="q-gutter-md">
        <q-input
          v-model="email"
          label="Email"
          lazy-rules
          :rules="[(val) => (val !== null && val !== '') || 'try again']"
        />

        <q-input
          filled
          v-model="password"
          label="Password"
          type="password"
          lazy-rules
          :rules="[(val) => (val !== null && val !== '') || 'try again']"
        /><q-btn
          color="primary"
          icon="check"
          label="Login"
          @click="(clickLogin, router.replace('/patients-page'))"
        />
      </q-form>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const email = ref('')
const password = ref('')
const router = useRouter()

function clickLogin() {
  console.log('hi')
}
</script>
