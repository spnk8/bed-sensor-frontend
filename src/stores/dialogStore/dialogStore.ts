import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useDialogStore = defineStore('dialog', () => {
  const showDialog = ref(false)
  const dialogMessage = ref('')
  let resolvePromise: (value: boolean) => void

  function openDialog(message: string) {
    dialogMessage.value = message
    showDialog.value = true
    return new Promise<boolean>((resolve) => {
      resolvePromise = resolve
    })
  }

  function confirm() {
    showDialog.value = false
    resolvePromise(true)
  }

  function cancel() {
    showDialog.value = false
    resolvePromise(false)
  }

  return { showDialog, dialogMessage, openDialog, confirm, cancel }
})
