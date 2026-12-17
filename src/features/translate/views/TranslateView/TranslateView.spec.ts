import { createPinia } from 'pinia'
import { flushPromises, mount, RouterLinkStub } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { usePoseModelStore } from '../../stores/poseModelStore'
import { useTranscriptStore } from '../../stores/transcriptStore'
import { createPoseDetector, type PoseDetector } from '../../services/poseDetector'
import { connectTranslationSocket, type SentenceResult } from '../../services/translationSocket'
import { NOTICE_SECONDS, SUBTITLE_SECONDS } from '../../constants/translation'
import TranslateView from './TranslateView.vue'

vi.mock('../../services/poseDetector', () => ({
  createPoseDetector: vi.fn().mockResolvedValue({ detect: vi.fn(), close: vi.fn() }),
}))
vi.mock('../../services/translationSocket', () => ({
  connectTranslationSocket: vi.fn(async ({ onConnectedChange }) => {
    onConnectedChange(true)
    return { sendFrame: vi.fn(), choose: vi.fn(), close: () => onConnectedChange(false) }
  }),
}))

const sentence = (overrides: Partial<SentenceResult> = {}): SentenceResult => ({
  request_id: 'request-1',
  status: 'accepted',
  text: 'How are you?',
  sentence_id: '18',
  glosses: [],
  rejection_reason: null,
  possible_matches: [],
  message: null,
  ...overrides,
})

const mountView = () =>
  mount(TranslateView, { global: { stubs: { RouterLink: RouterLinkStub }, plugins: [createPinia()] } })

function mockCamera(cameraLabels: string[] = ['Integrated Camera']) {
  const track = { stop: vi.fn() }
  const getUserMedia = vi.fn().mockResolvedValue({ getTracks: () => [track] })
  const enumerateDevices = vi.fn().mockResolvedValue(cameraLabels.map((label) => ({ kind: 'videoinput', label })))
  Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia, enumerateDevices }, configurable: true })
  return { getUserMedia, track }
}

const startCamera = async (wrapper: ReturnType<typeof mountView>) => {
  await wrapper.findAll('button').find((b) => b.text() === 'Start')!.trigger('click')
  await flushPromises()
}

afterEach(() => {
  Reflect.deleteProperty(navigator, 'mediaDevices')
})

