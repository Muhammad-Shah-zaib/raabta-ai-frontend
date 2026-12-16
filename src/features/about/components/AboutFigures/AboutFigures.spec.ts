import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { KEY_FIGURES } from '@/core/constants/project'
import AboutFigures from './AboutFigures.vue'

describe('AboutFigures', () => {
  const wrapper = mount(AboutFigures)

  it('leads with the ratio, counting certified interpreters only', () => {
    expect(wrapper.find('h2').text()).toBe('1 certified interpreter for every 450,000 deaf people.')
  })

  it('shows every key figure with its label', () => {
    const rows = wrapper.findAll('li')

    expect(rows).toHaveLength(KEY_FIGURES.length)
    KEY_FIGURES.forEach((figure, index) => {
      expect(rows[index].find('.figure-value [aria-hidden]').text()).toBe(figure.value)
      expect(rows[index].find('.sr-only').text()).toBe(figure.value)
      expect(rows[index].text()).toContain(figure.label)
    })
  })

  it('notes that more people interpret without a certificate', () => {
    expect(wrapper.findAll('li')[2].text()).toContain('Many more people interpret without a certificate.')
  })

  it('says the dataset is verified', () => {
    expect(wrapper.text()).toContain('Our dataset is verified by professional signers.')
  })
})
