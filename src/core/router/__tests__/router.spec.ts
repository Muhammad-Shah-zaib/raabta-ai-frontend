import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, apiRequest } from '@/core/api/client'
import SecondaryLayout from '@/core/layouts/SecondaryLayout/SecondaryLayout.vue'
import SplitLayout from '@/core/layouts/SplitLayout/SplitLayout.vue'
import router from '../index'

vi.mock('@/core/api/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/core/api/client')>()),
  apiRequest: vi.fn(),
}))

const request = vi.mocked(apiRequest)
const user = {
  id: '1',
  email: 'ali@example.com',
  role: 'user',
  email_verified: true,
  created_at: '2026-11-29T00:00:00Z',
  profile: { display_name: 'Ali', avatar_url: null },
}

const asGuest = () => request.mockRejectedValue(new ApiError(401, 'not_authenticated', 'Log in.'))
const asUser = () => request.mockResolvedValue(user)

describe('router', () => {
  beforeEach(() => {
    // A fresh store per test, so each test starts with a new session check.
    setActivePinia(createPinia())
    request.mockReset()
    asGuest()
  })

  it('redirects / to /home', async () => {
    await router.push('/')

    expect(router.currentRoute.value.fullPath).toBe('/home')
    expect(router.currentRoute.value.name).toBe('home')
  })

  it('serves the about page at /about', async () => {
    await router.push('/about')

    expect(router.currentRoute.value.name).toBe('about')
  })

  it('serves the log in page at /login to guests', async () => {
    await router.push('/login')

    expect(router.currentRoute.value.name).toBe('login')
  })

  it('serves the email verification page at /verify-email', async () => {
    await router.push('/verify-email?token=abc')

    expect(router.currentRoute.value.name).toBe('verify-email')
  })

  it('puts log in and sign up in the split layout, and verify email in the secondary one', async () => {
    const layoutOf = (path: string) => router.resolve(path).matched[0].components?.default

    expect(layoutOf('/login')).toBe(SplitLayout)
    expect(layoutOf('/signup')).toBe(SplitLayout)
    expect(layoutOf('/verify-email')).toBe(SecondaryLayout)
  })

  it('falls back to the not-found page for unknown paths', async () => {
    await router.push('/does-not-exist')

    expect(router.currentRoute.value.name).toBe('not-found')
  })

  describe('auth guard', () => {
    it('sends a guest who opens /translate to /login?redirect=/translate', async () => {
      await router.push('/translate')

      expect(router.currentRoute.value.name).toBe('login')
      expect(router.currentRoute.value.query.redirect).toBe('/translate')
    })

    it('serves the translate page at /translate to a logged-in user', async () => {
      asUser()

      await router.push('/translate')

      expect(router.currentRoute.value.name).toBe('translate')
    })

    it('sends a guest who opens /settings to log in, and lets a logged-in user in', async () => {
      await router.push('/settings')
      expect(router.currentRoute.value.name).toBe('login')

      setActivePinia(createPinia())
      asUser()
      await router.push('/settings')
      expect(router.currentRoute.value.name).toBe('settings')
    })

    it('sends a logged-in user who opens /login to /translate', async () => {
      await router.push('/home')
      setActivePinia(createPinia())
      asUser()

      await router.push('/login')

      expect(router.currentRoute.value.name).toBe('translate')
    })
  })
})
