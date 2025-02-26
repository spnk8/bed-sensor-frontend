<template>
  <q-page padding>
    <h5 class="text-h5">แก้ไขข้อมูลผู้ป่วย</h5>
    <q-separator class="q-mb-md" />

    <q-form @submit="submitForm">
      <div class="row q-col-gutter-md">
        <div class="col-8">
          <q-input filled v-model="form.patientForm.name" label="ชื่อ" class="q-mb-md" />
          <q-field label="เพศโดยกำเนิด" class="q-mb-md">
            <q-option-group
              v-model="form.patientForm.gender"
              :options="[
                { label: 'หญิง', value: 'female' },
                { label: 'ชาย', value: 'male' },
              ]"
              type="radio"
              inline
            />
          </q-field>
          <q-input
            filled
            v-model="form.patientForm.birthDate"
            label="วันเดือนปีเกิด"
            type="date"
            class="q-mb-md"
          />
          <q-select
            filled
            v-model="form.patientForm.department"
            label="แผนก"
            :options="department"
            class="q-mb-md"
          />
          <q-input filled v-model="form.patientForm.roomNumber" label="เลขห้อง" class="q-mb-md" />
          <q-input filled v-model="form.patientForm.bedNumber" label="เลขเตียง" class="q-mb-md" />
          <q-input
            filled
            v-model="form.patientForm.chronicDisease"
            label="โรคประจำตัว (ถ้ามี)"
            class="q-mb-md"
          />
          <q-input
            filled
            v-model="form.patientForm.note"
            label="หมายเหตุ (ถ้ามี)"
            class="q-mb-md"
          />
          <q-input
            filled
            v-model="form.patientForm.admissionDate"
            label="วันที่เข้ารักษา"
            type="date"
            class="q-mb-md"
          />
        </div>
      </div>

      <div class="row justify-end q-mt-md">
        <q-btn label="บันทึก" type="submit" color="primary" class="q-mr-sm" />
        <q-btn label="ยกเลิก" @click="cancelForm" color="grey" flat />
      </div>
    </q-form>
  </q-page>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { onMounted, ref } from 'vue'
import { useFormStore } from 'stores/formStore/formStore'

// ใช้ store เก็บฟอร์ม
const form = useFormStore()
const route = useRoute()
const router = useRouter()

const department = ref([
  { label: 'อายุรกรรม', value: 'อายุรกรรม' },
  { label: 'ศัลยกรรม', value: 'ศัลยกรรม' },
  { label: 'กุมารเวชศาสตร์', value: 'กุมารเวชศาสตร์' },
  { label: 'สูตินรีเวช', value: 'สูตินรีเวช' },
])

// โหลดข้อมูลผู้ป่วยจาก ID
onMounted(async () => {
  const patientId = route.params.id

  // สมมติวดึงข้อมูลจาก API
  const response = await fetch(`https://api.example.com/patients/${patientId}`)
  const data = await response.json()

  // อัปเดตฟอร์มด้วยข้อมูลที่ดึงมา
  form.patientForm = data
})

// ฟังก์ชันบันทึกข้อมูล
const submitForm = async () => {
  console.log('อัปเดตข้อมูล:', form.patientForm)
  // 🔹 ส่งข้อมูลไปอัปเดตที่ API ได้ที่นี่
  await router.push('/patients-page')
}

// ฟังก์ชันยกเลิก
const cancelForm = async () => {
  await router.push('/patients-page')
}
</script>
