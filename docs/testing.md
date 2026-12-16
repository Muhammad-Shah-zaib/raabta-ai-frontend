# Testing

Stack: **Vitest** + **@vue/test-utils** + **jsdom** (+ `@pinia/testing` for stores).

```
npm run test           # watch mode
npm run test:run       # single run (use before committing / in CI)
npm run test:coverage  # single run with coverage
npm run verify         # tests + type check + build: run this before pushing
```

## Where tests live

**Components** (and views, layouts, pages) each get their own folder, with the spec beside the `.vue` file:

```
features/auth/components/LoginForm/LoginForm.vue
features/auth/components/LoginForm/LoginForm.spec.ts
```

Import a component by its full path (`@/core/components/AppLogo/AppLogo.vue`, or `../LoginForm/LoginForm.vue` inside a feature). A spec imports its own component as `./LoginForm.vue`.

**Everything else** (stores, composables, utils, services, router) keeps a `__tests__/` folder next to the code, named `<Name>.spec.ts`.

`src/structure.spec.ts` fails if a component is not in its own folder or has no spec, so a new component cannot be added without a test. Only `App.vue` is exempt.

Moving or deleting a component takes its folder, and its test, with it.

## What to test

| Kind | Tool | Example |
|---|---|---|
| Composables, utils, stores | Vitest | `useLoginForm` rejects a malformed email |
| Components | `mount` from test-utils | `LoginForm` emits `submit` with the credentials |
| Layouts | `mount` with a slot | `SecondaryLayout` has no `nav` and shows the footer tagline; `SplitLayout` hides its panel from screen readers |
| Full flows (later) | Playwright, in `e2e/` | Log in and land on the translate page |

Expectation: every component, composable and store gets a spec (enforced for components by `src/structure.spec.ts`).

## Conventions

- Import `describe`, `it`, `expect` from `vitest` (no globals).
- Test behaviour (what the user sees or what is emitted), not implementation details.
- Stub `RouterLink` with `RouterLinkStub` when a component does not need a real router.
- Components that use `<Teleport>` (`ConfirmDialog`, `UserMenu`) are mounted with `stubs: { teleport: true }` so the dialog renders inline.
- `router.spec.ts` uses the real router, so it mocks `apiRequest` and sets a fresh Pinia per test (each test gets a new session check).
- Mock API calls and services; tests never hit the real backend.
- For stores use a real `createPinia()` (or `setActivePinia(createPinia())`). If you need stubbed actions, `createTestingPinia({ createSpy: vi.fn })` from `@pinia/testing` (the `createSpy` option is required).

## Example

```ts
import { mount, RouterLinkStub } from '@vue/test-utils'
import { expect, it } from 'vitest'
import LoginForm from './LoginForm.vue'

it('emits guest when continuing without an account', async () => {
  const wrapper = mount(LoginForm, { global: { stubs: { RouterLink: RouterLinkStub } } })
  await wrapper.find('button.btn-secondary').trigger('click')
  expect(wrapper.emitted('guest')).toHaveLength(1)
})
```
