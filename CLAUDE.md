# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Raabta AI is the web frontend for live subtitles of Pakistani Sign Language. Stack: Vue 3 + TypeScript + Vite + Tailwind CSS 4 + Pinia + Vue Router. Features: auth, home, about, settings, translate (camera at 1280x720, up to 30 fps; the centred 9:16 part the portrait camera box shows, scaled to 360x640 → MediaPipe Holistic in a Web Worker, preloaded app-wide once logged in by `poseModelStore`: body, both hands and 20 face points → `/translate/ws` WebSocket → the backend's PSL model, which answers once per signed sentence with an Urdu sentence or a rejection; see `useTranslation`). The backend is `../raabta-ai-backend` (FastAPI); the frontend talks to it through `core/api/client.ts` with httpOnly auth cookies. The design spec is `../../DESIGN/DESIGN.md`, with mockups next to it.

## Commands

```
npm run dev                                  # dev server (add -- --host to reach it from a phone)
npm run build                                # vue-tsc -b && vite build (this is the type check)
npm run test:run                             # all tests, once
npm run test                                 # watch mode
npm run verify                               # tests + type check + build, before pushing
npx vitest run src/features/auth             # one folder
npx vitest run -t "emits guest"              # one test by name
```

There is no linter configured.

## Architecture

- **One folder per component:** `Name/Name.vue` + `Name/Name.spec.ts`, imported by the full path (`@/core/components/AppLogo/AppLogo.vue`). Never leave a loose `.vue` file in `components/`, `views/` or `layouts/`.
- `src/core/` holds global pieces: layouts, shared components, pages, the router, constants. `src/features/<name>/` holds modules, each with its own `views`, `components`, `composables`, `stores`, `services` and `routes.ts`. Only create the subfolders a feature uses. Full rules are in `docs/folder-structure.md`.
- **Layout wiring:** features never import layouts. `core/router/index.ts` nests each feature's exported `routes.ts` under a layout (for example `{ path: '/', component: SplitLayout, children: authRoutes }`), and the layout renders the page through `<RouterView />`. `SplitLayout` is for log in and sign up (the form, plus a live-subtitles panel from `lg` up). `SecondaryLayout` is for other account pages (wordmark-only header, slim footer). `PrimaryLayout` is for content pages (home, translate, about) with a header (logo, then Log in or Translate + user menu) and a full footer (About us lives there). `/` redirects to `/home`.
- **Auth guard:** `core/router/guards.ts` runs before every navigation. Mark a route `meta: { requiresAuth: true }` to require login (guests go to `/login?redirect=...`) or `meta: { guestOnly: true }` to keep logged-in users out.
- `core` must not import from a feature, except `core/router`, which registers feature routes. Features should not import each other. Shared code moves to `core`.
- Use the `@/` alias (→ `src/`) for cross-folder imports and relative imports inside a feature.

## Styling

All styling comes from `src/assets/main.css`. It resets Tailwind's default colours, shadows and radii (`--color-*: initial` and so on), so only the Raabta AI tokens exist as utilities (`bg-primary`, `text-ink`, `border-outline`, `rounded-card`). It also defines the type utilities (`text-page-title`, `text-lead`...) and the shared classes (`btn`, `btn-primary`, `field`, `card`, `link`). Do not use arbitrary hex colours or default Tailwind palette classes. They do not exist and would silently do nothing. No shadows, gradients or pill-shaped buttons.

## Icons

Use only **Material Design Icons (`mdi:`) from Iconify**: `import { Icon } from '@iconify/vue'` and `<Icon icon="mdi:eye-outline" />`. Do not use any other icon set, emoji, or hand-written icon SVGs in components.

## Tests

Vitest + @vue/test-utils + jsdom. Every component, view, layout and page lives in its own folder with its spec beside it (`components/LoginForm/LoginForm.vue` and `LoginForm.spec.ts`), and `src/structure.spec.ts` fails if one has no spec. Stores, composables, utils and services keep a `__tests__/` folder next to the code. Specs are named `<Name>.spec.ts`, and import `describe`/`it`/`expect` from `vitest` (no globals). Stub `RouterLink` with `RouterLinkStub` for components that do not need a real router. Details are in `docs/testing.md`.

## Writing

Never use em dashes (—) anywhere: page copy, code comments, docs or commit messages. Use a comma, colon, full stop or brackets instead.

## Docs

When structure, layouts or tooling change, update `docs/folder-structure.md`, `docs/setup.md` or `docs/testing.md` in the same change.
