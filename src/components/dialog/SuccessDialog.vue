<template>
  <Teleport to="body">
    <div v-if="summitDialogStore.showDialog" class="dialog-overlay">
      <div class="dialog-box">
        <div class="dialog-icon">✅</div>
        <p class="dialog-message">{{ summitDialogStore.dialogMessage }}</p>
        <button class="confirm-btn" @click="summitDialogStore.confirm">ยืนยัน</button>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { useSummitDialogStore } from 'stores/dialogStore/summitDialogStore'

const summitDialogStore = useSummitDialogStore()
</script>

<style scoped>
.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.dialog-box {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0px 4px 6px rgba(0, 0, 0, 0.1);
  text-align: center;
  min-width: 300px;
}

.dialog-icon {
  font-size: 40px;
  color: #28a745;
  margin-bottom: 10px;
}

.dialog-message {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 15px;
}

.confirm-btn {
  padding: 8px 16px;
  border: none;
  cursor: pointer;
  border-radius: 4px;
  font-size: 14px;
  background-color: #28a745;
  color: white;
  transition: 0.2s;
}

.confirm-btn:hover {
  opacity: 0.8;
}
</style>
