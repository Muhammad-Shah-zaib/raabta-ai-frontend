import { ref, watch, type Ref } from 'vue'

/**
 * A figure such as "10 million" or "250,000" at `progress` (0 to 1) of its count up:
 * only the leading number moves, the rest ("million") stays.
 */
export function formatFigure(value: string, progress: number): string {
  const match = value.match(/^([\d,]+)(.*)$/)
  if (!match) return value
  const [, digits, rest] = match
  const current = Math.round(Number(digits.replaceAll(',', '')) * Math.min(Math.max(progress, 0), 1))
  return (digits.includes(',') ? current.toLocaleString('en-US') : String(current)) + rest
}

/**
 * Counts `value` up from zero the first time `start` turns true. Shows the final value
 * straight away when the user prefers reduced motion, or when nothing can tell us the
 * figure is on screen (no IntersectionObserver).
 */
export function useCountUp(value: string, start: Ref<boolean>, durationMs = 1400) {
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  const animate = !reducedMotion && typeof IntersectionObserver !== 'undefined'
  const display = ref(animate ? formatFigure(value, 0) : value)
  if (!animate) return display

  const stop = watch(start, (started) => {
    if (!started) return
    stop()
    const begin = performance.now()
    const tick = (now: number) => {
      const t = Math.min((now - begin) / durationMs, 1)
      display.value = formatFigure(value, 1 - (1 - t) ** 3) // ease out
      if (t < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })

  return display
}
