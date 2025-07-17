<template>
  <q-page class="q-pa-md bg-page" style="overflow: hidden; font-family: 'Sarabun', sans-serif">
    <div class="row items-center justify-between q-mb-md no-wrap">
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
      <q-toolbar-title style="vertical-align: middle" class="form-title">
        จัดการข้อมูลผู้ใช้
      </q-toolbar-title>

      <div class="row items-center">
        <q-input
          outlined
          dense
          v-model="search"
          type="text"
          placeholder="ค้นหา"
          class="q-mx-md"
          style="width: 330px"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </div>

      <!-- Template -->
      <q-btn
        class="q-px-md bg-white text-black"
        flat
        style="border: 1px solid #ccc"
        @click="goToUserForm"
      >
        <div class="row items-center no-wrap">
          <span class="q-mr-sm">เพิ่มผู้ใช้</span>
          <q-btn
            round
            icon="add"
            color="black"
            text-color="white"
            class="q-ml-sm"
            style="width: 2px; height: 2px; font-size: 10px"
          />
        </div>
      </q-btn>
    </div>

    <!-- Table -->
    <div>
      <q-table
        :rows="rows"
        :columns="columns"
        row-key="id"
        virtual-scroll
        style="height: 770px"
        flat
        class="sensor-table"
        bordered
        :rows-per-page-options="[15]"
      >
        <template v-slot:body-cell-status="props">
          <q-td :props="props">
            <q-toggle
              v-model="props.row.status"
              :true-value="1"
              :false-value="0"
              color="blue"
              :label="props.row.status === 1 ? 'Active' : 'Inactive'"
              @update:model-value="(val) => updateStatus(props.row, val)"
            />
          </q-td>
        </template>

        <!-- ปุ่ม Action -->
        <template v-slot:body-cell-manage="props">
          <q-td :props="props">
            <q-btn
              round
              dense
              color="primary"
              icon="build"
              @click="editData(props.row.id)"
              class="q-mr-xs"
            />
            <q-btn
              round
              dense
              color="negative"
              icon="delete"
              @click="confirmDelete(props.row.id)"
            />
          </q-td>
        </template>
      </q-table>

      <!-- Template Create -->
      <q-dialog v-model="templateDialog">
        <q-card style="width: 600px; height: 280px" class="card_template">
          <q-card-section>
            <div class="text-h4" style="text-align: center">ตั้งชื่อ Template</div>
          </q-card-section>

          <q-card-section>
            <div class="col q-col-gutter-md">
              <div class="col-12">
                <q-input
                  outlined
                  dense
                  v-model="name"
                  placeholder="Template Name"
                  class="q-mx-md"
                  style="width: 500px"
                >
                </q-input>
              </div>
              <div class="col-12" style="margin-left: 17px">
                <q-btn-dropdown style="width: 500px" class="q-pa-xs">
                  <template v-slot:label>
                    <div class="row justify-between items-center full-width">
                      <span class="text-left" style="margin-left: 7px">DROPDOWN BUTTON</span>
                    </div>
                  </template>
                  <q-list>
                    <q-item clickable v-close-popup>
                      <q-item-section>
                        <q-item-label>Photos</q-item-label>
                      </q-item-section>
                    </q-item>

                    <q-item clickable v-close-popup>
                      <q-item-section>
                        <q-item-label>Videos</q-item-label>
                      </q-item-section>
                    </q-item>

                    <q-item clickable v-close-popup>
                      <q-item-section>
                        <q-item-label>Articles</q-item-label>
                      </q-item-section>
                    </q-item>
                  </q-list>
                </q-btn-dropdown>
              </div>
            </div>
          </q-card-section>

          <q-card-actions align="center" style="margin: 12px">
            <q-btn
              class="button"
              label="ยืนยัน"
              color="black"
              v-close-popup
              style="margin-right: 26px"
            />
            <q-btn flat class="button" label="ยกเลิก" color="secondry" v-close-popup />
          </q-card-actions>
        </q-card>
      </q-dialog>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { QTableProps } from 'quasar'
