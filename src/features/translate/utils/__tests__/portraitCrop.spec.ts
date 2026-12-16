import { describe, expect, it } from 'vitest'
import { portraitCrop } from '../portraitCrop'

describe('portraitCrop', () => {
  it('takes the centred 9:16 strip of a landscape webcam', () => {
    expect(portraitCrop(1280, 720)).toEqual({ sx: 438, sy: 0, sw: 405, sh: 720 })
  })

  it('keeps a frame that is already 9:16 whole', () => {
    expect(portraitCrop(720, 1280)).toEqual({ sx: 0, sy: 0, sw: 720, sh: 1280 })
  })

  it('trims the sides of a 3:4 phone frame', () => {
    expect(portraitCrop(480, 640)).toEqual({ sx: 60, sy: 0, sw: 360, sh: 640 })
  })

  it('trims the top and bottom of a frame narrower than 9:16', () => {
    expect(portraitCrop(300, 640)).toEqual({ sx: 0, sy: 54, sw: 300, sh: 533 })
  })
})
