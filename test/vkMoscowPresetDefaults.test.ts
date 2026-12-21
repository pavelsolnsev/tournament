import { afterEach, describe, expect, it, vi } from 'vitest'
import { defaultSaturnDateTime } from '../app/utils/vkMoscowPresetDefaults'

describe('defaultSaturnDateTime', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it.each([
    ['2026-12-21T15:00:00Z', '2026-12-23'],
    ['2026-12-23T16:59:00Z', '2026-12-23'],
    ['2026-12-23T17:00:00Z', '2026-12-30'],
    ['2026-12-30T21:30:00Z', '2027-01-06'],
  ])('при времени %s выбирает среду %s в 20:00 МСК', (now, dateIso) => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(now))
    expect(defaultSaturnDateTime()).toEqual({ dateIso, time: '20:00' })
  })
})
