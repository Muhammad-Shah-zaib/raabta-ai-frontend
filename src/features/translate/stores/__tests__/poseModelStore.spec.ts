import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPoseDetector, type PoseDetector } from '../../services/poseDetector'
import { usePoseModelStore } from '../poseModelStore'

vi.mock('../../services/poseDetector', () => ({ createPoseDetector: vi.fn() }))

const fakeDetector = (): PoseDetector => ({ detect: vi.fn(), close: vi.fn() })

describe('poseModelStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.mocked(createPoseDetector).mockReset()
  })

  it('loads once and shares the load between callers', async () => {
    const detector = fakeDetector()
    vi.mocked(createPoseDetector).mockResolvedValue(detector)
    const store = usePoseModelStore()

    const first = store.load()
    expect(store.isLoading).toBe(true)
    expect(await store.load()).toBe(detector)
    expect(await first).toBe(detector)

    expect(createPoseDetector).toHaveBeenCalledOnce()
    expect(store.detector).toBe(detector)
    expect(store.isLoading).toBe(false)
  })

  it('resolves null when loading fails, and the next load tries again', async () => {
    const detector = fakeDetector()
    vi.mocked(createPoseDetector).mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(detector)
    const store = usePoseModelStore()

    expect(await store.load()).toBeNull()
    expect(store.isLoading).toBe(false)
    expect(await store.load()).toBe(detector)
  })

  it('closes the model on logout, even one still loading', async () => {
    const loaded = fakeDetector()
    vi.mocked(createPoseDetector).mockResolvedValueOnce(loaded)
    const store = usePoseModelStore()
    await store.load()

    store.unload()
    expect(loaded.close).toHaveBeenCalled()
    expect(store.detector).toBeNull()

    let finish!: (detector: PoseDetector) => void
    vi.mocked(createPoseDetector).mockReturnValueOnce(new Promise((resolve) => (finish = resolve)))
    const late = fakeDetector()
    const pending = store.load()
    store.unload()
    finish(late)

    expect(await pending).toBeNull()
    expect(late.close).toHaveBeenCalled()
    expect(store.detector).toBeNull()
    expect(store.isLoading).toBe(false)
  })
})
