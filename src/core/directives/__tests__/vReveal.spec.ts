import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, withDirectives } from 'vue'
import { vReveal } from '../vReveal'

type Callback = (entries: Partial<IntersectionObserverEntry>[]) => void

const Probe = (delay?: number) =>
  defineComponent({ render: () => withDirectives(h('p', 'Hello'), [[vReveal, delay]]) })

describe('vReveal', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('leaves the element visible without IntersectionObserver', () => {
    const wrapper = mount(Probe())

    expect(wrapper.find('p').classes()).not.toContain('reveal')
  })

  it('hides the element until it is on screen, then reveals it once', () => {
    let callback: Callback = () => {}
    const disconnect = vi.fn()
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(cb: Callback) {
          callback = cb
        }
        observe() {}
        disconnect = disconnect
      },
    )
    const p = mount(Probe(180)).find('p')

    expect(p.classes()).toContain('reveal')
    expect(p.attributes('style')).toContain('--reveal-delay: 180ms')

    callback([{ isIntersecting: false }])
    expect(p.classes()).not.toContain('is-revealed')

    callback([{ isIntersecting: true }])
    expect(p.classes()).toContain('is-revealed')
    expect(disconnect).toHaveBeenCalled()
  })
})