import type { User } from 'src/models'
import { useRouter } from 'vue-router'
import { name } from '@vue/eslint-config-prettier/skip-formatting'
import { useUserStore } from 'src/stores/userStore/userStore'
import { useDialogStore } from 'src/stores/dialogStore/dialogStore'
import { useProfileStore } from 'src/stores/profileStore/profileStore'
import { useRoleStore } from 'src/stores/roleStore/roleStore'
const roleStore = useRoleStore()
const templateDialog = ref(false)
const router = useRouter()
const userStore = useUserStore()
const dialogStore = useDialogStore()
const profileStore = useProfileStore()
const goToUserForm = () => router.push('/user-form')
// ข้อมูล Mock Frontend
const users = ref<User[]>([])
const editData = (user_id: number) => router.push(`/user-form/${user_id}`)

const confirmDelete = async (user_id: number) => {
  const isConfirmed = await dialogStore.openDialog(
    'คุณต้องการลบข้อมูลนี้ใช่หรือไม่?',
    'confirm-cancel',
  )

  if (isConfirmed) {
    await userStore.getUserById(user_id)
    await profileStore.deleteprofile(userStore.userData?.profile_id || 0)
    await userStore.deleteUser(user_id)
    users.value = await userStore.getUsers()
  }
}
// ค้นหาด้วย Sensor ID
const search = ref('')

const rows = computed(() => {
  if (!search.value) return users.value
  const keyword = String(search.value).toLowerCase()
  return users.value.filter((row) => {
    return (
      String(row.id).includes(keyword) ||
      (row.name && row.name.toLowerCase().includes(keyword)) ||
      (row.last_name && row.last_name.toLowerCase().includes(keyword)) ||
      (row.user_name && row.user_name.toLowerCase().includes(keyword)) ||
      (row.roles_code && row.roles_code.toLowerCase().includes(keyword)) ||
      getRoleName(row.roles_code).toLowerCase().includes(keyword)
    )
  })
})
const updateStatus = async (row: User, newStatus: string) => {
  // Update status in backend
  await userStore.updateUser(row.id, { ...row, status: newStatus })
  // Refresh table data
  users.value = await userStore.getUsers()
}

onMounted(async () => {
  users.value = await userStore.getUsers()
  await roleStore.getRoles()
})

// columns Table
const columns: QTableProps['columns'] = [
  {
    name: 'id',
    label: 'รหัสผู้ใช้',
    field: 'id',
    align: 'left',
    sortable: true,
  },
  {
    name: 'name',
    label: 'ชื่อ',
    field: 'name',
    align: 'left',
    sortable: true,
  },
  {
    name: 'last_name',
    label: 'นามสกุล',
    field: 'last_name',
    align: 'left',
    sortable: true,
  },
  {
    name: 'user_name',
    label: 'ชื่อผู้ใช้',
    field: 'user_name',
    align: 'left',
    sortable: true,
  },
  {
    name: 'roles_code',
    label: 'ตำแหน่ง',
    field: (row) => getRoleName(row.roles_code), // Use the helper here
    align: 'left',
    sortable: true,
  },
  {
    name: 'status',
    label: 'สถานะ',
    field: 'status',
    align: 'center',
    sortable: true,
  },
  {
    name: 'manage',
    label: 'จัดการ',
    field: 'manage',
    align: 'center',
    sortable: false,
  },
]

function getRoleName(code: string) {
  const role = roleStore.roles.find((r) => r.roles_code === code)
  return role ? role.roles_name : code
}
</script>

<style scoped>
.form-title {
  font-size: 2rem;
  font-family: 'Sarabun', 'Prompt', Arial, sans-serif;
}

/* .bg-page {
  background: #f7f9fa;
  font-family: 'Sarabun', sans-serif;
} */

.button {
  width: 100px;
  border: 1px solid black;
  border-radius: 0%;
}

.card_template {
  border: 1px solid black;
  border-radius: 2;
}
:deep(.sensor-table thead tr) {
  background-color: #222d32;
}

:deep(.sensor-table thead th) {
  color: white;
  font-size: 16px;
  border-right: 1px solid #000;
}

:deep(.sensor-table thead th:first-child),
:deep(.sensor-table tbody td:first-child) {
  border-left: 1px solid #000; /* ✅ เพิ่มเส้นซ้าย */
}

:deep(.sensor-table tbody td) {
  border-right: 1px solid #000;
  border-bottom: 1px solid #ccc;
}

:deep(.sensor-table .q-table__middle) {
  min-height: 700px;
}

:deep(.sensor-table .q-table__middle tbody tr) {
  height: 48px;
  border-bottom: 1px solid #ccc;
}
</style>
