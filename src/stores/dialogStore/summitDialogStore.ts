import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useSummitDialogStore = defineStore('summitDialog', () => {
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

  return { showDialog, dialogMessage, openDialog, confirm }
})
