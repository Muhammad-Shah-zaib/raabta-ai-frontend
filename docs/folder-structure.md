# Folder Structure

The `src/` directory is divided into two folders: **`core`** and **`features`**.

## Architecture Overview

```
src/
├── assets/     # Global stylesheet (main.css) and static assets
├── core/       # Global layouts, components, pages, router and constants
├── features/   # Business modules (auth, capture, ...)
├── App.vue     # Root component: renders <RouterView />
└── main.ts     # App bootstrap (Pinia, router, main.css)
```

### 1. `assets/`

- **`public/favicon.svg`**: the camera-frame mark (olive tile, cream camera corners around a raised hand, a pale-olive subtitle line). Used as the tab icon and drawn again in `core/components/AppLogoMark/AppLogoMark.vue` for the header and footer logo. Change both together, then export the other icons in `public/` again (see Static media below).
- **`assets/main.css`**: the single global stylesheet. It imports Tailwind and Roboto, defines the **Oat & Olive** design tokens (`@theme`), the typography utilities (`text-page-title`, `text-lead`, ...) and the shared component classes (`btn`, `field`, `field-error`, `card`, `link`). A `.field` with `aria-invalid="true"` gets a red (`danger`) border, and `field-error` is the red message under it. All styling must come from these tokens; see `DESIGN/DESIGN.md` at the repo root.

### 2. `core/`

Globally shared pieces that do not belong to a specific feature.

- **`core/components/`**: Reusable UI components (e.g., `AppLogo`, `PrimaryHeader`, `UserMenu`, `ConfirmDialog`, `SignVideo`, `PipelineSteps`, `BaseAccordion`, `AppToaster`, `BaseCheckbox`, `BaseDrawer`, `BaseButton`, `SubtitleTicker`). `SubtitleTicker` (`sentences`) shows sample sentences like live subtitles, word by word with three "processing" dots between them, and holds still with reduced motion. `BaseButton` (`variant`, `size`, `type`) is a `.btn` that acts `APP_CONFIG.button.clickDelay` ms after the click so its ripple shows; use it where that matters. `BaseDrawer` (`open`, `title`, `@close`) slides in from the left; Escape, the backdrop and its close button close it, and focus stays inside while open. `BaseCheckbox` is a themed checkbox for `v-model`, with its label in the slot. `AppToaster` (mounted once in `App.vue`) shows toasts, placed and timed by `APP_CONFIG.toast` in `core/constants/config.ts` (app-wide settings live there): call `toast.success('...')` or `toast.error('...')` from `vue-sonner` anywhere. `BaseAccordion` takes `items` (`title`, `content`), opens one panel at a time and animates it open and closed.
  - `ConfirmDialog`: modal yes/no prompt (`open`, `title`, `message`, `confirmLabel`, `pending`; emits `confirm` / `cancel`). Focus moves to Cancel and is kept inside; Escape and the backdrop cancel. Use it for anything destructive.
  - `UserMenu`: the logged-in user's button in the header; its dropdown shows the email, **Settings** (`/settings`) and Log out (arrow keys move between them); Log out asks for confirmation through `ConfirmDialog`.
