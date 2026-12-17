# Changelog

This is the frontend's own version; the backend keeps its own, and the release notes give the app version that combines both. The version is for our records only and is not shown in the app.

## 0.7.2 (2026-12-18)

- Translate: the possible matches end with a "None of these" button, full width like the matches. It closes the list
  for good and saves nothing.
- Translate: a new sentence starting ends the last subtitle for good, even when the model does not recognise the new one.

## 0.7.1 (2026-12-17)

- Translate: the camera box is back to its usual size (4:3 on phones, 16:9 on larger screens) instead of a tall portrait
  box that filled the page. The live video is a 9:16 strip in its middle, exactly what the model reads, and full screen
  shows the same strip centred.

## 0.7.0 (2026-12-17)

- New logo: a raised hand inside camera corners, above a subtitle line. It is the header and footer logo and the browser
  tab icon.
- Icons in every size the site needs, so it never looks blurry: `favicon.svg` and `favicon.ico` (16, 32 and 48 px);
  PNGs at 16 (drawn pixel by pixel), 32, 48, 96, 144 and 192 px for tabs, bookmarks and search engines; Apple touch
  icons at 120, 152, 167 and 180 px; and Android icons at 192, 384 and 512 px (plain and maskable) in a new
  `site.webmanifest`. `/favicon.ico` used to return the page itself.
- Shared links now show a preview card (WhatsApp, Facebook, LinkedIn, X): the logo, the name, "Live subtitles for
  Pakistani Sign Language" and an Urdu subtitle, from `og-image.png`. The page also has a description, a theme colour
  and the site's name for Google.
- Home, How it works: the subtitle over the signing clip is now in Urdu (کیا تم بھوکے ہو؟), right to left, like the
  app's real subtitles.
- Translate: the subtitle on the camera goes away as soon as the next sentence starts, and after 10 seconds with no new
  sentence (it stays in the transcript). A rejected sentence's possible matches also clear when the next one starts,
  and after 15 seconds if none is picked (nothing is saved for them; the sentence stays a rejection).
- Translate: removed "Log in to save your transcripts" under the transcript; the page is for logged-in users only.
- Translate: the camera view is now portrait (9:16), the shape of the videos the model was trained on, and the model
  reads exactly what it shows: each frame is cut to its centred 9:16 part and scaled to 360x640 before MediaPipe. The
  camera is asked for 720p so that part stays sharp. Full screen shows the same portrait view, centred.

## 0.6.0 (2026-12-16)

- Log in and sign up use a split screen on larger screens: the form on the right, and on the left a green panel that plays
  five of the model's sentences as Urdu subtitles, word by word. A header with the Raabta AI logo sits on top. Phones keep
  the single column with the welcome character.
- Home, How it works: a phone stays on screen while you scroll through three steps (you sign, we process it, you read it).
- Home, Our mission: a dark panel whose text fills in as you scroll; on tablets and laptops 22 dots beside it light up,
  one for each certified interpreter in Pakistan.
- Home: a larger headline that rises in line by line, sections that fade in as they come into view, and a closing band
  that opens to full width. All motion is light (position and fade only) and is off with reduced motion.
- About shows the gap: 1 certified interpreter for every 450,000 deaf people, with the three figures counting up.
- Removed from Home: "Inside Raabta AI", the old demo block, the figures (now on About) and the tips.

## 0.5.0 (2026-12-16)

- When the model is not sure, each sentence it may have been is a button on its own line. Picking one adds it to the
  transcript and sends it to the backend (`choose` on the socket), which saves it with the transcript.
- In full screen the status line and these options now show on the video, at the top, instead of being hidden.

## 0.4.0 (2026-12-13)

- MediaPipe runs in a Web Worker, off the main thread, so the page stays smooth while it reads poses.
- MediaPipe loads in the background as soon as someone is logged in, on any page, so Start on Translate no longer waits for the download. Opening Translate while it still loads shows "Loading the pose model…".
- The camera opens at 640x360 instead of 1280x720, and frames reach MediaPipe as GPU bitmaps instead of through a 2D canvas, so slow phones keep up with more frames.
- The fps on the camera is now the frames MediaPipe actually handles each second.

## 0.3.0 (2026-12-13)

- Translate uses the real PSL model: MediaPipe Holistic (body, both hands, 20 face points) replaces the upper-body pose model, sent to the backend's new socket protocol.
- A status line shows when a sentence is being signed and translated, and the sentences it may have been when the model is not sure.
- Urdu subtitles and transcript lines are shown right to left.

## 0.2.0 (2026-12-09)

- Repo renamed to `raabta-ai-frontend`; the site now deploys to `/var/www/raabta-ai-frontend` and is built against `raabta-ai-app.duckdns.org`.
- Every remaining Ishara name in code comments, docs, tests and templates is now Raabta AI.

## 0.1.0 (2026-12-09)

- Renamed the app to Raabta AI (logo, tab title, page copy, transcript file name).
- Home: removed the FAQ section and its footer link.
- Home: "How it works" now has three steps (Camera, Model, Subtitles).
- Home: the dataset note now only says it is verified by professional signers; removed the signer count, clip numbers and scope note.
- Home: the "About the project" button is now "About us".
- About: acknowledgements no longer name the interpreters' company or the number of signers.
- The app name now comes from one constant, `APP_NAME` in `src/core/constants/app.ts` (also fills the tab title through `vite.config.ts`). Never hardcode the name.
