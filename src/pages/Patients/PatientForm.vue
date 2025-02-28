<template>
  <q-page padding>
    <h5 class="text-h5">{{ isEditMode ? "แก้ไขข้อมูลผู้ป่วย" : "เพิ่มข้อมูลผู้ป่วย" }}</h5>
    <q-separator class="q-mb-md" />

    <q-form @submit="submitForm">
      <div class="row q-col-gutter-md">
        <div class="col-8" v-if="patientData">
          <q-input filled v-model="patientData.name" label="ชื่อ" class="q-mb-md" />

          <q-field label="เพศโดยกำเนิด" class="q-mb-md">
            <q-option-group v-model="patientData.sex"
              :options="[{ label: 'หญิง', value: 'F' }, { label: 'ชาย', value: 'M' }]" type="radio" size="lg" inline />
          </q-field>

          <q-input filled v-model="birthDateModel" label="วันเดือนปีเกิด" type="date" class="q-mb-md" />
          <q-select filled v-model="patientData.departmentID" label="แผนก" :options="department" option-value="value"
            option-label="label" emit-value map-options class="q-mb-md" />
          <q-input filled v-model="patientData.roomID" label="เลขห้อง" class="q-mb-md" />
          <q-input filled v-model="patientData.bedID" label="เลขเตียง" class="q-mb-md" />
          <q-input filled v-model="patientData.telFam" label="เบอร์ติดต่อญาติ" class="q-mb-md" />
          <q-input filled v-model="patientData.remark" label="หมายเหตุ (ถ้ามี)" class="q-mb-md" />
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
      if (!date) return '';

      const parsedDate = new Date(date);
      if (isNaN(parsedDate.getTime())) return '';

      return parsedDate.toISOString().slice(0, 10);
    }



    const birthDateModel = computed({
      get: () => formatDate(patientData.value?.birthDate) || '',
      set: (value) => {
        if (patientData.value) {
          patientData.value.birthDate = value ? new Date(value) : new Date();
        }
      }
    });

    const admitDateModel = computed({
      get: () => formatDate(patientData.value?.admitDate) || '',
      set: (value) => {
        if (patientData.value) {
          patientData.value.admitDate = value ? new Date(value) : new Date();
        }
      }
    });

    // check Edit or Create
    onMounted(async () => {
      if (isEditMode.value) {
        await patientStore.fetchPatientById(Number(route.params.id))
        patientData.value = patientStore.patientData ? { ...patientStore.patientData } : await patientStore.getEmptyPatient()
      } else {
        patientData.value = await patientStore.getEmptyPatient()
      }
    });

    const submitForm = async () => {
      if (!patientData.value) {
        console.error('patientData.value เป็น null หรือ undefined!');
        return;
      }

      //payload
      const payload: Patient = {
        ...patientData.value,
        birthDate: birthDateModel.value ? new Date(birthDateModel.value) : new Date(),
        admitDate: admitDateModel.value ? new Date(admitDateModel.value) : new Date()
      };

      if (isEditMode.value) {
        await patientStore.updatePatient(payload);
      } else {
        await patientStore.createPatient(payload);
      }
      await router.push('/patients-page');
    };

    const cancelForm = async () => {
      await router.push('/patients-page');
    };

    return {
      patientData,
      birthDateModel,
      admitDateModel,
      submitForm,
      cancelForm,
      department,
      isEditMode
    };
  },
}
</script>
