/// <reference lib="webworker" />
/**
 * Runs MediaPipe Holistic off the main thread, so the page stays smooth while it works.
 * Started by createPoseDetector(): it loads the model and posts { type: 'ready' } (or 'error'),
 * then answers every { frame, timestamp } with { type: 'pose', pose }.
 */
import { FilesetResolver, HolisticLandmarker, type NormalizedLandmark } from '@mediapipe/tasks-vision'
import { createLogger } from '@/core/utils/logger'
import { BODY_POINT_COUNT, FACE_MESH_POINTS, HOLISTIC_MODEL_URL, MEDIAPIPE_WASM_URL } from '../constants/translation'
import type { HolisticPose } from './poseDetector'

const log = createLogger('mediapipe')

// Four decimals is well under a pixel and keeps each message small.
const round = (value: number) => Math.round(value * 10000) / 10000
const xy = (points: NormalizedLandmark[] | undefined) => points?.map(({ x, y }) => [round(x), round(y)]) ?? null

let landmarker: HolisticLandmarker | null = null
let personInFrame = false

async function load() {
  const loadStart = performance.now()
  // true: the ES module build of the runtime, the only one a module worker can load.
  const fileset = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL, true)
  landmarker = await HolisticLandmarker.createFromOptions(fileset, {
    baseOptions: { modelAssetPath: HOLISTIC_MODEL_URL, delegate: 'GPU' },
    runningMode: 'VIDEO',
  })
  log.info(`holistic model ready in ${Math.round(performance.now() - loadStart)} ms`)
}

function detect(frame: ImageBitmap, timestamp: number): HolisticPose {
  let result: HolisticPose = { pose: null, left: null, right: null, face: null }
  // The result is only valid inside the callback, so copy it out.
  landmarker!.detectForVideo(frame, timestamp, (holistic) => {
    const body = holistic.poseLandmarks[0]
    const face = holistic.faceLandmarks[0]
    result = {
      pose: body?.slice(0, BODY_POINT_COUNT).map(({ x, y, visibility }) => [round(x), round(y), round(visibility ?? 0)]) ?? null,
      left: xy(holistic.leftHandLandmarks[0]),
      right: xy(holistic.rightHandLandmarks[0]),
      face: face ? xy(FACE_MESH_POINTS.map((index) => face[index])) : null,
    }
  })
  if (personInFrame !== (result.pose !== null)) {
    personInFrame = result.pose !== null
    log.info(personInFrame ? 'person in frame' : 'no person in frame')
  }
  return result
}

self.onmessage = ({ data }: MessageEvent<{ frame: ImageBitmap; timestamp: number }>) => {
  let pose: HolisticPose = { pose: null, left: null, right: null, face: null }
  try {
    pose = detect(data.frame, data.timestamp)
  } catch (err) {
    // Answer anyway (as an empty frame), or the camera loop would wait for this frame forever.
    log.error('detect failed', err)
  } finally {
    data.frame.close()
  }
  self.postMessage({ type: 'pose', pose })
}

load().then(
  () => self.postMessage({ type: 'ready' }),
  (err: unknown) => self.postMessage({ type: 'error', message: String(err) }),
)
