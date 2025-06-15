<template>
  <q-page padding>
    <h3 class="text-h5" style="font-size: x-large">เพิ่มผู้ใช้</h3>
    <q-separator class="q-mb-md" />

    <q-form @submit.prevent="submitForm">
      <div class="row q-col-gutter-md">
        <!-- ส่วนข้อมูลผู้ป่วย -->
        <div class="col-7">
          <div class="row q-mb-md">
            <div
              class="col-2 text-left q-pr-md"
              style="display: flex; justify-content: left; align-items: center"
            >
              <label style="font-size: large">ชื่อ</label>
            </div>
            <div class="col-6">
              <q-input
                filled
                v-if="UserFormData"
                v-model="UserFormData.name"
                lazy-rules
                :rules="[(val) => !!val || 'กรุณาใส่ชื่อ']"
                dense
              />
            </div>
          </div>
          <div class="row q-mb-md">
            <div
              class="col-2 text-left q-pr-md"
              style="display: flex; justify-content: left; align-items: center"
            >
              <label style="font-size: large">นามสกุล</label>
            </div>
            <div class="col-6">
              <q-input
                filled
                v-if="UserFormData"
                v-model="UserFormData.last_name"
                lazy-rules
                :rules="[(val) => !!val || 'กรุณาใส่นามสกุล']"
                dense
              />
            </div>
          </div>
          <div class="row q-mb-md">
            <div
              class="col-2 text-left q-pr-md"
              style="display: flex; justify-content: left; align-items: center"
            >
              <label style="font-size: large">ชื่อผู้ใช้</label>
            </div>
            <div class="col-6">
              <q-input
                filled
                v-if="UserFormData"
                v-model="UserFormData.user_name"
                lazy-rules
                :rules="[(val) => !!val || 'กรุณาใส่ Username']"
                dense
              />
            </div>
          </div>
                    <div class="row q-mb-md">
            <div
              class="col-2 text-left q-pr-md"
              style="display: flex; justify-content: left; align-items: center"
            >
              <label style="font-size: large">รหัสผ่าน</label>
            </div>
            <div class="col-6">
              <q-input
                filled
                v-if="UserFormData"
                v-model="UserFormData.user_password"
                lazy-rules
                :rules="[(val) => !!val || 'กรุณาใส่รหัสผ่าน']"
                dense
              />
            </div>
          </div>
                              <div class="row q-mb-md">
            <div
              class="col-2 text-left q-pr-md"
              style="display: flex; justify-content: left; align-items: center"
            >
              <label style="font-size: large">อีเมล</label>
            </div>
            <div class="col-6">
              <q-input
                filled
                v-if="UserFormData"
                v-model="email"
                lazy-rules
                :rules="[(val) => !!val || 'กรุณาใส่ Email']"
                dense
              />
            </div>
          </div>
                                        <div class="row q-mb-md">
            <div
              class="col-2 text-left q-pr-md"
              style="display: flex; justify-content: left; align-items: center"
            >
              <label style="font-size: large">ไอดีไลน์</label>
            </div>
            <div class="col-6">
              <q-input
                filled
                v-if="UserFormData"
                v-model="line"
                lazy-rules
                :rules="[(val) => !!val || 'กรุณาใส่ Id Line']"
                dense
              />
            </div>
          </div>

          <div class="row q-mb-md">
            <div class="col-2 text-left q-pr-md" style="display: flex; align-items: center">
              <label style="font-size: large">ตำแหน่ง</label>
            </div>
            <div class="col-6">
              <q-select
                filled
                v-model="rolesModel"
                label="ตำแหน่ง"
                :options="[
                  { label: 'Admin', value: 2 },
                  { label: 'Super Admin', value: 3 },
                  { label: 'User', value: 1 },
                ]"
                option-value="value"
                option-label="label"
                emit-value
                map-options
                dense
                class="q-mb-md"
                :error="!!rolesError"
                :error-message="rolesError"
              />
            </div>
          </div>

                    <div class="row q-mb-md">
            <div class="col-2 text-left q-pr-md" style="display: flex; align-items: center">
              <label style="font-size: large">แผนก</label>
            </div>
            <div class="col-6">
              <q-select
                filled
                v-model="departmentModel"
                label="แผนก"
                :options="[
                  { label: 'อายุรกรรม', value: 1 },
                  { label: 'ศัลยกรรม', value: 2 },
                  { label: 'กุมารเวชศาสตร์', value: 3 },
                  { label: 'สูตินรีเวช', value: 4 },
                ]"
                option-value="value"
                option-label="label"
                emit-value
                map-options
                dense
                class="q-mb-md"
                :error="!!departmentError"
                :error-message="departmentError"
              />
            </div>
          </div>

                              <div class="row q-mb-md">
            <div class="col-2 text-left q-pr-md" style="display: flex; align-items: center">
              <label style="font-size: large">สถานที่</label>
            </div>
            <div class="col-6">
              <q-select
                filled
                v-model="siteModel"
                label="สถานที่"
                :options="[
                  { label: 'โรงบาลบอบ้า', value: 1 },
                  { label: 'โรงบาลดล', value: 2 },
                  { label: 'โรงบาลไก่ทอด', value: 3 },
                  { label: 'โรงบาลไม่ไหวแล้ว', value: 4 },
                ]"
                option-value="value"
                option-label="label"
                emit-value
                map-options
                dense
                class="q-mb-md"
                :error="!!siteError"
                :error-message="siteError"
              />
            </div>
          </div>

          <div class="row q-mb-md">
            <div class="col-2 text-left q-pr-md" style="display: flex; align-items: center">
              <label style="font-size: large">อาคาร</label>
            </div>
            <div class="col-6">
              <q-select
                filled
                v-model="buildingModel"
                label="อาคาร"
                :options="[
                  { label: 'อาคาร 1', value: 1 },
                  { label: 'อาคาร 2', value: 2 },
                  { label: 'อาคาร 3', value: 3 },
                  { label: 'อาคาร 4', value: 4 },
                ]"
                option-value="value"
                option-label="label"
                emit-value
                map-options
                dense
                class="q-mb-md"
                :error="!!buildingError"
                :error-message="buildingError"
              />
            </div>
          </div>

          <!-- <div class="row q-mb-md">
            <div class="col-2 text-left q-pr-md" style="display: flex; align-items: center">
              <label style="font-size: large">เลขห้อง</label>
            </div>
            <div class="col-6">
              <q-select
                filled
                v-model="roomModel"
                label="เลือกเลขห้อง"
                :options="roomOptions"
                option-value="id"
                option-label="name"
                emit-value
                map-options
                dense
                :error="!!roomError"
                :error-message="roomError"
              />
            </div>
          </div> -->
