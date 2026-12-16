# Changelog

Raabta AI has one version for the whole app: the frontend and the backend always share the same number. When either repo changes for a release, bump `version` in both `package.json` files to the same value and add an entry to both changelogs (a repo with no changes notes that). The version is for our records only and is not shown in the app.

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
