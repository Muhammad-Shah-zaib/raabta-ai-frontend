import type { NormalizedLandmark } from '@mediapipe/tasks-vision'
import { createLogger } from '@/core/utils/logger'
import { BODY_POINT_COUNT, FACE_MESH_POINTS, HOLISTIC_MODEL_URL, MEDIAPIPE_WASM_URL } from '../constants/translation'

const log = createLogger('mediapipe')

/**
 * One frame's landmarks, x and y normalised to the frame. A part not seen is null.
 * `left` is the signer's own left hand.
 */
export interface HolisticPose {
  /** BODY_POINT_COUNT points as [x, y, visibility]. */
  pose: number[][] | null
  left: number[][] | null
  right: number[][] | null
  /** The FACE_MESH_POINTS, in that order. */
  face: number[][] | null
}

export interface PoseDetector {
  /** The landmarks in the frame (all null when nobody is in it). Timestamps must increase. */
  detect(image: HTMLCanvasElement, timestamp: number): HolisticPose
  close(): void
}

// Four decimals is a tenth of a pixel on a 1280 px frame and keeps each message small.
const round = (value: number) => Math.round(value * 10000) / 10000
const xy = (points: NormalizedLandmark[] | undefined) => points?.map(({ x, y }) => [round(x), round(y)]) ?? null

export async function createPoseDetector(): Promise<PoseDetector> {
  const loadStart = performance.now()
  log.info('loading runtime', MEDIAPIPE_WASM_URL)
  // Loaded on demand, so MediaPipe is only downloaded once the camera starts.
  const { FilesetResolver, HolisticLandmarker } = await import('@mediapipe/tasks-vision')
  const fileset = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL)
  log.info('loading holistic model', HOLISTIC_MODEL_URL)
  const landmarker = await HolisticLandmarker.createFromOptions(fileset, {
    baseOptions: { modelAssetPath: HOLISTIC_MODEL_URL, delegate: 'GPU' },
    runningMode: 'VIDEO',
  })
  log.info(`holistic model ready in ${Math.round(performance.now() - loadStart)} ms`)

  let personInFrame = false

  return {
    detect(image, timestamp) {
      let result: HolisticPose = { pose: null, left: null, right: null, face: null }
      // The result is only valid inside the callback, so copy it out.
      landmarker.detectForVideo(image, timestamp, (holistic) => {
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
    },
    close() {
      log.info('closed')
      landmarker.close()
    },
  }
}
