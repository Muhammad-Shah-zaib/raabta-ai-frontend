import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

interface InViewOptions {
  /** Grows or shrinks the viewport box, as in IntersectionObserver (`'200px 0px'` starts early). */
  rootMargin?: string
  /** Stay true after the first time the element is seen. */
  once?: boolean
}

/**
 * Whether `target` is on screen. Without IntersectionObserver (old browsers, jsdom) it is
 * simply true, so content that waits for it still shows.
 */
export function useInView(target: Ref<Element | null>, options: InViewOptions = {}) {
  const inView = ref(false)
  let observer: IntersectionObserver | undefined

  onMounted(() => {
    if (!target.value) return
    if (typeof IntersectionObserver === 'undefined') {
      inView.value = true
      return
    }
    observer = new IntersectionObserver(
      ([entry]) => {
        inView.value = entry.isIntersecting
        if (entry.isIntersecting && options.once) observer?.disconnect()
      },
      { rootMargin: options.rootMargin ?? '0px' },
    )
    observer.observe(target.value)
  })

  onBeforeUnmount(() => observer?.disconnect())

  return inView
}
