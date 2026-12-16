import { openSocket } from '@/core/api/socket'
import { TRANSLATE_SOCKET_PATH } from '../constants/translation'
import type { HolisticPose } from './poseDetector'

// Wire format, matching the backend's PoseFrame, SignControl, SentenceChoice, StateOut and SentenceOut schemas.
interface FrameMessage extends HolisticPose {
  type: 'frame'
  /** Milliseconds, increasing. */
  t: number
  /** Frame size in pixels: PORTRAIT_FRAME, already the model's 9:16 shape, so the backend leaves y as it is. */
  w: number
  h: number
}

/** idle: waiting for a sentence. signing: hands up, frames collected. processing: the model is reading it. */
export type SignState = 'idle' | 'signing' | 'processing'

export interface PossibleMatch {
  sentence_id: string
  text: string
}

export interface SentenceResult {
  /** The sentence's id on the backend: send it back with a chosen possible match. */
  request_id: string
  status: 'accepted' | 'rejected'
  /** The recognised sentence (Urdu), when accepted. */
  text: string | null
  sentence_id: string | null
  glosses: string[]
  rejection_reason: string | null
  /** Up to three sentences the model could not tell apart. */
  possible_matches: PossibleMatch[]
  /** Retry message (Urdu) for a rejection. */
  message: string | null
}

type ServerMessage = { type: 'state'; state: SignState } | ({ type: 'sentence' } & SentenceResult)

interface Handlers {
  onSentence(result: SentenceResult): void
  onState(state: SignState): void
  onConnectedChange(connected: boolean): void
}

export interface TranslationSocket {
  sendFrame(pose: HolisticPose, timestamp: number, width: number, height: number): void
  /** The user picked one of a rejected sentence's possible matches: the backend saves it to the transcript. */
  choose(requestId: string, sentenceId: string): void
  close(): void
}

export async function connectTranslationSocket({ onSentence, onState, onConnectedChange }: Handlers): Promise<TranslationSocket> {
  const socket = await openSocket(TRANSLATE_SOCKET_PATH)
  socket.onopen = () => onConnectedChange(true)
  socket.onclose = () => onConnectedChange(false)
  socket.onmessage = (event: MessageEvent<string>) => {
    const message = JSON.parse(event.data) as ServerMessage
    if (message.type === 'state') onState(message.state)
    else onSentence(message)
  }

  return {
    sendFrame(pose, timestamp, width, height) {
      const frame: FrameMessage = { type: 'frame', t: timestamp, w: width, h: height, ...pose }
      if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(frame))
    },
    choose(requestId, sentenceId) {
      if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ type: 'choose', request_id: requestId, sentence_id: sentenceId }))
    },
    close: () => socket.close(),
  }
}
