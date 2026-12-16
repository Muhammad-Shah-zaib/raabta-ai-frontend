import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import { formatFigure, useCountUp } from '../useCountUp'

describe('formatFigure', () => {
  it('counts only the leading number and keeps the words after it', () => {
    expect(formatFigure('10 million', 0)).toBe('0 million')
    expect(formatFigure('10 million', 0.5)).toBe('5 million')
    expect(formatFigure('10 million', 1)).toBe('10 million')
  })

  it('keeps thousands separators when the figure has them', () => {
    expect(formatFigure('250,000', 0.5)).toBe('125,000')
    expect(formatFigure('250,000', 1)).toBe('250,000')
  })

  it('clamps progress and leaves non-numbers alone', () => {
    expect(formatFigure('22', 2)).toBe('22')
    expect(formatFigure('22', -1)).toBe('0')
    expect(formatFigure('many', 0.5)).toBe('many')
  })
})

describe('useCountUp', () => {
  it('shows the final value when it cannot tell the figure is on screen', () => {
    // jsdom has no IntersectionObserver.
    const Probe = defineComponent({
      setup() {
        const display = useCountUp('250,000', ref(false))
        return () => h('p', display.value)
      },
    })

    expect(mount(Probe).text()).toBe('250,000')
  })
})