- **`core/layouts/`**: Layouts that wrap pages (see below).
- **`core/composables/`** and **`core/directives/`**: scroll helpers shared by Home and About: `useInView` (true while an element is on screen) and `v-reveal` (fade up once on scroll; styles `.reveal` in `main.css`). Tests in `__tests__/`.
- **`core/pages/`**: Global pages (e.g., `NotFound`).
- **`core/router/`**: Router instance. Each feature exports its own routes and the router mounts them under the right layout. `guards.ts` holds `authGuard` (run before every navigation): it waits for the first session check, sends guests away from routes with `meta: { requiresAuth: true }` (translate) to `/login?redirect=<path>`, and sends logged-in users away from `meta: { guestOnly: true }` routes (login, signup) to `/translate`.
- **`core/constants/`**: Global constants and config variables (e.g., `APP_NAME`, `APP_TAGLINE`, `FOOTER_LINKS` in `navigation.ts`, `DEMO_VIDEO` and `SAMPLE_SENTENCES` in `media.ts`, `PIPELINE_STEPS` in `pipeline.ts`).
- **`core/api/client.ts`**: `apiRequest()`, the fetch wrapper for the backend (`VITE_API_URL`). It sends the auth cookies (`credentials: 'include'`), refreshes once and retries on a 401, and throws `ApiError` with the backend's `code` and `message`.
- **`core/utils/logger.ts`**: `createLogger(scope)`, the only way to log. Prints `[scope] ...` only when `VITE_ENABLE_LOGS=true`; use it instead of `console.*`.
- **`core/utils/ripple.ts`**: `installRipple()`, called once in `main.ts`. Adds a click ripple to every `.btn` and `.btn-icon` (styles: `.ripple` in `main.css`), skipped for disabled buttons and reduced motion.
- **`core/stores/sessionStore.ts`**: who is logged in (`user`, `isAuthenticated`, `isAdmin`, `init`, `login`, `logout`). `main.ts` calls `init()` at startup and the router guard awaits it; `init()` only asks the server once. It lives in `core` because the header, the auth pages and later translate all need it.
- **`core/types/`**: shapes returned by the API (`User`).

#### Layouts

| Layout | Used by | Contents |
|---|---|---|
| `SplitLayout` | Log in, sign up | Below `lg` it matches `SecondaryLayout`. A full-width header with the wordmark top left sits above both halves. From `lg` up the page takes the right half and a sticky green panel on the left plays the Urdu `SAMPLE_SENTENCES` through `SubtitleTicker` (decorative, `aria-hidden`); the slim footer is hidden there. |
| `SecondaryLayout` | Other account pages (verify email) | Wordmark-only header, centred content, slim green footer. No navigation. |
| `PrimaryLayout` | Content pages (home, translate, about) | `PrimaryHeader` and `PrimaryFooter` (green, links). |

Navigation: the logo (header and footer) is the way home; there is no Home link. The header is three columns: logo, **Translate** centred (logged-in users only), then **Log in** (guests) or the `UserMenu` on the right. **About us** is only in the footer, next to Log in (guest) or Translate (logged in).

A layout renders its page through `<RouterView />` (or a slot). Features never import a layout themselves; the router assigns it by nesting the feature's routes:

```ts
{ path: '/', component: SplitLayout, children: authRoutes }        // login, signup
{ path: '/', component: SecondaryLayout, children: accountRoutes } // verify-email
```

### 3. `features/`

This directory holds the modules of the application. Currently: `auth`, `home`, `translate`, `about`, `settings`. Camera capture and the model connection will be added inside `translate`. New features are added here as the app grows.

Each feature folder contains only what it needs:
- **`views/`**: Feature pages (routed).
- **`components/`**: Components used only within this feature.
- **`stores/`**: Pinia stores for this feature.
- **`composables/`**: Logic for this feature.
- **`services/`**: API calls for this feature.
- **`routes.ts`**: The feature's route records, imported by `core/router`.

Every component, view, layout and page lives in its own folder (`components/LoginForm/LoginForm.vue`) with its spec beside it (`LoginForm.spec.ts`). Stores, composables, utils and services keep a `__tests__/` folder. See [testing.md](./testing.md).

#### Example: Auth

```
features/auth/
├── routes.ts                       # /login, /signup (guestOnly), /verify-email
├── views/
│   ├── LoginView.vue               # calls sessionStore.login, shows API errors, resend link
│   ├── SignupView.vue              # authService.signup, then sessionStore.login
│   └── VerifyEmailView.vue         # opened from the email link: /verify-email?token=...
├── components/
│   ├── LoginForm.vue               # `pending` prop disables submit
│   ├── SignupForm.vue              # name, email, password (8+ characters, as the backend requires)
│   ├── FormNotice.vue              # error / info message above a form
│   └── WelcomeCharacter.vue
├── composables/                    # useLoginForm.ts, useSignupForm.ts
└── services/authService.ts         # signup, verifyEmail, resendVerification
```

