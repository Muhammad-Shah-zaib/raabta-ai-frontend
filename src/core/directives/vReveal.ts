import type { Directive } from 'vue'

const observers = new WeakMap<Element, IntersectionObserver>()

/**
 * `v-reveal` fades an element up the first time it scrolls into view (styles: `.reveal` in
 * main.css). An optional number delays it in ms, to stagger cards: `v-reveal="index * 80"`.
 * Without IntersectionObserver the element is left alone, so it always shows.
 */
export const vReveal: Directive<HTMLElement, number | undefined> = {
  mounted(el, { value }) {
    if (typeof IntersectionObserver === 'undefined') return
    el.classList.add('reveal')
    if (value) el.style.setProperty('--reveal-delay', `${value}ms`)

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        el.classList.add('is-revealed')
        observer.disconnect()
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    observer.observe(el)
    observers.set(el, observer)
  },
  unmounted(el) {
    observers.get(el)?.disconnect()
  },
}