<!-- 
          <div class="row q-mb-md">
            <div class="col-2 text-left q-pr-md" style="display: flex; align-items: center">
              <label style="font-size: large">เลขเตียง</label>
            </div> -->
            <!-- <div class="col-6">
              <q-select
                filled
                v-model="bedModel"
                label="เลือกเลขเตียง"
                :options="bedOptions"
                option-value="id"
                option-label="name"
                emit-value
                map-options
                dense
                :error="!!bedError"
                :error-message="bedError"
              />
            </div> -->
          </div>



        <div class="col-4 flex flex-left">
          <q-card bordered class="upload-container">
            <q-file
              ref="fileInput"
              v-model="file"
              accept="image/*"
              class="upload-box"
              dense
              outlined
              max-file-size="204800"
              @update:model-value="handleFileChange"
            />
            <q-icon
              v-if="!previewUrl"
              name="add"
              class="upload-icon"
              @click.stop="triggerUpload"
            />
            <div class="image-container" v-if="previewUrl">
              <q-img
                :src="(previewUrl) || undefined"
                class="preview-img"
                @click.stop="triggerUpload"
              />
              <div class="hover-overlay" @click="triggerUpload">
                <q-icon name="edit" class="edit-icon" />
              </div>
            </div>
          </q-card>


        </div>
      </div>
      <!-- ปุ่มกด -->
      <div class="row justify-end q-mt-md">
        <q-btn label="บันทึก" type="submit" color="primary" class="q-mr-sm" />
        <q-btn label="ยกเลิก" @click="cancelForm" color="grey" flat />
      </div>
    </q-form>
  </q-page>
</template>

<script setup lang="ts">
import { QFile } from 'quasar'
import { useImagePatientStore } from 'src/stores/patientStore/ImagePatientStore'
import { useRouter, useRoute } from 'vue-router'
import { computed, onMounted, ref, onUnmounted } from 'vue'
import { type User} from 'src/models'
import { useDialogStore } from 'stores/dialogStore/dialogStore'
import { useUserStore } from 'stores/userStore/userStore'
const userStore = useUserStore()
const imagePatientStore = useImagePatientStore()
const dialogStore = useDialogStore()
const router = useRouter()
const route = useRoute()
const isEditMode = computed(() => !!route.params.id)
const sexError = ref('')
const rolesError = ref('')
const roomError = ref('')
const bedError = ref('')
const departmentError = ref('')
const siteError = ref('')
const buildingError= ref('')
const fileInput = ref<InstanceType<typeof QFile> | null>(null)
const previewUrl = ref<string | null>(null)
const file = ref<File | null>(null)
const UserId = ref<number | null>(null)
const email = ref('')
const line = ref('')


const triggerUpload = () => {
  if (!fileInput.value || !fileInput.value.$el) return
  fileInput.value.$el.click()
}

const uploadedImage = ref('')

//ref model
const UserFormData = ref<User | null>(null)

