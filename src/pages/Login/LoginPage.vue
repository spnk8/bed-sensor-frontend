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
        <q-form class="q-gutter-md" @submit.prevent="btnLogin">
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
            :type="hidePass ? 'password' : 'text'"
            outlined
            dense
            lazy-rules
            :rules="[(val) => !!val || 'Password is required']"
            prepend-icon="lock"
          >
            <template v-slot:append>
              <q-icon
                :name="hidePass ? 'visibility_off' : 'visibility'"
                class="cursor-pointer"
                @click="hidePass = !hidePass"
              />
            </template>
          </q-input>
          <q-card-section class="q-pa-none" style="padding-top: 50px"
            ><q-btn
              color="secondary"
              label="Login"
              unelevated
              type="summit"
              class="full-width"
              style="height: 40px"
              @click="btnLogin()"
            />
          </q-card-section>
        </q-form>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup lang="ts">
// import { useUserStore } from 'src/stores/userStore/userStore'
import { useAuthStore } from 'src/stores/authStore/authStore'
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const email = ref('')
const password = ref('')
const authStore = useAuthStore()
const hidePass = ref(true)
// const userStore = useUserStore()

async function btnLogin() {
  if (email.value && password.value) {
    if (authStore.login(email.value, password.value)) {
      await router.replace('/patients-page')
    }
  }
}
</script>

<style scoped>
.rounded-card {
  border-radius: 16px;
}
</style>
