<template>
  <q-page padding>
    <h5 class="text-h5">ข้อมูลผู้ป่วย</h5>
    <q-separator class="q-mb-md" />

    <q-form @submit="submitForm">
      <div class="row q-col-gutter-md">
        <div class="col-8">
          <q-input filled v-model="form.patientForm.name" label="ชื่อ" class="q-mb-md" />

          <q-field label="เพศโดยกำเนิด" class="q-mb-md">
            <q-option-group
              class="q-"
              v-model="form.patientForm.gender"
              :options="[
                { label: 'หญิง', value: 'female' },
                { label: 'ชาย', value: 'male' },
              ]"
              type="radio"
              size="lg"
              inline
            />
          </q-field>

          <q-input
            filled
            v-model="form.patientForm.birthDate"
            label="วันเดือนปีเกิด"
            mask="date"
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
            mask="date"
            type="date"
            class="q-mb-md"
          />
        </div>

        <div class="col-4 flex flex-center">
          <q-card bordered class="q-pa-md">
            <q-uploader
              url="https://example.com/upload"
              label="อัพโหลดรูปภาพ"
              accept=".jpg, .png"
            />
          </q-card>
        </div>
      </div>

      <div class="row justify-end q-mt-md">
        <q-btn label="บันทึก" type="submit" color="primary" class="q-mr-sm" />
        <q-btn label="ยกเลิก" @click="cancelForm" color="grey" flat />
      </div>
    </q-form>
  </q-page>
</template>

<script lang="ts">
import { useFormStore } from 'stores/formStore/formStore'
import { useRouter } from 'vue-router'
import { ref } from 'vue'
// import router from 'src/router'

export default {
  setup() {
    const form = useFormStore()
    const router = useRouter()

    const department = ref([
      { label: 'อายุรกรรม', value: 'อายุรกรรม' },
      { label: 'ศัลยกรรม', value: 'ศัลยกรรม' },
      { label: 'กุมารเวชศาสตร์', value: 'กุมารเวชศาสตร์' },
      { label: 'สูตินรีเวช', value: 'สูตินรีเวช' },
    ])

    const submitForm = async () => {
      console.log('บันทึกข้อมูล:', form.patientForm)
      form.resetForm()
      await router.push('/patients-page') //await
    }

    const cancelForm = async () => {
      form.resetForm()
      // console.log('Navigating to /patients-page...')
      await router.push('/patients-page')
    }

    return { form, submitForm, cancelForm, department }
  },
}
</script>
