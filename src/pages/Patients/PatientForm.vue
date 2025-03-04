<template>
  <q-page padding>
    <h3 class="text-h5" style="font-size: x-large">ข้อมูลผู้ป่วย</h3>
    <q-separator class="q-mb-md" />

    <q-form @submit="submitForm">
      <div class="row q-col-gutter-md">
        <!-- ส่วนข้อมูลผู้ป่วย -->
        <div class="col-6">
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
                v-if="patientData"
                v-model="patientData.name"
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
                size="lg"
                v-if="patientData"
                v-model="patientData.sex"
                :options="[
                  { label: 'หญิง', value: 'F' },
                  { label: 'ชาย', value: 'M' },
                ]"
                inline
                dense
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
                v-if="patientData"
                v-model="patientData.departmentID"
                :options="department"
                option-value="value"
                option-label="label"
                emit-value
                map-options
                :error="!!departmentError"
                :error-message="departmentError"
                dense
              />
            </div>
          </div>

          <div class="row q-mb-md">
            <div class="col-2 text-left q-pr-md" style="display: flex; align-items: center">
              <label style="font-size: large">เลขห้อง</label>
            </div>
            <div class="col-6">
              <q-input
                filled
                v-if="patientData"
                lazy-rules
                :rules="[(val) => !!val || 'กรุณาใส่เลขห้อง']"
                v-model="patientData.roomID"
                dense
              />
            </div>
          </div>

          <div class="row q-mb-md">
            <div class="col-2 text-left q-pr-md" style="display: flex; align-items: center">
              <label style="font-size: large">เลขเตียง</label>
            </div>
            <div class="col-6">
              <q-input
                filled
                v-if="patientData"
                lazy-rules
                :rules="[(val) => !!val || 'กรุณาใส่เลขเตียง']"
                v-model="patientData.bedID"
                dense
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
          <div class="col-2 flex flex-center">
            <q-card bordered class="q-pa-md">
              <q-uploader
                url="https://example.com/upload"
                label="อัพโหลดรูปภาพ"
                accept=".jpg, .png"
              />
            </q-card>
          </div>

          <!-- หมายเหตุ textarea -->

          <div class="row q-mb-md">
            <div class="col-6 text-left q-pr-md" style="display: flex; align-items: center">
              <label style="font-size: large">หมายเหตุ (ถ้ามี)</label>
            </div>
            <div class="col-12">
              <q-input
                filled
                v-if="patientData"
                v-model="patientData.remark"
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

      // ตรวจสอบเมื่อไม่มีการเลือกเพศ
      if (!patientData.value?.sex) {
        console.log(sexError.value) // ตรวจสอบค่า sexError
        sexError.value = 'กรุณาเลือกเพศโดยกำเนิด'
        console.error('❌ กรุณาเลือกเพศโดยกำเนิด')

        return
      }
      sexError.value = '' // ล้าง error message เมื่อเลือกเพศแล้ว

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
