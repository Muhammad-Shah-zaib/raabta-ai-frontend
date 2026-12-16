import { mount, RouterLinkStub } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import HomeHero from './HomeHero.vue'

describe('HomeHero', () => {
  const wrapper = mount(HomeHero, { global: { stubs: { RouterLink: RouterLinkStub } } })

  it('has the headline, one line per mask', () => {
    expect(wrapper.findAll('h1 .hero-line').map((line) => line.text())).toEqual(['Sign it.', 'Read it instantly.'])
  })

  it('offers Start translating and a jump to the mission section', () => {
    expect(wrapper.findComponent(RouterLinkStub).props('to')).toBe('/translate')
    expect(wrapper.find('a[href="#why"]').exists()).toBe(true)
  })

  it('points down to how it works', () => {
    expect(wrapper.find('a[href="#how"]').text()).toBe('See how it works')
  })
})
