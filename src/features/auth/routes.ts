import type { RouteRecordRaw } from 'vue-router'

// Log in and sign up: the router puts these under the split layout (form beside a showcase panel).
export const authRoutes: RouteRecordRaw[] = [
  {
    path: 'login',
    name: 'login',
    meta: { guestOnly: true },
    component: () => import('./views/LoginView/LoginView.vue'),
  },
  {
    path: 'signup',
    name: 'signup',
    meta: { guestOnly: true },
    component: () => import('./views/SignupView/SignupView.vue'),
  },
]

// Other account pages: the router puts these under the secondary layout.
export const accountRoutes: RouteRecordRaw[] = [
  {
    // The link in the verification email points here.
    path: 'verify-email',
    name: 'verify-email',
    component: () => import('./views/VerifyEmailView/VerifyEmailView.vue'),
  },
]
