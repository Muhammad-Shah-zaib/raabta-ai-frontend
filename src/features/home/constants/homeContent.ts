// Copy for the home page sections that only Home uses.

import { APP_NAME } from '@/core/constants/app'

// The three steps of the "How it works" scroll story. `status` is the chip on the phone.
export const STORY_STEPS = [
  {
    status: 'Camera on',
    title: 'You sign.',
    text: 'Open your camera and sign a sentence in Pakistani Sign Language, on a phone or a laptop. Nothing to install.',
  },
  {
    status: 'Processing',
    title: 'We process it.',
    text: `${APP_NAME} follows your signing and works out the sentence, in a moment.`,
  },
  {
    status: 'Subtitles',
    title: 'You read it.',
    text: 'The sentence appears as text, ready to read or save.',
  },
]

// The mission, filled in word by word as it scrolls past.
export const MISSION_TEXT =
  "A Deaf person in Pakistan shouldn't need an interpreter to be understood at a hospital, a bank or a classroom. So we built something anyone can open in a browser, with no special hardware and no appointment."

// Where the mission panel's lit dots sit, one per certified interpreter in Pakistan (22, see
// KEY_FIGURES). [x, y] in % of the panel; each is snapped onto the panel's dot grid. Listed in
// the order they light up, scattered so no area fills first.
export const INTERPRETER_DOTS: [number, number][] = [
  [82, 12], [14, 64], [58, 88], [91, 46], [33, 22], [70, 58], [6, 34], [47, 6],
  [88, 80], [24, 92], [64, 30], [40, 52], [95, 22], [10, 8], [76, 70], [52, 72],
  [30, 40], [84, 94], [18, 78], [68, 4], [44, 96], [96, 62],
]
