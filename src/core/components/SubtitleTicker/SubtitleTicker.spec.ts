import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import SubtitleTicker from './SubtitleTicker.vue'

describe('SubtitleTicker', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  const mountTicker = () =>
    mount(SubtitleTicker, { props: { sentences: ['Are you hungry?', 'Thank you.'], holdMs: 1000, processingMs: 500 } })

  it('shows the first sentence, one span per word', () => {
    const wrapper = mountTicker()

    expect(wrapper.findAll('.ticker-word').map((word) => word.text())).toEqual(['Are', 'you', 'hungry?'])
    expect(wrapper.find('.ticker-dots').classes()).not.toContain('is-on')
  })

  it('shows the processing dots, then the next sentence, then loops', async () => {
    const wrapper = mountTicker()

    await vi.advanceTimersByTimeAsync(1000 + 3 * 130)
    expect(wrapper.find('.ticker-dots').classes()).toContain('is-on')

    await vi.advanceTimersByTimeAsync(500)
    expect(wrapper.find('.ticker-line').text()).toBe('Thank you.')
    expect(wrapper.find('.ticker-dots').classes()).not.toContain('is-on')

    await vi.advanceTimersByTimeAsync(1000 + 2 * 130 + 500)
    expect(wrapper.find('.ticker-line').text()).toBe('Are you hungry?')
  })

  it('stays on one sentence when there is nothing to cycle', async () => {
    const wrapper = mount(SubtitleTicker, { props: { sentences: ['Hello.'] } })

    await vi.advanceTimersByTimeAsync(20000)
    expect(wrapper.find('.ticker-line').text()).toBe('Hello.')
  })
})
