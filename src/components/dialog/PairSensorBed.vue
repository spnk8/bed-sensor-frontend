<template>
  <q-dialog v-model="isDialogVisible" persistent>
    <q-card style="width: 700px; height: 400px" class="card_template">
      <q-card-section>
        <div class="text-h4" style="text-align: center; margin-top: 20px">
          ผูกเซนเซอร์กับเตียง
        </div>
      </q-card-section>

      <q-card-section>
        <div class="col q-col-gutter-md">
          <!-- แสดงเซนเซอร์ที่เลือกแล้ว -->
          <div class="col-12" v-if="selectedSensor">
            <div class="text-center q-mb-md">
              <q-chip color="primary" text-color="white" size="lg">
                <q-icon name="sensors" class="q-mr-xs" />
                {{ selectedSensor.name }} ({{ selectedSensor.mac }})
              </q-chip>
            </div>
          </div>

          <!-- Bed Selection -->
          <div class="col-12">
            <q-select
              filled
              v-model="selectedBedId"
              label="เลือกเตียงที่ต้องการเชื่อมต่อ"
              dense
              :options="bedOptions"
              option-value="value"
              option-label="label"
              class="q-mx-md"
              emit-value
              map-options
              style="width: 500px"
              @update:model-value="onBedSelect"
            />
          </div>

          <!-- Selected Info Display -->
          <div class="col-12" style="margin-left: 17px" v-if="selectedBed">
            <div class="text-center">
              <q-icon name="link" size="md" color="primary" />
              <div class="q-mt-sm">
                <q-chip color="secondary" text-color="white" size="lg">
                  <q-icon name="hotel" class="q-mr-xs" />
                  เตียงที่ {{ selectedBed.bed_id }} ({{ selectedBed.departmentBuilding?.department?.name || 'ไม่มีแผนก' }})
                </q-chip>
              </div>
            </div>
          </div>
        </div>
      </q-card-section>

      <q-card-actions align="center" style="margin: 12px">
        <q-btn
          class="button"
          label="เชื่อมต่อ"
          color="primary"
          @click="bindSensorToBed"
          :disable="!selectedBedId"
          style="margin-right: 26px"
        />
        <q-btn
          flat
          class="button card_template"
          label="ยกเลิก"
          color="secondary"
          v-close-popup
          @click="closeDialog"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { Notify } from 'quasar'
import { computed, onMounted, ref } from 'vue'
import { useSensorStore } from 'src/stores/sensorStore/sensorStore'
import { useBedStore } from 'src/stores/bedStore/bedStore'
import type { Sensor, Bed } from 'src/models'

const sensorStore = useSensorStore()
const bedStore = useBedStore()

// รับ props จากหน้า SensorAdmin
const props = defineProps<{
  selectedSensor: Sensor | null
}>()

const isDialogVisible = ref(true)
const selectedBedId = ref<number | null>(null)
const selectedBed = ref<Bed | null>(null)

const emit = defineEmits(['close'])

// ใช้เซนเซอร์จาก props แทนการเลือกใหม่
const selectedSensor = computed(() => props.selectedSensor)

onMounted(async () => {
  await bedStore.fetchBeds()
})

// Available beds for pairing (ตรวจสอบไม่ให้ซ้ำ sensor type)
const bedOptions = computed(() => {
  if (!selectedSensor.value) return []
  
  return bedStore.beds
    .filter(bed => {
      // ตรวจสอบว่าเตียงนั้นมี sensor type เดียวกันแล้วหรือไม่
      const existingSensorsOfSameType = sensorStore.sensors.filter(sensor => 
        sensor.bed?.bed_id === bed.bed_id && 
        sensor.sensorType_Id === selectedSensor.value?.sensorType_Id
      )
      
      return existingSensorsOfSameType.length === 0
    })
    .map((bed) => ({
      label: `เตียงที่ ${bed.bed_id} - ${bed.departmentBuilding?.department?.name || 'ไม่มีแผนก'}`,
      value: bed.bed_id,
    }))
})

const onBedSelect = (bedId: number) => {
  selectedBed.value = bedStore.beds.find(b => b.bed_id === bedId) || null
}

const bindSensorToBed = async () => {
  if (!selectedSensor.value || !selectedBedId.value) {
    Notify.create({ 
      type: 'warning', 
      message: 'กรุณาเลือกเตียง' 
    })
    return
  }

  try {
    // ใช้ API assignToBed จาก sensorStore
    await sensorStore.assignToBed(selectedSensor.value.id, selectedBedId.value)

    Notify.create({ 
      type: 'positive', 
      message: '✅ เชื่อมต่อเซนเซอร์กับเตียงเรียบร้อยแล้ว' 
    })
    
    // Refresh data
    await sensorStore.getSensors()
    
    closeDialog()
  } catch (error) {
    console.error('❌ เชื่อมต่อเซนเซอร์กับเตียงไม่สำเร็จ:', error)
    Notify.create({ 
      type: 'negative', 
      message: '❌ เชื่อมต่อเซนเซอร์กับเตียงไม่สำเร็จ' 
    })
  }
}

const closeDialog = () => {
  isDialogVisible.value = false
  emit('close')
}
</script>

<style scoped>
.card_template {
  border: 1px solid black;
  border-radius: 2px;
}

.button {
  min-width: 100px;
}
</style>