//load data Edit Mode or Create Mode
onMounted(async () => {
  if (isEditMode.value) {
    UserId.value = Number(route.params.id)
    await userStore.getUserById(UserId.value)
    if (userStore.userData) {
      UserFormData.value = { ...userStore.userData }
      uploadedImage.value =''
    }
  } else {
    UserFormData.value = await userStore.getEmptyUser()
  }
})

onUnmounted(async () => {
  await imagePatientStore.deleteTempImage()
})

const rolesModel = computed({
  get: () => UserFormData.value?.role_id ?? null,
  set: (value: number) => {
    if (UserFormData.value) {
      UserFormData.value.role_id = value
    }
  },
})

const buildingModel = computed({
  get: () => UserFormData.value?.build_id ?? null,
  set: (value: number) => {
    if (UserFormData.value) {
      UserFormData.value.build_id = value
    }
  },
})

const siteModel = computed({
  get: () => UserFormData.value?.sites_id ?? null,
  set: (value: number) => {
    if (UserFormData.value) {
      UserFormData.value.sites_id = value
    }
  },
})

//เปลี่ยนค่า Date => String => Date

const departmentModel = computed({
  get: () => UserFormData.value?.floor_id ?? null,
  set: (value: number | null) => {
    if (UserFormData.value) {
      UserFormData.value.floor_id = value
    }
  },
})


const submitForm = async () => {
  if (!UserFormData.value) return

  // Reset error messages
  sexError.value = ''
  rolesError.value = ''
  roomError.value = ''
  bedError.value = ''
  departmentError.value = ''

  let hasError = false

  if (!rolesModel.value) {
    rolesError.value = 'กรุณาเลือกตำแหน่ง'
    hasError = true
  }
    if (!departmentModel.value) {
    departmentError.value = 'กรุณาเลือกแผนก'
    hasError = true
  }
  // if (!roomModel.value) {
  //   roomError.value = 'กรุณาเลือกห้อง'
  //   hasError = true
  // }
  // if (!bedModel.value) {
  //   bedError.value = 'กรุณาเลือกเตียง'
  //   hasError = true
  // }

  if (hasError) return

  try {
    // let UserId: number | null = null
    if (isEditMode.value) {
      await userStore.updateUser(UserFormData.value.id, UserFormData.value)
      // UserId = UserFormData.value.id
    } else {
          await userStore.createUser(UserFormData.value)
      // if (newUser && newUser.id) {
      //   UserId = newUser.id
      // } else {
      //   console.error('❌ Error: createPatient() ไม่คืนค่า')
      // }
    }

    // if (UserId && file.value) {
    //   const finalImageUrl = await imagePatientStore.uploadImage(file.value, UserId)
    //   if (finalImageUrl) {
    //     UserFormData.value.image = finalImageUrl
    //   }
    // }

    router.go(-1)
    await dialogStore.openDialog('บันทึกข้อมูลผู้ป่วยสำเร็จ', 'confirm')
  } catch (error) {
    console.error('❌ Error submitting form:', error)
  }
}

const handleFileChange = (newFile: File | null) => {
  if (newFile) {
    previewUrl.value = URL.createObjectURL(newFile)
    file.value = newFile
  } else {
    previewUrl.value = null
    file.value = null
  }
}

const cancelForm = async () => {
  await imagePatientStore.deleteTempImage()
  router.go(-1)
}

// const patientImageUrl = computed(() => {
//   return patientFormData.value?.image ? `${patientFormData.value.image}` : undefined
// })
</script>
<style scoped>
.upload-container {
  width: 300px;
  height: 300px;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  cursor: pointer;
  overflow: hidden;
  border-radius: 8px;
  background-color: #f0f0f0;
}

.upload-box {
  width: 100%;
  height: 100%;
  position: absolute;
  opacity: 0;
  cursor: pointer;
}

/* 🔹 ไอคอน `+` ตอนยังไม่มีรูป */
.upload-icon {
  font-size: 80px;
  color: gray;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  opacity: 0.6;
  z-index: 2;
  cursor: pointer;
}

/* 🔹 กรอบรูป */
.image-container {
  width: 100%;
  height: 100%;
  position: relative;
}

/* 🔹 รูปภาพที่อัปโหลด */
.preview-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
}

/* 🔹 ฟิลเตอร์สีเทาและไอคอนดินสอ */
.hover-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.3);
  /* ✅ สีเทา */
  display: flex;
  justify-content: center;
  align-items: center;
  opacity: 0;
  transition: opacity 0.3s ease-in-out;
  border-radius: 8px;
}

.image-container:hover .hover-overlay {
  opacity: 1;
  /* ✅ แสดงเมื่อ Hover */
}

/* 🔹 ไอคอนดินสอ */
.edit-icon {
  font-size: 48px;
  color: white;
  cursor: pointer;
}
</style>
