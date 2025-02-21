import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('layouts/LoginLayout.vue'),
    children: [{ path: '', component: () => import('pages/Login/LoginPage.vue') }],
  },
  {
    path: '/patients-page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/Patients/PatientsPage.vue') }],
  },
  {
    path: '/patientinfo-page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/Patients/PatientInfo.vue') }],
  },
  {
    path: '/patientform-page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/Patients/PatientForm.vue') }],
  },
  // {
  //   path: '/route-page',
  //   component: () => import('layouts/MainLayout.vue'),
  //   children: [{ path: '', name: 'RoutePage', component: () => import('pages/RoutePage.vue') }],
  //   meta: { requireAuth: false },
  // },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/Permission/ErrorNotFound.vue'),
  },
]

export default routes
