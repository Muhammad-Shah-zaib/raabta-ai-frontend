// MediaPipe runtime files. Keep the version equal to @mediapipe/tasks-vision in package.json.
export const MEDIAPIPE_WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm'
// Holistic: body, both hands and face in one model, like the extraction the PSL model was trained on.
export const HOLISTIC_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/holistic_landmarker/holistic_landmarker/float16/latest/holistic_landmarker.task'

// What the model reads, so all the backend gets: body points 0 to 26 (legs below the knees dropped),
// both hands, and these 20 face-mesh points (lips, eyes, brows). Same order as the backend.
export const BODY_POINT_COUNT = 27
export const FACE_MESH_POINTS = [61, 291, 0, 17, 13, 14, 33, 133, 159, 145, 263, 362, 386, 374, 70, 105, 107, 300, 334, 336]

export const TRANSLATE_SOCKET_PATH = '/translate/ws'

// The model was trained on portrait 9:16 videos, so MediaPipe reads only the centred 9:16 part of the
// camera (the part the camera box shows), scaled to this size: as many pixels as the old 640x360 frames.
export const PORTRAIT_FRAME = { width: 360, height: 640 }

// The subtitle on the camera hides this long after a sentence arrives, so it doesn't sit over someone waiting.
export const SUBTITLE_SECONDS = 10

// "Not sure what was signed" and its possible matches hide this long after they show, if no new sentence comes first.
export const NOTICE_SECONDS = 15
