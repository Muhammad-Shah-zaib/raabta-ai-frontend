import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SignStatus from './SignStatus.vue'

const options = [
  { sentence_id: '30', text: 'میں بیمار ہوں' },
  { sentence_id: '18', text: 'آپ کیسے ہیں؟' },
]

describe('SignStatus', () => {
  it('shows each possible match as its own button and emits the one picked', async () => {
    const wrapper = mount(SignStatus, { props: { icon: 'mdi:help-circle-outline', text: 'It may be:', options } })

    const buttons = wrapper.findAll('button')
    expect(buttons.map((button) => button.text())).toEqual(['میں بیمار ہوں', 'آپ کیسے ہیں؟', 'None of these'])
    expect(buttons[0]!.attributes('dir')).toBe('auto')

    await buttons[1]!.trigger('click')
    expect(wrapper.emitted('choose')).toEqual([[options[1]]])
  })

  it('emits dismiss for "None of these"', async () => {
    const wrapper = mount(SignStatus, { props: { icon: 'mdi:help-circle-outline', text: 'It may be:', options } })

    await wrapper.findAll('button').at(-1)!.trigger('click')
    expect(wrapper.emitted('dismiss')).toEqual([[]])
    expect(wrapper.emitted('choose')).toBeUndefined()
  })

  it('shows only the text when there is nothing to pick', () => {
    const wrapper = mount(SignStatus, { props: { icon: 'mdi:dots-horizontal', text: 'Translating the sentence…', options: [] } })

    expect(wrapper.text()).toBe('Translating the sentence…')
    expect(wrapper.find('button').exists()).toBe(false)
  })
})
