import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { DEMO_VIDEO } from '@/core/constants/media'
import { STORY_STEPS } from '../../constants/homeContent'
import HomeStory from './HomeStory.vue'

describe('HomeStory', () => {
  const wrapper = mount(HomeStory)

  it('is the #how target', () => {
    expect(wrapper.find('section#how h2').text()).toBe('From signing to subtitles.')
  })

  it('lists the three steps in order, without naming the model', () => {
    expect(wrapper.findAll('ol li h3').map((h) => h.text())).toEqual(STORY_STEPS.map((step) => step.title))
    expect(wrapper.find('ol').text()).not.toMatch(/model/i)
  })

  it('plays the demo clip in the phone, with its subtitle', () => {
    expect(wrapper.find('.story-phone video').attributes('src')).toBe(DEMO_VIDEO.src)
    expect(wrapper.find('.story-caption').text()).toBe(DEMO_VIDEO.caption)
  })

  it('shows the subtitle in Urdu, right to left', () => {
    const caption = wrapper.find('.story-caption')
    expect(caption.attributes('dir')).toBe('rtl')
    expect(caption.attributes('lang')).toBe('ur')
    expect(caption.text()).toBe('کیا تم بھوکے ہو؟')
  })

  it('starts on the first step', () => {
    expect(wrapper.find('.story-phone').attributes('data-step')).toBe('0')
    expect(wrapper.find('.story-chip').text()).toBe(STORY_STEPS[0].status)
    expect(wrapper.find('ol li.is-active h3').text()).toBe(STORY_STEPS[0].title)
  })
})
