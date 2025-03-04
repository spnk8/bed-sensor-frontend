<template>
  <q-page padding>
    <h5 class="text-h5">{{ isEditMode ? 'แก้ไขข้อมูลผู้ป่วย' : 'เพิ่มข้อมูลผู้ป่วย' }}</h5>
    <q-separator class="q-mb-md" />

    <q-form @submit="submitForm">
      <div class="row q-col-gutter-md">
        <div class="col-8" v-if="patientFormData">
          <q-input filled v-model="patientFormData.name" label="ชื่อ" class="q-mb-md" lazy-rules
            :rules="[(val) => !!val || 'กรุณาใส่ชื่อ-นามสกุล']" />

          <q-field label="เพศโดยกำเนิด" class="q-mb-md" :error="!!sexError" :error-message="sexError">
            <q-option-group v-model="sexModel" :options="[
              { label: 'หญิง', value: 'F' },
              { label: 'ชาย', value: 'M' },
            ]" type="radio" size="lg" inline />
          </q-field>

          <q-input filled v-model="birthDateModel" label="วันเดือนปีเกิด" type="date" class="q-mb-md" />
          <q-select filled v-model="departmentModel" label="แผนก" :options="[
            { label: 'อายุรกรรม', value: 1 },
            { label: 'ศัลยกรรม', value: 2 },
            { label: 'กุมารเวชศาสตร์', value: 3 },
            { label: 'สูตินรีเวช', value: 4 }
          ]" option-value="value" option-label="label" emit-value map-options class="q-mb-md"
            :error="!!departmentError" :error-message="departmentError" />
          <q-input filled v-model="patientFormData.roomID" label="เลขห้อง" class="q-mb-md" lazy-rules
            :rules="[(val) => !!val || 'กรุณาใส่เลขห้อง']" />
          <q-input filled v-model="patientFormData.bedID" label="เลขเตียง" class="q-mb-md" lazy-rules
            :rules="[(val) => !!val || 'กรุณาใส่เลขเตียง']" />
          <q-input filled v-model="patientFormData.telFam" label="เบอร์ติดต่อญาติ" class="q-mb-md" lazy-rules
            :rules="[(val) => !!val || 'กรุณาใส่เบอร์ติดต่อญาติ']" />
          <q-input filled v-model="patientFormData.remark" label="หมายเหตุ (ถ้ามี)" class="q-mb-md" />
          <q-input filled v-model="admitDateModel" label="วันที่เข้ารักษา" type="date" class="q-mb-md" />
        </div>

        <div class="col-4 flex flex-center">
          <q-card bordered class="q-pa-md">
            <q-uploader url="https://example.com/upload" label="อัพโหลดรูปภาพ" accept=".jpg, .png" />
          </q-card>
        </div>
      </div>

      <div class="row justify-end q-mt-md">
        <q-btn :label="isEditMode ? 'อัปเดตข้อมูล' : 'บันทึก'" type="submit" color="primary" class="q-mr-sm" />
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


const patientStore = usePatientStore()
const router = useRouter()
const route = useRoute()
const isEditMode = computed(() => !!route.params.id)

const sexError = ref('')
const departmentError = ref('')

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


const sexModel = computed({
  get: () => patientFormData.value?.sex ?? null,
  set: (value) => {
    if (patientFormData.value) {
      patientFormData.value.sex = value
    }
  }
})

const departmentModel = computed({
  get: () => patientFormData.value?.departmentID ?? null,
  set: (value: number | null) => {
    if (patientFormData.value) {
      patientFormData.value.departmentID = value
    }
  }
})



//เปลี่ยนค่า Date => String => Date
const birthDateModel = computed({
  get: () => patientFormData.value?.birthDate ? new Date(patientFormData.value.birthDate).toISOString().split('T')[0] : '',
  set: (value) => {
    if (patientFormData.value) {
      patientFormData.value.birthDate = value ? new Date(value) : null
    }
  }
})

const admitDateModel = computed({
  get: () => patientFormData.value?.admitDate ? new Date(patientFormData.value.admitDate).toISOString().split('T')[0] : '',
  set: (value) => {
    if (patientFormData.value) {
      patientFormData.value.admitDate = value ? new Date(value) : null
    }
  }
})

const submitForm = async () => {
  if (!patientFormData.value) return

  if (isEditMode.value) {
    await patientStore.updatePatient(patientFormData.value.id, patientFormData.value)
  } else {
    await patientStore.createPatient(patientFormData.value)
  }

  router.go(-1)
}

</script>