describe('TranslateView', () => {
  it('renders the page title, model status and an empty transcript', () => {
    const wrapper = mountView()

    expect(wrapper.find('h1').text()).toBe('Translate')
    expect(wrapper.text()).toContain('Model offline')
    expect(wrapper.text()).toContain('Subtitles will appear here as you sign.')
  })

  it('starts with the camera off: placeholder shown, no video, no pipeline card', () => {
    const wrapper = mountView()

    expect(wrapper.find('video').exists()).toBe(false)
    expect(wrapper.text()).toContain('Camera is off')
    expect(wrapper.text()).not.toContain('How it works')
  })

  it('loads MediaPipe with a spinner first, then opens the camera', async () => {
    const { getUserMedia } = mockCamera()
    let ready!: (detector: PoseDetector) => void
    vi.mocked(createPoseDetector).mockReturnValueOnce(new Promise((resolve) => (ready = resolve)))
    const wrapper = mountView()

    await wrapper.findAll('button').find((b) => b.text() === 'Start')!.trigger('click')

    expect(wrapper.text()).toContain('Loading the pose model…')
    expect(wrapper.findAll('button').find((b) => b.text() === 'Loading…')!.attributes('disabled')).toBeDefined()
    expect(getUserMedia).not.toHaveBeenCalled()

    ready({ detect: vi.fn(), close: vi.fn() })
    await flushPromises()

    expect(wrapper.text()).not.toContain('Loading the pose model…')
    expect(getUserMedia).toHaveBeenCalledOnce()
    expect(wrapper.text()).toContain('Stop')
  })

  it('shows the background MediaPipe download on arrival, before Start is pressed', async () => {
    let ready!: (detector: PoseDetector) => void
    vi.mocked(createPoseDetector).mockReturnValueOnce(new Promise((resolve) => (ready = resolve)))
    const wrapper = mountView()
    // What main.ts does once someone is logged in, on any page.
    void usePoseModelStore().load()
    await wrapper.vm.$nextTick()

    expect(wrapper.text()).toContain('Loading the pose model…')
    expect(wrapper.findAll('button').find((b) => b.text() === 'Loading…')!.attributes('disabled')).toBeDefined()

    ready({ detect: vi.fn(), close: vi.fn() })
    await flushPromises()

    expect(wrapper.text()).not.toContain('Loading the pose model…')
    expect(wrapper.findAll('button').some((b) => b.text() === 'Start')).toBe(true)
  })

  it('shows an error and keeps the camera closed when MediaPipe fails to load', async () => {
    const { getUserMedia } = mockCamera()
    vi.mocked(createPoseDetector).mockRejectedValueOnce(new Error('offline'))
    const wrapper = mountView()

    await startCamera(wrapper)

    expect(wrapper.find('[role="alert"]').text()).toContain('Could not load the pose model')
    expect(getUserMedia).not.toHaveBeenCalled()
  })

  it('connects to the model while the camera runs and shows the sentences it sends', async () => {
    mockCamera()
    const wrapper = mountView()
    await startCamera(wrapper)

    expect(wrapper.text()).toContain('Model connected')

    const { onSentence } = vi.mocked(connectTranslationSocket).mock.lastCall![0]
    onSentence(sentence())
    await wrapper.vm.$nextTick()
    expect(wrapper.find('[aria-live]').text()).toBe('How are you?')

    await wrapper.findAll('button').find((b) => b.text() === 'Stop')!.trigger('click')
    expect(wrapper.text()).toContain('Model offline')
  })

  it('shows when a sentence is being signed and read', async () => {
    mockCamera()
    const wrapper = mountView()
    await startCamera(wrapper)
    const { onState } = vi.mocked(connectTranslationSocket).mock.lastCall![0]

    onState('signing')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('[data-sign-status]').text()).toBe('Reading your signs…')

    onState('processing')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('[data-sign-status]').text()).toBe('Translating the sentence…')

    onState('idle')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('[data-sign-status]').exists()).toBe(false)
  })

  it('clears the last subtitle and possible matches once the next sentence starts', async () => {
    mockCamera()
    const wrapper = mountView()
    await startCamera(wrapper)
    const { onSentence, onState } = vi.mocked(connectTranslationSocket).mock.lastCall![0]

    onSentence(sentence())
    await wrapper.vm.$nextTick()
    expect(wrapper.find('[aria-live]').text()).toBe('How are you?')

    onState('signing')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('[aria-live]').exists()).toBe(false)
    expect(useTranscriptStore().current?.text).toBe('How are you?')

    const matches = [{ sentence_id: '30', text: 'میں بیمار ہوں' }]
    onSentence(sentence({ status: 'rejected', text: null, possible_matches: matches }))
    onState('idle')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('[data-sign-status]').text()).toContain('It may be:')
    // The new sentence was not recognised: the old subtitle does not come back.
    expect(wrapper.find('[aria-live]').exists()).toBe(false)

    // The next sentence starts and ends without an answer: the old options stay gone.
    onState('signing')
    onState('idle')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('[data-sign-status]').exists()).toBe(false)
    expect(wrapper.find('[aria-live]').exists()).toBe(false)

    // A recognised sentence shows again.
    onState('signing')
    onSentence(sentence({ text: 'آپ کیسے ہیں؟' }))
    onState('idle')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('[aria-live]').text()).toBe('آپ کیسے ہیں؟')
  })

  it('closes the possible matches for good on "None of these", saving nothing', async () => {
    mockCamera()
    const wrapper = mountView()
    await startCamera(wrapper)
    const { onSentence, onState } = vi.mocked(connectTranslationSocket).mock.lastCall![0]
    const socket = await vi.mocked(connectTranslationSocket).mock.results.at(-1)!.value
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      const matches = [{ sentence_id: '30', text: 'میں بیمار ہوں' }, { sentence_id: '18', text: 'آپ کیسے ہیں؟' }]
      onSentence(sentence({ request_id: 'unsure-1', status: 'rejected', text: null, possible_matches: matches }))
      onState('idle')
      await wrapper.vm.$nextTick()
      const none = wrapper.find('[data-sign-status]').findAll('button').find((b) => b.text() === 'None of these')!
      await none.trigger('click')
      expect(wrapper.find('[data-sign-status]').exists()).toBe(false)

      // Nothing brings them back: a sentence too short to answer, the old timer, full screen.
      onState('signing')
      onState('idle')
      vi.advanceTimersByTime(NOTICE_SECONDS * 1000)
      await wrapper.findAll('button').find((b) => b.attributes('aria-label') === 'Full screen')!.trigger('click')
      await flushPromises()
      expect(wrapper.find('[data-sign-status]').exists()).toBe(false)
      expect(wrapper.text()).not.toContain('میں بیمار ہوں')
      expect(socket.choose).not.toHaveBeenCalled()
      expect(useTranscriptStore().current).toBeNull()
    } finally {
      vi.useRealTimers()
    }
  })

  it('hides the possible matches after a while with no new sentence', async () => {
    mockCamera()
    const wrapper = mountView()
    await startCamera(wrapper)
    const { onSentence } = vi.mocked(connectTranslationSocket).mock.lastCall![0]
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      const matches = [{ sentence_id: '30', text: 'میں بیمار ہوں' }]
      onSentence(sentence({ status: 'rejected', text: null, possible_matches: matches }))
      await wrapper.vm.$nextTick()
      vi.advanceTimersByTime(NOTICE_SECONDS * 1000 - 1)
      await wrapper.vm.$nextTick()
      expect(wrapper.find('[data-sign-status]').findAll('button')).toHaveLength(2)

      vi.advanceTimersByTime(1)
      await wrapper.vm.$nextTick()
      expect(wrapper.find('[data-sign-status]').exists()).toBe(false)
      expect(useTranscriptStore().current).toBeNull()

      // A new notice shows for the full time again.
      onSentence(sentence({ status: 'rejected', text: null, possible_matches: matches }))
      await wrapper.vm.$nextTick()
      vi.advanceTimersByTime(NOTICE_SECONDS * 1000 - 1)
      await wrapper.vm.$nextTick()
      expect(wrapper.find('[data-sign-status]').exists()).toBe(true)
    } finally {
      vi.useRealTimers()
    }
  })

  it('hides the subtitle after a while with no new sentence, but keeps it in the transcript', async () => {
    mockCamera()
    const wrapper = mountView()
    await startCamera(wrapper)
    const { onSentence } = vi.mocked(connectTranslationSocket).mock.lastCall![0]
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      onSentence(sentence())
      await wrapper.vm.$nextTick()
      vi.advanceTimersByTime(SUBTITLE_SECONDS * 1000 - 1)
      await wrapper.vm.$nextTick()
      expect(wrapper.find('[aria-live]').text()).toBe('How are you?')

      vi.advanceTimersByTime(1)
      await wrapper.vm.$nextTick()
      expect(wrapper.find('[aria-live]').exists()).toBe(false)
      expect(useTranscriptStore().current?.text).toBe('How are you?')

      // The next sentence shows for the full time again.
      onSentence(sentence({ text: 'آپ کیسے ہیں؟' }))
      await wrapper.vm.$nextTick()
      expect(wrapper.find('[aria-live]').text()).toBe('آپ کیسے ہیں؟')
    } finally {
      vi.useRealTimers()
    }
  })

  it('keeps a rejected sentence out of the transcript and lists the possible matches', async () => {
    mockCamera()
    const wrapper = mountView()
    await startCamera(wrapper)
    const { onSentence } = vi.mocked(connectTranslationSocket).mock.lastCall![0]

    const matches = [{ sentence_id: '30', text: 'میں بیمار ہوں' }, { sentence_id: '18', text: 'آپ کیسے ہیں؟' }]
    onSentence(sentence({ status: 'rejected', text: null, rejection_reason: 'insufficient_margin', possible_matches: matches }))
    await wrapper.vm.$nextTick()
    const notice = wrapper.find('[data-sign-status]')
    expect(notice.text()).toContain('Not sure what was signed. It may be:')
    expect(notice.findAll('button').map((option) => option.text())).toEqual(['میں بیمار ہوں', 'آپ کیسے ہیں؟', 'None of these'])
    expect(useTranscriptStore().current).toBeNull()

    onSentence(sentence({ status: 'rejected', text: null, rejection_reason: 'insufficient_input_quality' }))
    await wrapper.vm.$nextTick()
    expect(wrapper.find('[data-sign-status]').text()).toBe('Could not read that sentence. Please sign it again.')

    onSentence(sentence({ text: 'میرا بھائی مجھ سے چھوٹا ہے' }))
    await wrapper.vm.$nextTick()
    expect(wrapper.find('[data-sign-status]').exists()).toBe(false)
    expect(wrapper.find('[aria-live]').text()).toBe('میرا بھائی مجھ سے چھوٹا ہے')
    expect(wrapper.find('[aria-live]').attributes('dir')).toBe('auto')
  })

  it('adds a picked possible match to the transcript and tells the backend', async () => {
    mockCamera()
    const wrapper = mountView()
    await startCamera(wrapper)
    const { onSentence } = vi.mocked(connectTranslationSocket).mock.lastCall![0]
    const socket = await vi.mocked(connectTranslationSocket).mock.results.at(-1)!.value

    const matches = [{ sentence_id: '30', text: 'میں بیمار ہوں' }, { sentence_id: '18', text: 'آپ کیسے ہیں؟' }]
    onSentence(sentence({ request_id: 'unsure-1', status: 'rejected', text: null, possible_matches: matches }))
    await wrapper.vm.$nextTick()
    await wrapper.find('[data-sign-status]').findAll('button')[1]!.trigger('click')

    expect(socket.choose).toHaveBeenCalledWith('unsure-1', '18')
    expect(useTranscriptStore().current?.text).toBe('آپ کیسے ہیں؟')
    expect(wrapper.find('[data-sign-status]').exists()).toBe(false)
  })

  it('opens the camera on Start and releases it on Stop', async () => {
    const { getUserMedia, track } = mockCamera()
    const wrapper = mountView()
    const toggle = () => wrapper.findAll('button').find((b) => ['Stop', 'Start'].includes(b.text()))!

    expect(toggle().text()).toBe('Start')
    expect(wrapper.text()).toContain('Paused')

    await toggle().trigger('click')
    await flushPromises()

    expect(getUserMedia).toHaveBeenCalledOnce()
    expect(toggle().text()).toBe('Stop')
    expect(wrapper.text()).toContain('Live')
    expect(wrapper.find('video').exists()).toBe(true)

    await toggle().trigger('click')

    expect(track.stop).toHaveBeenCalled()
    expect(toggle().text()).toBe('Start')
    expect(wrapper.find('video').exists()).toBe(false)
  })

  it('hides the switch-camera button on a device with only a front camera (laptop)', async () => {
    mockCamera(['Integrated Camera'])
    const wrapper = mountView()
    await startCamera(wrapper)

    expect(wrapper.find('button[aria-label="Switch camera"]').exists()).toBe(false)
  })

  it('shows the switch-camera button when a back camera is detected and opens it', async () => {
    const { getUserMedia } = mockCamera(['camera2 1, facing front', 'camera2 0, facing back'])
    const wrapper = mountView()
    await startCamera(wrapper)

    const switchButton = wrapper.find('button[aria-label="Switch camera"]')
    expect(switchButton.exists()).toBe(true)

    await switchButton.trigger('click')
    await flushPromises()

    expect(getUserMedia).toHaveBeenLastCalledWith(
      expect.objectContaining({ video: expect.objectContaining({ facingMode: 'environment' }) }),
    )
  })

  it('shows an error when camera permission is denied', async () => {
    const getUserMedia = vi.fn().mockRejectedValue(new DOMException('denied', 'NotAllowedError'))
    Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia }, configurable: true })
    const wrapper = mountView()

    await wrapper.findAll('button').find((b) => b.text() === 'Start')!.trigger('click')
    await flushPromises()

    expect(wrapper.find('[role="alert"]').text()).toContain('permission was denied')
    expect(wrapper.text()).toContain('Paused')
  })

  it('hides the text size buttons for now and keeps the default caption size', async () => {
    const wrapper = mountView()
    useTranscriptStore().addSentence('Hello.', 1)
    await wrapper.vm.$nextTick()

    expect(wrapper.find('button[aria-label="Increase text size"]').exists()).toBe(false)
    expect(wrapper.find('[aria-live]').attributes('style')).toContain('28px')
  })

  it('keeps Start/Stop and switch camera on the stage in full screen, and exits again', async () => {
    mockCamera(['camera2 1, facing front', 'camera2 0, facing back'])
    const wrapper = mountView()
    await startCamera(wrapper)
    const stage = () => wrapper.find('.bg-stage')

    // jsdom has no element Fullscreen API, so this takes the iPhone path: the stage covers the page.
    await wrapper.find('button[aria-label="Full screen"]').trigger('click')
    await flushPromises()

    expect(stage().classes()).toContain('fixed')
    expect(stage().find('button[aria-label="Switch camera"]').exists()).toBe(true)
    expect(stage().findAll('button').some((b) => b.text() === 'Stop')).toBe(true)

    await stage().find('button[aria-label="Exit full screen"]').trigger('click')
    expect(stage().classes()).not.toContain('fixed')
    expect(stage().find('button[aria-label="Exit full screen"]').exists()).toBe(false)
  })

  it('leaves the page-wide full screen with Escape', async () => {
    const wrapper = mountView()
    await wrapper.find('button[aria-label="Full screen"]').trigger('click')
    await flushPromises()
    expect(wrapper.find('.bg-stage').classes()).toContain('fixed')

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.bg-stage').classes()).not.toContain('fixed')
  })
})
