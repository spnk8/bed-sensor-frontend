<template>
  <q-page padding>
    <h3 class="text-h5" style="font-size: x-large">ข้อมูลผู้ป่วย</h3>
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
                v-if="patientFormData"
                v-model="patientFormData.name"
                lazy-rules
                :rules="[(val) => !!val || 'กรุณาใส่ชื่อ-นามสกุล']"
                dense
              />
            </div>
          </div>

          <div class="row q-mb-md">
            <div class="col-2 text-left q-pr-md" style="display: flex; align-items: center">
              <label style="font-size: large">เพศโดยกำเนิด</label>
            </div>
            <div class="col-8">
              <q-option-group
                v-model="sexModel"
                :options="[
                  { label: 'หญิง', value: 'F' },
                  { label: 'ชาย', value: 'M' },
                ]"
                type="radio"
                size="lg"
                inline
                :error="!!sexError"
                :error-message="sexError"
              />
            </div>
          </div>

          <div class="row q-mb-md">
            <div class="col-2 text-left q-pr-md" style="display: flex; align-items: center">
              <label style="font-size: large">วันเดือนปีเกิด</label>
            </div>
            <div class="col-6">
              <q-input filled v-model="birthDateModel" type="date" dense />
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
          </div>

          <div class="row q-mb-md">
            <div class="col-2 text-left q-pr-md" style="display: flex; align-items: center">
              <label style="font-size: large">เลขเตียง</label>
            </div>
            <div class="col-6">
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
            </div>
          </div>

          <div class="row q-mb-md">
            <div class="col-2 text-left q-pr-md" style="display: flex; align-items: center">
              <label style="font-size: large">วันที่เข้ารักษา</label>
            </div>
            <div class="col-6">
              <q-input filled v-model="admitDateModel" type="date" dense />
            </div>
          </div>
        </div>

        <!-- ส่วนอัปโหลดรูป -->
        <div class="col-4 flex flex-left">
          <div class="col-2 flex flex-right">
            <q-card bordered class="q-pa-md">
              <q-uploader
                url="http://localhost:3000/patient/upload"
                label="อัพโหลดรูปภาพ"
                accept=".jpg, .png"
                color="primary"
                text-color="white"
                no-throttle
                :multiple="false"
                :max-files="1"
                field-name="image"
              />
            </q-card>
          </div>

          <div v-if="uploadedImage">
            <img :src="'http://localhost:3000' + uploadedImage" alt="Uploaded Image" />
          </div>

          <!-- หมายเหตุ textarea -->

          <div class="row q-mb-md">
            <div
              class="col-6 text-left q-pr-md flex flex-left"
              style="display: flex; justify-content: left; align-items: center"
            >
              <label style="font-size: large">หมายเหตุ (ถ้ามี)</label>
            </div>
            <div class="col-12">
              <q-input
                filled
                v-if="patientFormData"
                v-model="patientFormData.remark"
                type="textarea"
                dense
              />
            </div>
          </div>
        </div>
      </div>

      <!-- ปุ่มกด -->
      <div class="row justify-end q-mt-md">
        <q-btn label="บันทึก" type="submit" color="primary" class="q-mr-sm" />
        <q-btn label="ยกเลิก" @click="router.go(-1)" color="grey" flat />
      </div>
    </q-form>
  </q-page>
</template>

<script setup lang="ts">
import { usePatientStore } from 'src/stores/patientStore/patientStore'
import { useRouter, useRoute } from 'vue-router'
import { computed, onMounted, ref } from 'vue'
import { type Patient } from 'src/models'
import { useDialogStore } from 'stores/dialogStore/dialogStore'

const patientStore = usePatientStore()
const dialogStore = useDialogStore()
const router = useRouter()
const route = useRoute()
const isEditMode = computed(() => !!route.params.id)
const sexError = ref('')
const departmentError = ref('')
const roomError = ref('')
const bedError = ref('')

