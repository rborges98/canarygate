import { describe, it, expect } from 'vitest'
import { historyRetentionCutoff } from '../../src/db/history.ts'

describe('historyRetentionCutoff', () => {
  it('returns a cutoff in the past relative to now', () => {
    const cutoff = historyRetentionCutoff(7)
    expect(cutoff).toBeInstanceOf(Date)
    expect(cutoff.getTime()).toBeLessThan(Date.now())
  })

  it('subtracts exactly retentionDays * 24h from now', () => {
    const before = Date.now()
    const cutoff = historyRetentionCutoff(180)
    const after = Date.now()

    const expected = before - 180 * 24 * 60 * 60 * 1000
    expect(cutoff.getTime()).toBeGreaterThanOrEqual(expected)
    expect(cutoff.getTime()).toBeLessThanOrEqual(
      after - 180 * 24 * 60 * 60 * 1000
    )
  })

  it('orders windows so older plans keep events for longer (free < starter < enterprise)', () => {
    const free = historyRetentionCutoff(7).getTime()
    const starter = historyRetentionCutoff(180).getTime()
    const enterprise = historyRetentionCutoff(365).getTime()

    expect(free).toBeGreaterThan(starter)
    expect(starter).toBeGreaterThan(enterprise)
  })

  it('excludes events older than the retention window', () => {
    const retentionDays = 7
    const cutoff = historyRetentionCutoff(retentionDays)
    const now = Date.now()

    const olderThanWindow = new Date(now - (retentionDays + 1) * 24 * 60 * 60 * 1000)
    const withinWindow = new Date(now - (retentionDays - 1) * 24 * 60 * 60 * 1000)

    expect(olderThanWindow.getTime()).toBeLessThan(cutoff.getTime())
    expect(withinWindow.getTime()).toBeGreaterThan(cutoff.getTime())
  })
})