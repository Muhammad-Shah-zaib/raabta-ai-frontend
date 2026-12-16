import { mount, RouterLinkStub } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { APP_NAME } from '@/core/constants/app'
import AboutView from './AboutView.vue'

describe('AboutView', () => {
  const wrapper = mount(AboutView, { global: { stubs: { RouterLink: RouterLinkStub } } })

  it('opens with the hero headline', () => {
    expect(wrapper.find('h1').text()).toBe(`The people behind ${APP_NAME}.`)
  })

  it('is about the people: the team in the hero, then why we built it, then thanks', () => {
    expect(wrapper.findAll('h2').map((h) => h.text())).toEqual([
      '1 certified interpreter for every 450,000 deaf people.',
      'Acknowledgements',
      'See it for yourself.',
    ])
  })

  it('leaves the model details to the home page', () => {
    expect(wrapper.find('figure svg').exists()).toBe(false)
    expect(wrapper.find('ol').exists()).toBe(false)
  })

  it('introduces the supervisor, then the three team members', () => {
    expect(wrapper.findAll('ul li h3').map((h) => h.text())).toEqual([
      'Dr Neelma Naz',
      'Quratulain Azhar',
      'Huda Noor',
      'Muhammad Shahzaib',
    ])
  })

  it('still ends with the "See it for yourself." call to action linking to Translate and Home', () => {
    const links = wrapper.findAllComponents(RouterLinkStub).map((link) => link.props('to'))

    expect(links).toContain('/translate')
    expect(links).toContain('/home')
  })
})
