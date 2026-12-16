import { mount, RouterLinkStub } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { APP_NAME } from '@/core/constants/app'
import { SAMPLE_SENTENCES } from '@/core/constants/media'
import SplitLayout from './SplitLayout.vue'

describe('SplitLayout', () => {
  const wrapper = mount(SplitLayout, {
    slots: { default: '<p data-test="content">Hello</p>' },
    global: { stubs: { RouterLink: RouterLinkStub } },
  })

  it('renders the wordmark header first, without navigation, and the page', () => {
    expect(wrapper.find('div > header:first-child').text()).toContain(APP_NAME)
    expect(wrapper.find('header nav').exists()).toBe(false)
    expect(wrapper.find('main [data-test="content"]').text()).toBe('Hello')
  })

  it('has a decorative subtitles panel on the left, hidden from screen readers and below lg', () => {
    const panel = wrapper.find('aside')

    expect(panel.attributes('aria-hidden')).toBe('true')
    expect(panel.classes()).toEqual(expect.arrayContaining(['hidden', 'lg:block', 'lg:order-first']))
  })

  it('plays the sample sentences in Urdu, right to left', () => {
    const ticker = wrapper.find('aside .ticker')

    expect(ticker.attributes()).toMatchObject({ dir: 'rtl', lang: 'ur' })
    expect(ticker.find('.ticker-line').text()).toBe(SAMPLE_SENTENCES[0])
  })

  it('keeps the slim footer for phones only', () => {
    expect(wrapper.find('footer').classes()).toContain('lg:hidden')
  })
})
