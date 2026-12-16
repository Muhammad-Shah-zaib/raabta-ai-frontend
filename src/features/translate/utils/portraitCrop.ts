import { PORTRAIT_FRAME } from '../constants/translation'

/**
 * The centred portrait part of a width x height camera frame, in the model's shape (9:16): what the
 * camera box shows (object-cover centres the same part) and what MediaPipe reads.
 */
export function portraitCrop(width: number, height: number) {
  const ratio = PORTRAIT_FRAME.width / PORTRAIT_FRAME.height
  const sw = Math.min(width, Math.round(height * ratio))
  const sh = Math.min(height, Math.round(width / ratio))
  return { sx: Math.round((width - sw) / 2), sy: Math.round((height - sh) / 2), sw, sh }
}
