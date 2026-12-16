import { mount, RouterLinkStub } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { KEY_FIGURES } from '@/core/constants/project'
import { INTERPRETER_DOTS, MISSION_TEXT } from '../../constants/homeContent'
import HomeWhy from './HomeWhy.vue'

describe('HomeWhy', () => {
  const wrapper = mount(HomeWhy, { global: { stubs: { RouterLink: RouterLinkStub } } })

  it('is the #why target with the mission heading', () => {
    expect(wrapper.find('section#why').exists()).toBe(true)
    expect(wrapper.find('h2').text()).toBe('Understood, without an interpreter.')
  })

  it('shows the mission one word per span, with the spaces kept', () => {
    expect(wrapper.findAll('.mission-word')).toHaveLength(MISSION_TEXT.split(' ').length)
    expect(wrapper.find('.mission-text').text().replace(/\s+/g, ' ')).toBe(MISSION_TEXT)
  })

  it('lights one dot per certified interpreter, and says so', () => {
    const interpreters = KEY_FIGURES.find((figure) => figure.label.includes('interpreters'))!.value

    expect(INTERPRETER_DOTS).toHaveLength(Number(interpreters))
    expect(wrapper.findAll('.lit-dot.is-lit')).toHaveLength(INTERPRETER_DOTS.length)
    expect(wrapper.text()).toContain(`${interpreters} lit dots: Pakistan's certified interpreters.`)
  })

  it('links to the About page', () => {
    expect(wrapper.findComponent(RouterLinkStub).props('to')).toBe('/about')
  })
})
