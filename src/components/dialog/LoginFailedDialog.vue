<template>
  <q-dialog v-model="isDialogVisible" persistent>
    <q-card style="width: 550px; height: 320px" class="card_template">
      <div class="image_adjust">
        <img src="bedicon\mark.png" style="width: 100px; height: 100px" />
      </div>
      <q-card-section align="center">
        <div class="text-h6">กรุณากรอก</div>
        <div class="text-h6">Email หรือ Password ให้ถูกต้อง</div>
      </q-card-section>
      <q-card-actions align="center" style="margin-top: 5%">
        <q-btn
          label="OK"
          @click="closeDialog"
          style="background-color: #222d32; color: white; width: 120px"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { ref, defineEmits } from 'vue'

const emit = defineEmits(['close'])
const isDialogVisible = ref(true)

function closeDialog() {
  isDialogVisible.value = false
  emit('close')
}
</script>

<style scoped>
.image_adjust {
  justify-content: center;
  align-items: center;
  display: flex;
  margin-top: 4%;
}

.card_template {
  border: 1px solid black;
  border-radius: 2;
}
</style>
