// Demo clip ("Are you hungry?") served from public/Videos. 720x1280 portrait H.264,
// re-encoded from the original phone recording (PXL_20260901_061002315.TS.mp4).
export const DEMO_VIDEO = {
  src: '/Videos/are-you-hungry.mp4',
  poster: '/Videos/are-you-hungry-poster.jpg',
  label: 'A man signing "Are you hungry?" in Pakistani Sign Language',
  // The subtitle shown over the clip, in Urdu like the app's real subtitles (sentence 1 of the bank).
  caption: 'کیا تم بھوکے ہو؟',
}

// Five of the model's 65 sentences (MODEL/model_check/reports/sentence_bank.json, ids 1, 39,
// 57, 18 and 6), shown in a loop on the log in and sign up panel: are you hungry, I don't like
// this, my brother is younger than me, how are you, I am learning sign language.
export const SAMPLE_SENTENCES = [
  'کیا تم بھوکے ہو؟',
  'مجھے یہ پسند نہیں.',
  'میرا بھائی مجھ سے چھوٹا ہے',
  'آپ کیسے ہیں؟',
  'میں اشاروں کی زبان سیکھ رہا ہوں.',
]
