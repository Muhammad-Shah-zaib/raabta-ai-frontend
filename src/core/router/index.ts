import { createRouter, createWebHistory } from 'vue-router'
import PrimaryLayout from '@/core/layouts/PrimaryLayout/PrimaryLayout.vue'
import SecondaryLayout from '@/core/layouts/SecondaryLayout/SecondaryLayout.vue'
import SplitLayout from '@/core/layouts/SplitLayout/SplitLayout.vue'
import { authGuard } from '@/core/router/guards'
import { aboutRoutes } from '@/features/about/routes'
import { accountRoutes, authRoutes } from '@/features/auth/routes'
import { homeRoutes } from '@/features/home/routes'
import { settingsRoutes } from '@/features/settings/routes'
import { translateRoutes } from '@/features/translate/routes'

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, _from, saved) {
    // Back/forward restores the old position. Everything else starts at the top (or at the #anchor).
    const smooth = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const behavior = smooth ? 'smooth' : 'auto'
    if (saved) return { ...saved, behavior }
    if (to.hash) return { el: to.hash, behavior }
    return { top: 0, behavior }
  },
  routes: [
    { path: '/', redirect: '/home' },
    {
      // Content pages share the primary layout (navigation header, full footer).
      path: '/',
      component: PrimaryLayout,
      children: [...homeRoutes, ...translateRoutes, ...aboutRoutes, ...settingsRoutes],
    },
    {
      // Log in and sign up: the form, with a live-subtitles panel beside it on large screens.
      path: '/',
      component: SplitLayout,
      children: authRoutes,
    },
    {
      // Other account pages (verify email) share the secondary layout (wordmark header, slim footer).
      path: '/',
      component: SecondaryLayout,
      children: accountRoutes,
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/core/pages/NotFound/NotFound.vue'),
    },
  ],
})

router.beforeEach(authGuard)

export default router