const sexModel = computed({
  get: () => patientFormData.value?.sex ?? null,
  set: (value) => {
    if (patientFormData.value) {
      patientFormData.value.sex = value
    }
  },
})

// ตัวเลือกห้องและเตียง
const roomOptions = ref<{ id: number; name: string }[]>([])
const bedOptions = ref<{ id: number; name: string }[]>([])

const roomModel = computed({
  get: () => (patientFormData.value ? patientFormData.value.roomID : null),
  set: (value) => {
    if (patientFormData.value) {
      patientFormData.value.roomID = value
    }
  },
})

const bedModel = computed({
  get: () => (patientFormData.value ? patientFormData.value.bedID : null),
  set: (value) => {
    if (patientFormData.value) {
      patientFormData.value.bedID = value
    }
  },
})

// โหลดข้อมูลห้องและเตียง
onMounted(() => {
  roomOptions.value = fetchRoomOptions()
  bedOptions.value = fetchBedOptions()
})

// ฟังก์ชันจำลองการดึงข้อมูลจาก API
const fetchRoomOptions = () => {
  return [
    { id: 101, name: '101' },
    { id: 102, name: '102' },
    { id: 103, name: '103' },
  ]
}

const fetchBedOptions = () => {
  return [
    { id: 1, name: 'เตียง 1' },
    { id: 2, name: 'เตียง 2' },
    { id: 3, name: 'เตียง 3' },
  ]
}

const uploadedImage = ref('')

//ref model
const patientFormData = ref<Patient | null>(null)

//load data Edit Mode or Create Mode
onMounted(async () => {
  if (isEditMode.value) {
    const patientId = Number(route.params.id)
    await patientStore.fetchPatientById(patientId)

    if (patientStore.patientData) {
      patientFormData.value = { ...patientStore.patientData }
    }
  } else {
    patientFormData.value = await patientStore.getEmptyPatient()
  }
})

const departmentModel = computed({
  get: () => patientFormData.value?.departmentID ?? null,
  set: (value: number | null) => {
    if (patientFormData.value) {
      patientFormData.value.departmentID = value
    }
  },
})

//เปลี่ยนค่า Date => String => Date
const birthDateModel = computed({
  get: () =>
    patientFormData.value?.birthDate
      ? new Date(patientFormData.value.birthDate).toISOString().split('T')[0]
      : '',
  set: (value) => {
    if (patientFormData.value) {
      patientFormData.value.birthDate = value ? new Date(value) : null
    }
  },
})

const admitDateModel = computed({
  get: () =>
    patientFormData.value?.admitDate
      ? new Date(patientFormData.value.admitDate).toISOString().split('T')[0]
      : '',
  set: (value) => {
    if (patientFormData.value) {
      patientFormData.value.admitDate = value ? new Date(value) : null
    }
  },
})

const submitForm = async () => {
  if (!patientFormData.value) return

  // Reset error messages
  sexError.value = ''
  departmentError.value = ''
  roomError.value = ''
  bedError.value = ''

  let hasError = false

  if (!sexModel.value) {
    sexError.value = 'กรุณาเลือกเพศโดยกำเนิด'
    hasError = true
  }
  if (!departmentModel.value) {
    departmentError.value = 'กรุณาเลือกแผนก'
    hasError = true
  }
  if (!roomModel.value) {
    roomError.value = 'กรุณาเลือกห้อง'
    hasError = true
  }
  if (!bedModel.value) {
    bedError.value = 'กรุณาเลือกเตียง'
    hasError = true
  }

  // ถ้ามีข้อผิดพลาด ไม่ให้ทำการ submit
  if (hasError) {
    return
  }

  try {
    if (isEditMode.value) {
      await patientStore.updatePatient(patientFormData.value.id, patientFormData.value)
    } else {
      await patientStore.createPatient(patientFormData.value)
    }
    router.go(-1)
    await dialogStore.openDialog('บันทึกข้อมูลผู้ป่วยสำเร็จ', 'confirm')
  } catch (error) {
    console.error('Error submitting form:', error)
  }
}
</script>