Sign-up needs `ALLOW_PUBLIC_SIGNUP=true` in the backend. After creating the account the page logs straight in. If the backend still requires a verified email (`REQUIRE_EMAIL_VERIFICATION=true`), it says to open the emailed link instead.

#### Example: Home

```
features/home/
├── routes.ts                 # /home, nested under PrimaryLayout
├── constants/homeContent.ts  # copy: story steps, mission text, lit-dot positions
├── views/HomeView.vue        # composes the sections below
└── components/
    ├── HomeHero.vue          # large headline rising line by line, CTAs, "See how it works" cue
    ├── HomeStory.vue         # #how: pinned phone with the clip, three steps (sign, processing, subtitle)
    ├── HomeWhy.vue           # #why: mission text that fills in word by word as it scrolls
    ├── HomeAudience.vue      # "Who it's for": three cards
    └── HomeCta.vue           # "Ready to try it?" band that opens to full width
```

Home page motion (home only, no animation library):

- Only `transform`, `opacity` and `clip-path` animate, so it stays smooth on phones. `prefers-reduced-motion` turns it off (the global reset in `main.css`, plus each component's own check).
- `v-reveal` (`core/directives/vReveal.ts`, fade up once on scroll with an optional stagger delay in ms) and the story steps use IntersectionObserver, as does `useInView` (`core/composables/useInView.ts`, true while an element is on screen). Without it, everything is simply shown.
- The mission fill and the CTA band use CSS scroll-driven animations (`animation-timeline: view()`) inside `@supports`, so older browsers get the finished state.
- `HomeStory`: on a phone the sticky stage fills the screen (phone plus the current step's text) and the step list below it is a set of invisible scroll spacers; from `lg` the phone is pinned on the left and the steps scroll past on the right. Pinned heights use `svh`, not `dvh`, so iOS does not jump while the address bar collapses.

(File names in these trees omit each component's own folder: `HomeHero.vue` is `components/HomeHero/HomeHero.vue`, next to `HomeHero.spec.ts`.)

#### Example: About

The "About us" page (`/about`, under `PrimaryLayout`) is about the people behind Raabta AI and why they built it: `AboutHero` (the team), `AboutFigures` ("The gap": 1 certified interpreter for every 450,000 deaf people, worked out from `KEY_FIGURES`, then the three figures counting up with `composables/useCountUp.ts`, and the verified-dataset note), `AboutThanks`, `AboutCta`; how it works for the user lives on Home (`HomeStory`). Each section is its own component, so a section can change without touching the others. Page copy lives in `constants/aboutContent.ts`.

```
features/about/
├── routes.ts                       # /about
├── views/AboutView.vue             # stacks the sections in order
├── data/team.json                  # the people on the page, in display order (supervisor first)
├── constants/aboutContent.ts       # copy: typed TEAM from data/team.json, acknowledgements
└── components/
    ├── AboutHero.vue               # "The people behind Raabta AI.": who we are and why, AboutTeam on the right
    ├── AboutTeam.vue               # stacked cards in team.json order; the supervisor's in the primary colour
    ├── AboutThanks.vue             # "Acknowledgements": four cards in two rows of two
    └── AboutCta.vue                # "See it for yourself." band
```

Sections alternate between the `surface` and `surface-card` backgrounds. Page-specific type styles (`text-box-title`, `text-item-title`) are defined in `assets/main.css`.

#### Example: Settings

Opened from the user menu (`/settings`, `requiresAuth`, under `PrimaryLayout`). A sidebar on the left picks the section; on phones it moves into a `BaseDrawer` opened by the menu button next to the title. Each section has its own path, `/settings/account` and `/settings/password` (`/settings` redirects to the first), so the back button steps between them.

```
features/settings/
├── routes.ts
├── constants/sections.ts           # the sidebar sections
├── services/settingsService.ts     # updateName (PATCH /users/me), changePassword (POST /users/me/password)
├── views/SettingsView.vue          # "Settings" title, SettingsNav, then the active section
└── components/
    ├── SettingsNav.vue             # the section list (sidebar, and the drawer on phones)
    ├── AccountDetails.vue          # name (pencil to edit), email; role only for admins; toast on save
    └── ChangePasswordForm.vue      # current, new, confirm; one "Show passwords" checkbox; on success: toast, then back to account details
```

#### Example: Translate

The page where a user signs to the camera and reads live subtitles (`/translate`, under `PrimaryLayout`). It is split into small presentational components; the view owns the state and wires them together.

```
features/translate/
├── routes.ts                        # /translate (requiresAuth: guests go to /login)
├── views/TranslateView.vue          # composes everything, owns session + caption size
├── components/
│   ├── TranslateIntro.vue           # title, subtitle, ModelStatus
│   ├── ModelStatus.vue
│   ├── CameraStage.vue              # dark video area, the camera as a centred 9:16 strip (what the model reads); default slot = camera <video>
│   │   ├── CameraPlaceholder.vue    #   shown until the camera is added
│   │   ├── LiveBadge.vue            #   LIVE / PAUSED
│   │   └── CaptionBar.vue           #   live subtitle bar
│   ├── CameraControls.vue           # Stop/Start, switch camera, full screen
│   ├── TextSizeControl.vue          # A- / A+
│   ├── TranscriptPanel.vue          # card: Copy all, list, signing-now, actions
│   │   ├── TranscriptList.vue
│   │   ├── SigningNowCard.vue
│   │   └── TranscriptActions.vue    #   Download .txt / Clear
├── composables/
│   ├── useCameraSession.ts          # getUserMedia at 1280x720, hands the <video> to onFrame one frame at a time, fps
│   ├── useTranslation.ts            # frame (centred 9:16 crop at 360x640) → pose worker → /translate/ws socket → transcript; sign state, notices
│   ├── useCaptionSize.ts            # 22 / 28 / 36px steps
│   └── useTranscriptExport.ts       # copy to clipboard, download .txt
├── services/
│   ├── poseDetector.ts              # createPoseDetector(): starts the worker, detect(ImageBitmap) → HolisticPose
│   ├── poseWorker.ts                # Web Worker: MediaPipe Holistic (GPU), off the main thread
│   └── translationSocket.ts         # the backend socket (frames out, sign state and sentences in)
├── stores/
│   ├── poseModelStore.ts            # MediaPipe loaded once app-wide: load() / unload(), isLoading
│   └── transcriptStore.ts           # entries, current line, clear, text export
├── constants/translation.ts         # MediaPipe URLs, the body and face points sent
└── utils/
    ├── formatTime.ts                # seconds → mm:ss
    └── portraitCrop.ts              # the centred 9:16 part of a camera frame
```

MediaPipe loads in the background as soon as someone is logged in, on any page: `main.ts` watches `sessionStore.isAuthenticated` and calls `poseModelStore.load()` (and `unload()` on logout). Start on `/translate` then only waits for a load still running. Frames reach the worker as `ImageBitmap`s (moved, not copied), and the next frame is only taken once the last one has its pose, so the fps shown is what MediaPipe keeps up with. `vite.config.ts` builds workers as ES modules (`worker.format: 'es'`), which is why the worker loads MediaPipe's module runtime (`forVisionTasks(url, true)`).

`LoginView` (a feature view) is rendered inside `SplitLayout` (core). The view only composes components and talks to the router; form state and validation live in `useLoginForm`.

### Rules

- A feature may import from `core`. `core` must not import from a feature, except `core/router` which registers feature routes.
- Features should not import from each other; move shared pieces to `core`.
- Use the `@/` alias for absolute imports (`@/core/...`); use relative imports inside a feature.
- Only create the subfolders a feature actually uses.

## Static media (`public/`)

Files in `public/` are served as-is from the site root (`public/Videos/x.mp4` → `/Videos/x.mp4`).

Icons and link previews, all linked from `index.html`:

| File | Used by |
| --- | --- |
| `favicon.svg` | Browser tabs in modern browsers, at any size. The source for every icon below. |
| `favicon.ico` (16, 32 and 48 px) | Older browsers, and anything that asks for `/favicon.ico`. |
| `favicon-16x16.png` | Tabs at 16 px. Drawn pixel by pixel (corners, a three-finger hand, the subtitle), as the full mark blurs at this size. |
| `favicon-32x32.png` | Tabs on high-density screens. Thicker corners than the full mark. |
| `favicon-48x48.png`, `favicon-96x96.png`, `favicon-144x144.png`, `favicon-192x192.png` | Bookmarks, shortcuts and search engines (Google wants a multiple of 48 px). |
| `apple-touch-icon.png` (180 px), `apple-touch-icon-120x120.png`, `-152x152.png`, `-167x167.png` | iPhone and iPad home screens. Square, as iOS rounds the corners. |
| `icon-192.png`, `icon-384.png`, `icon-512.png` | Android home screen, listed in `site.webmanifest`. |
| `icon-maskable-192.png`, `-384.png`, `-512.png` | Android icons that the phone crops to its own shape. The mark sits inside the safe zone. |
| `og-image.png` (1200 x 630) | The card shown when someone shares a link (WhatsApp, Facebook, LinkedIn, X). |

The PNGs come from `favicon.svg` (for example `rsvg-convert -w 180 -h 180 favicon.svg -o apple-touch-icon.png`, without the tile's `rx` for the square ones), except the 16 px one. When the logo changes, export every size again. The tab title, description and link-preview tags in `index.html` are filled at build time from `APP_NAME`, `APP_TAGLINE`, `APP_DESCRIPTION` and `APP_URL` in `core/constants/app.ts`; the build fails if a `%APP_...%` placeholder has no value.

The demo clip lives in `public/Videos/`:

| File | Purpose |
|---|---|
| `are-you-hungry.mp4` | The clip the site plays: 720x1280 portrait H.264, about 0.5 MB. Referenced by `DEMO_VIDEO` in `core/constants/media.ts`. |
| `are-you-hungry-poster.jpg` | First-frame poster, shown before playback or when the user prefers reduced motion. |
| `PXL_20260901_061002315.TS.mp4` | Original phone recording (HEVC, 10.9 MB). Not referenced by the app. Keep it out of `public/` if you do not want it in builds. |

`core/components/SignVideo.vue` renders a clip (muted, looping, inline) and fills its nearest positioned parent. `fit="cover"` crops it to the box (biased to the lower middle so head and hands stay visible); the default `contain` letterboxes it. Because the clip is a portrait phone recording, the home page shows it inside a pinned phone frame (`HomeStory`), not in a wide banner. It only plays while that section is near the screen. The Translate page does not use the clip: it shows the dashed camera placeholder until the live camera is added to `CameraStage`.

To add or replace a clip, re-encode it to H.264 at a sensible size (the original HEVC does not play in every browser) and update `DEMO_VIDEO`.

## Icons

We use **Iconify** for icons, and **only** the Material Design Icons (MDI) set (`mdi:` prefix). No other icon sets.
- **Package**: `@iconify/vue` (icons load on demand; add `@iconify-json/mdi` later if we want them bundled offline)
- **Usage**: Import `Icon` from `@iconify/vue` and use `<Icon icon="mdi:icon-name" />`
