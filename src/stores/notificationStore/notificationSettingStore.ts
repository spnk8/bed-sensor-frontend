import { defineStore } from 'pinia'
import { ref } from 'vue'
import { type NotificationSetting } from 'src/models'

export const useNotificationSetting = defineStore('NotificationSettingStore', () => {
  // ✅ ใช้ `useNotificationSetting`
  const defaultNotificationSetting = ref<NotificationSetting>({
    heartRate: { minValue: 60, maxValue: 100, duration: 3 },
    oxygen: { minValue: 90, maxValue: 100, duration: 3 },
    position: { allowedValues: [2, 3, 4, 5], duration: 3 },
  })

  const updateDefaultSetting = (newSettings: Partial<NotificationSetting>) => {
    defaultNotificationSetting.value = {
      ...defaultNotificationSetting.value,
      ...newSettings,
    }
  }

  return { defaultNotificationSetting, updateDefaultSetting }
})
