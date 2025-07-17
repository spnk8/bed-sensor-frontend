<template>
  <q-page class="q-pa-md bg-page" style="overflow: hidden; font-family: 'Sarabun', sans-serif">
    <!-- Header -->
    <div class="row items-center q-mb-md">
      <div>
        <q-icon
          v-for="size in ['md']"
          :key="size"
          :size="size"
          name="info"
          class="text-h5 q-mr-sm"
          style="display: inline-block; vertical-align: middle"
        />
      </div>
      <q-toolbar-title class="form-title">เพิ่มสถานที่ (Site)</q-toolbar-title>
    </div>
    <q-separator />
    <br /><br />

    <q-form @submit.prevent="submitForm" class="form-full">
      <div class="row q-col-gutter-md">
        <!-- ด้านซ้าย: ฟอร์ม -->
        <div class="col-7">
          <div class="row q-mb-md">
            <div
              class="col-2 text-left q-pr-md"
              style="display: flex; justify-content: left; align-items: center"
            >
              <label style="font-size: large">ชื่อ</label>
            </div>
            <div class="col-9">
              <q-input
                filled
                v-model="form.sites_name"
                dense
                class="q-mb-md"
                lazy-rules
                :rules="[(val) => !!val || 'กรุณากรอกชื่อ']"
              />
            </div>
          </div>
          <div class="row q-mb-md">
            <div
              class="col-2 text-left q-pr-md"
              style="display: flex; justify-content: left; align-items: center"
            >
              <label style="font-size: large">ที่อยู่</label>
            </div>
            <div class="col-9">
              <q-input
                filled
                v-model="form.address"
                dense
                class="q-mb-md"
                lazy-rules
                :rules="[(val) => !!val || 'กรุณากรอกที่อยู่']"
              />
            </div>
          </div>
          <div class="row q-mb-md">
            <div
              class="col-2 text-left q-pr-md"
              style="display: flex; justify-content: left; align-items: center"
            >
              <label style="font-size: large">ละติจูด</label>
            </div>
            <div class="col-9">
              <q-input
                filled
                v-model="form.lat"
                type="number"
                dense
                class="q-mb-md"
                lazy-rules
                :rules="[
                  (val) => (val !== null && val !== '') || 'กรุณากรอกละติจูด',
                  (val) => (val >= -90 && val <= 90) || 'ละติจูดต้องอยู่ระหว่าง -90 ถึง 90',
                ]"
              />
            </div>
          </div>
          <div class="row q-mb-md">
            <div
              class="col-2 text-left q-pr-md"
              style="display: flex; justify-content: left; align-items: center"
            >
              <label style="font-size: large">ลองจิจูด</label>
            </div>
            <div class="col-9">
              <q-input
                filled
                v-model="form.lng"
                type="number"
                dense
                class="q-mb-md"
                lazy-rules
                :rules="[
                  (val) => (val !== null && val !== '') || 'กรุณากรอกลองจิจูด',
                  (val) => (val >= -180 && val <= 180) || 'ลองจิจูดต้องอยู่ระหว่าง -180 ถึง 180',
                ]"
              />
            </div>
          </div>
          <div class="row q-mb-md">
            <div
              class="col-2 text-left q-pr-md"
              style="display: flex; justify-content: left; align-items: center"
            >
              <label style="font-size: large">ประเภท</label>
            </div>
            <div class="col-9">
              <q-select
                v-model="form.sites_type_id"
                :options="siteStore.siteTypes"
                option-label="name"
                option-value="id"
                filled
                dense
                lazy-rules
                :rules="[(val) => !!val || 'กรุณาเลือกประเภท']"
              />
            </div>
          </div>
          <div class="row q-mb-md">
            <div
              class="col-2 text-left q-pr-md"
              style="display: flex; justify-content: left; align-items: center"
            >
              <label style="font-size: large">จังหวัด</label>
            </div>
            <div class="col-9">
              <q-select
                v-model="form.prov_id"
                :options="provinceStore.provinces"
                option-label="prov_name_th"
                option-value="id"
                filled
                dense
                lazy-rules
                :rules="[(val) => !!val || 'กรุณาเลือกจังหวัด']"
              />
            </div>
          </div>
        </div>

        <!-- ด้านขวา: upload image of site -->
        <!-- <div class="col-4 flex flex-left">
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
              v-if="!patientImageUrl && !previewUrl"
              name="add"
              class="upload-icon"
              @click.stop="triggerUpload"
            />
            <div class="image-container" v-if="previewUrl || patientImageUrl">
              <q-img
                :src="(previewUrl ?? patientImageUrl) || undefined"
                class="preview-img"
                @click.stop="triggerUpload"
              />
              <div class="hover-overlay" @click="triggerUpload">
                <q-icon name="edit" class="edit-icon" />
              </div>
            </div>
          </q-card>
        </div> -->
      </div>

      <!-- ปุ่ม -->
      <div class="row justify-end q-mt-md">
        <q-btn
          label="บันทึก"
          type="submit"
          class="q-mr-sm q-px-lg"
          style="background-color: #222d32; color: white"
        />
        <q-btn
          label="ยกเลิก"
          @click="cancelForm"
          color="white"
          class="black-border q-px-lg"
          text-color="black"
        />
      </div>
    </q-form>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useSiteStore } from 'src/stores/locationStore/siteStore'
import { useProvinceStore } from 'src/stores/locationStore/provinceStore'
import axios from 'axios'

const router = useRouter()
const siteStore = useSiteStore()
const provinceStore = useProvinceStore()

// ประกาศ interface ให้ถูกต้องตาม type ที่ใช้จริง
interface SiteType {
  id: number
  name: string
  remark?: string
}

interface Province {
  id: number
  prov_code: string
  prov_name: string
  prov_name_th: string
}

interface SiteForm {
  sites_name: string
  address: string
  lat: number | null
  lng: number | null
  sites_type_id: SiteType | null
  prov_id: Province | null
}

// ใส่ type ให้ form เพื่อให้ typescript เข้าใจ
const form = ref<SiteForm>({
  sites_name: '',
  address: '',
  lat: null,
  lng: null,
  sites_type_id: null,
  prov_id: null,
})

const cancelForm = () => {
  router.go(-1)
}

const submitForm = async () => {
  try {
    if (!form.value.sites_type_id?.id || !form.value.prov_id?.id) {
      alert('กรุณาเลือกประเภทสถานที่และจังหวัดให้ครบถ้วน')
      return
    }

    const payload = {
      ...form.value,
      sites_type_id: form.value.sites_type_id.id,
      prov_id: form.value.prov_id.id,
    }

    console.log('Submit Payload:', payload)

    await axios.post('http://localhost:3000/sites', payload)
    await router.push('/location-management')
  } catch (error) {
    console.error('Error submitting form:', error)
    alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล')
  }
}

onMounted(async () => {
  await siteStore.fetchSiteTypes()
  await provinceStore.fetchProvinces()
})
</script>

<style scoped>
.form-title {
  font-size: 2rem;
  font-family: 'Sarabun', 'Prompt', Arial, sans-serif;
}
.black-border {
  border: 1px solid black;
}
.btn-save {
  background-color: #222d32;
  color: white;
  font-size: 1.1rem;
}
.btn-cancel {
  background: white;
  border: 1.5px solid #222d32;
  color: #222d32;
  font-size: 1.1rem;
}
.page-no-scroll {
  overflow: hidden;
}
/* .bg-page {
  background: #f7f9fa;
  font-family: 'Sarabun', sans-serif;
} */
</style>
