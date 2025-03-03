import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('layouts/LoginLayout.vue'),
    children: [
      { path: '', name: 'LoginPage', component: () => import('pages/Login/LoginPage.vue') },
    ],
    meta: { requireAuth: false },
  },
  {
    path: '/patients-page',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      {
        path: '',
        name: 'PatientsPage',
        component: () => import('pages/Patients/PatientsPage.vue'),
      },
    ],
    meta: { requireAuth: true },
  },
  {
    path: '/patientinfo-page/:id',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      {
        path: ':id',
        name: 'PatientInfo',
        component: () => import('pages/Patients/PatientInfo.vue'),
        meta: { requireAuth: true },
      },
    ],
  },
  {
    path: '/patientform-page',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      {
        path: '',
        name: 'PatientsForm',
        component: () => import('pages/Patients/PatientForm.vue'),
      },
      {
        path: ':id',
        name: 'EditPatient',
        component: () => import('pages/Patients/PatientForm.vue'),
      },
    ],
    meta: { requireAuth: true },
  },
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/Permission/ErrorNotFound.vue'),
  },
]

export default routes
