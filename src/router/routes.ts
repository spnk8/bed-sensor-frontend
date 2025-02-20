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
    path: '/route-page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', name: 'RoutePage', component: () => import('pages/RoutePage.vue') }],
    meta: { requireAuth: false },
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue'),
  },
]

export default routes
