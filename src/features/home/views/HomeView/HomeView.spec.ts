import { mount, RouterLinkStub } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { DEMO_VIDEO } from '@/core/constants/media'
import HomeView from './HomeView.vue'

describe('HomeView', () => {
  const wrapper = mount(HomeView, { global: { stubs: { RouterLink: RouterLinkStub } } })

  it('renders the hero headline', () => {
    expect(wrapper.find('h1').text()).toContain('Sign it.')
    expect(wrapper.find('h1').text()).toContain('Read it instantly.')
  })

  it('has hero links to the how and why sections', () => {
    expect(wrapper.find('a[href="#how"]').exists()).toBe(true)
    expect(wrapper.find('a[href="#why"]').exists()).toBe(true)
  })

  it('tells how it works with the demo clip, before the mission', () => {
    expect(wrapper.find('#how ~ #why').exists()).toBe(true)
    expect(wrapper.find('#how video').attributes('src')).toBe(DEMO_VIDEO.src)
  })

  it('no longer explains the model or the dataset internals', () => {
    expect(wrapper.find('#inside').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('Our own dataset, our own model.')
  })

  it('leaves the key figures to About and the tips to Translate, and links to About', () => {
    expect(wrapper.text()).not.toContain('1 certified interpreter for every')
    expect(wrapper.findAllComponents(RouterLinkStub).map((link) => link.props('to'))).toContain('/about')
    expect(wrapper.text()).not.toContain('Get the best results.')
    expect(wrapper.text()).not.toContain('Upper body in frame')
  })

  it('shows who it is for and ends with a call to try it', () => {
    expect(wrapper.text()).toContain("Who it's for")
    expect(wrapper.text()).toContain('Ready to try it?')
    expect(wrapper.findAllComponents(RouterLinkStub).map((link) => link.props('to'))).toContain('/translate')
  })
})
