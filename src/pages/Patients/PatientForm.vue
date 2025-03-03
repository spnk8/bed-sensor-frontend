<template>
  <q-page padding>
    <h5 class="text-h5">{{ isEditMode ? 'แก้ไขข้อมูลผู้ป่วย' : 'เพิ่มข้อมูลผู้ป่วย' }}</h5>
    <q-separator class="q-mb-md" />

    <q-form @submit="submitForm">
      <div class="row q-col-gutter-md">
        <div class="col-8" v-if="patientData">
          <q-input
            filled
            v-model="patientData.name"
            label="ชื่อ"
            class="q-mb-md"
            lazy-rules
            :rules="[(val) => !!val || 'กรุณาใส่ชื่อนาม-สกุล']"
          />

          <q-field
            label="เพศโดยกำเนิด"
            class="q-mb-md"
            :error="!!sexError"
            :error-message="sexError"
          >
            <q-option-group
              v-model="patientData.sex"
              :options="[
                { label: 'หญิง', value: 'F' },
                { label: 'ชาย', value: 'M' },
              ]"
              type="radio"
              size="lg"
              inline
            />
          </q-field>

          <q-input
            filled
            v-model="birthDateModel"
            label="วันเดือนปีเกิด"
            type="date"
            class="q-mb-md"
          />
          <q-select
            filled
            v-model="patientData.departmentID"
            label="แผนก"
            :options="department"
            option-value="value"
            option-label="label"
            emit-value
            map-options
            class="q-mb-md"
            :error="!!departmentError"
            :error-message="departmentError"
          />
          <q-input
            filled
            v-model="patientData.roomID"
            label="เลขห้อง"
            class="q-mb-md"
            lazy-rules
            :rules="[(val) => !!val || 'กรุณาใส่เลขห้อง']"
          />
          <q-input
            filled
            v-model="patientData.bedID"
            label="เลขเตียง"
            class="q-mb-md"
            lazy-rules
            :rules="[(val) => !!val || 'กรุณาใส่เลขเตียง']"
          />
          <q-input
            filled
            v-model="patientData.telFam"
            label="เบอร์ติดต่อญาติ"
            class="q-mb-md"
            lazy-rules
            :rules="[(val) => !!val || 'กรุณาใส่เบอร์ติดต่อญาติ']"
          />
          <q-input filled v-model="patientData.remark" label="หมายเหตุ (ถ้ามี)" class="q-mb-md" />
          <q-input
            filled
            v-model="admitDateModel"
            label="วันที่เข้ารักษา"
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
        <q-btn
          :label="isEditMode ? 'อัปเดตข้อมูล' : 'บันทึก'"
          type="submit"
          color="primary"
          class="q-mr-sm"
        />
        <q-btn label="ยกเลิก" @click="cancelForm" color="grey" flat />
      </div>
    </q-form>
  </q-page>
</template>

<script lang="ts">
import { usePatientStore } from 'src/stores/patientStore/patientStore'
import { useRouter, useRoute } from 'vue-router'
import { ref, onMounted, computed } from 'vue'
import { type Patient } from 'src/models'

export default {
  setup() {
    const patientStore = usePatientStore()
    const router = useRouter()
    const route = useRoute()
    const isEditMode = computed(() => !!route.params.id)

    const department = ref([
      { label: 'อายุรกรรม', value: 1 },
      { label: 'ศัลยกรรม', value: 2 },
      { label: 'กุมารเวชศาสตร์', value: 3 },
      { label: 'สูตินรีเวช', value: 4 },
    ])

    const patientData = ref<Patient | null>(null)

    //formatDate
    function formatDate(date?: Date | null): string {
      if (!date) return ''

      const parsedDate = new Date(date)
      if (isNaN(parsedDate.getTime())) return ''

      return parsedDate.toISOString().slice(0, 10)
    }

    const birthDateModel = computed({
      get: () => formatDate(patientData.value?.birthDate) || '',
      set: (value) => {
        if (patientData.value) {
          patientData.value.birthDate = value ? new Date(value) : new Date()
        }
      },
    })

    const admitDateModel = computed({
      get: () => formatDate(patientData.value?.admitDate) || '',
      set: (value) => {
        if (patientData.value) {
          patientData.value.admitDate = value ? new Date(value) : new Date()
        }
      },
    })

    // check Edit or Create
    onMounted(async () => {
      if (isEditMode.value) {
        await patientStore.fetchPatientById(Number(route.params.id))
        patientData.value = patientStore.patientData
          ? { ...patientStore.patientData }
          : await patientStore.getEmptyPatient()
      } else {
        patientData.value = await patientStore.getEmptyPatient()
      }
    })

    const sexError = ref('')

    const departmentError = ref('')

    const submitForm = async () => {
      if (!patientData.value) {
        console.error('❌ patientData.value เป็น null หรือ undefined!')
        return
      }

      const newId = isEditMode.value ? patientData.value.id : await patientStore.getLastPatientId()

      const payload: Patient = {
        id: newId,
        name: patientData.value.name || '',
        sex: patientData.value.sex ?? null,
        birthDate: birthDateModel.value ? new Date(birthDateModel.value) : new Date(),
        admitDate: admitDateModel.value ? new Date(admitDateModel.value) : new Date(),
        departmentID: patientData.value.departmentID ?? null,
        roomID: patientData.value.roomID ?? null,
        bedID: patientData.value.bedID ?? null,
        telFam: patientData.value.telFam || '',
        remark: patientData.value.remark ?? null,
        condition: patientData.value.condition ?? 1,
        oxygen: patientData.value.oxygen ?? 90,
        heartRate: patientData.value.heartRate ?? 70,
        status: patientData.value.status ?? 0,
        image: patientData.value.image || '',
        created_date: new Date(),
        updated_date: new Date(),
      }

      if (!patientData.value?.sex) {
        console.error('❌ กรุณาเลือกเพศโดยกำเนิด')
        sexError.value = 'กรุณาเลือกเพศโดยกำเนิด'
        return
      }
      sexError.value = '' // ล้าง error message

      if (!patientData.value?.departmentID) {
        console.error('❌ กรุณาเลือกแผนก')
        departmentError.value = 'กรุณาเลือกแผนก'
        return
      }
      departmentError.value = '' // ล้าง error ถ้าเลือกแล้ว

      if (isEditMode.value) {
        await patientStore.updatePatient(payload.id, payload)
      } else {
        await patientStore.createPatient(payload)
      }

      await router.push('/patients-page')
    }

    const cancelForm = async () => {
      await router.push('/patients-page')
    }

    return {
      patientData,
      birthDateModel,
      admitDateModel,
      submitForm,
      cancelForm,
      department,
      isEditMode,
      sexError,
      departmentError,
    }
  },
}
</script>
