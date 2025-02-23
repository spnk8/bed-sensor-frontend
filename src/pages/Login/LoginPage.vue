<template>
  <q-page class="flex flex-center">
    <q-card class="q-pa-lg rounded-card" style="width: 400px; height: 500px">
      <q-card-section class="text-center">
        <q-avatar size="80px">
          <img src="https://cdn.quasar.dev/img/avatar.png" />
        </q-avatar>
        <div class="text-subtitle2 text-grey" style="padding-top: 10px">
          <div>กรุณากรอกชื่อบัญชีผู้ใช้และรหัสผ่าน</div>
          เพื่อเข้าสู่แผงควบคุมผู้ดูแลระบบ
        </div>
      </q-card-section>

      <q-card-section>
        <q-form class="q-gutter-md">
          <q-input
            v-model="email"
            label="Email"
            outlined
            dense
            lazy-rules
            :rules="[(val) => !!val || 'Email is required']"
            prepend-icon="email"
          />

          <q-input
            v-model="password"
            label="Password"
            type="password"
            outlined
            dense
            lazy-rules
            :rules="[(val) => !!val || 'Password is required']"
            prepend-icon="lock"
          />
        </q-form>
        <q-card-section class="q-pa-none" style="padding-top: 50px"
          ><q-btn
            color="secondary"
            label="Login"
            unelevated
            class="full-width"
            style="height: 40px"
            @click="btnLogin"
          />
        </q-card-section>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const email = ref('')
const password = ref('')
const router = useRouter()
const test = true

async function btnLogin() {
  if (test == true) {
    await router.replace('/patients-page')
  } else {
    alert('password or email wrong')
  }
}
</script>

<style scoped>
.rounded-card {
  border-radius: 16px;
}
</style>
