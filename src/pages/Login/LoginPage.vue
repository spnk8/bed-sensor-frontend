<template>
  <q-page class="flex flex-center login-container">
    <q-card class="login-card">
      <q-card-section class="text-center">
        <!-- โลโก้ -->
        <div>
          <img src="/public/bedicon/icon.jpg" class="logo-image" />
        </div>

        <!-- ข้อความแนะนำ -->
        <div class="text-body2 text-grey-8 q-mt-sm">
          กรุณากรอกชื่อบัญชีผู้ใช้และรหัสผ่าน <br />
          เพื่อเข้าสู่แผงควบคุมผู้ดูแลระบบ
        </div>
      </q-card-section>

      <q-card-section>
        <!-- ฟอร์มล็อกอิน -->
        <div class="text-body2 text-black q-mt-sm">ชื่อบัญชีผู้ใช้ <br /><br /></div>
        <q-form class="q-gutter-md" @submit.prevent="btnLogin">
          <q-input
            v-model="email"
            label="กรอกชื่อบัญชีผู้ใช้"
            outlined
            dense
            lazy-rules
            :rules="[(val) => !!val || 'กรุณากรอกชื่อบัญชีผู้ใช้']"
            prepend-icon="person"
          />
          <div class="text-body2 text-black q-mt-sm">รหัสผ่าน <br /></div>
          <q-input
            v-model="password"
            label="Password"
            :type="hidePass ? 'password' : 'text'"
            outlined
            dense
            lazy-rules
            :rules="[(val) => !!val || 'กรุณากรอกรหัสผ่าน']"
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

      <!-- ปุ่มเข้าสู่ระบบ -->
      <q-card-section class="q-pa-none">
        <q-btn
          label="เข้าสู่ระบบ"
          unelevated
          class="full-width login-btn"
          style="background-color: #222d32; color: white"
          @click="btnLogin"
        />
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
/* พื้นหลังเป็นรูปห้องผู้ป่วย */
.login-container {
  position: relative;
  background-image: url('/public/bedicon/bed.jpg');
  background-size: cover;
  background-position: center;
  height: 100vh;
}

/* Layer สีดำโปร่งแสงคลุมพื้นหลัง */
.login-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(3px);
}

/* กล่องล็อกอิน */
.login-card {
  position: relative;
  z-index: 1;
  width: 500px; /* ขนาด Card คงที่ */
  padding: 30px;
  border-radius: 16px;
  background: white;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
}

/* ปุ่มเข้าสู่ระบบ */
.login-btn {
  height: 45px;
  font-size: 16px;
}

.logo-image {
  width: 340px; /* ปรับขนาดโลโก้ให้ใหญ่ขึ้น */
  height: auto;
  object-fit: contain;
}
</style>
