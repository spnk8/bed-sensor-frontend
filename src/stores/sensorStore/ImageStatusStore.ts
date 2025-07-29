import { defineStore } from 'pinia'
import { ref } from 'vue'
import axios from 'axios'
import { API_ENDPOINTS, buildApiUrl } from 'src/config/api'

export const useImageStatusStore = defineStore('ImageStatusStore', () => {
  const apiUrl = buildApiUrl(API_ENDPOINTS.SENSOR_STATUS_UPLOAD) // URL สำหรับอัปโหลดรูป
  const uploadedImageUrl = ref<string | undefined>(undefined) // เก็บ URL รูปที่อัปโหลดล่าสุด

  // **🔹 อัปโหลดรูปภาพ**
  async function uploadImage(file: File, statusId?: number): Promise<string | undefined> {
    try {
      const formData = new FormData()
      formData.append('image', file)

      if (statusId) {
        // 👉 อัปโหลดแล้วอัปเดตเลย (ใช้ตอน Edit)
        formData.append('statusId', statusId.toString())
      }

      const response = await axios.post<{ imageUrl: string }>(
        'http://localhost:3000/master-status/upload',
        formData,
      )

      // 👉 ถ้าไม่มี statusId (ตอน Create) = เป็น temp preload
      if (!statusId) {
        uploadedImageUrl.value = response.data.imageUrl
      }

      return response.data.imageUrl
    } catch (err) {
      console.error('Error uploading image:', err)
      return undefined
    }
  }

  // **🔹 ลบรูปภาพจากเซิร์ฟเวอร์**
  async function deleteImage(imagePath?: string): Promise<boolean> {
    const pathToDelete = imagePath ?? uploadedImageUrl.value // ถ้าไม่มีพาธ ใช้ค่าล่าสุด
    if (!pathToDelete) return false

    try {
      await axios.delete(`${apiUrl}?imagePath=${encodeURIComponent(pathToDelete)}`)
      uploadedImageUrl.value = undefined // รีเซ็ตค่า
      return true
    } catch (err) {
      console.error('Error deleting image:', err)
      return false
    }
  }

  // **🔹 ลบรูปที่อัปโหลดล่าสุด ถ้ายังไม่ได้บันทึก**
  async function deleteTempImage() {
    if (uploadedImageUrl.value) {
      await deleteImage(uploadedImageUrl.value) // ลบรูปที่อัปโหลดล่าสุด
    }
  }

  // **🔹 อัปเดตรูปให้ `statusId` ใช้**
  async function setImageForStatus(statusId: number) {
    if (!uploadedImageUrl.value) return false // ถ้าไม่มีรูปให้ข้ามไปเลย

    try {
      await axios.patch(`http://localhost:3000/master-status/${statusId}/image`, {
        imageUrl: uploadedImageUrl.value, // อัปเดต URL ของรูปให้ Status
      })
      return true
    } catch (err) {
      console.error(`Error updating image for Status ID ${statusId}:`, err)
      return false
    }
  }

  return {
    uploadedImageUrl,
    uploadImage,
    deleteImage,
    deleteTempImage,
    setImageForStatus,
  }
})
