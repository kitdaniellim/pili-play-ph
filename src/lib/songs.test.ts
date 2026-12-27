import { describe, expect, it } from 'vitest'
import { MOST_NOTES, songs } from '../config/songs'
import { pickSong, REST } from './songqueue'

describe('songs', () => {
  it('only use the eight bars and fit the two rows', () => {
    for (const s of songs) {
      expect(s.notes.every((n) => n >= 1 && n <= 8), s.name).toBe(true)
      expect(s.notes.length, s.name).toBeLessThanOrEqual(MOST_NOTES)
    }
    expect(new Set(songs.map((s) => s.id)).size).toBe(songs.length)
  })

  it('plays every song once before any comes back', () => {
    let now = songs[0]!.id
    let played: string[] = []
    const order = [now]
    for (let i = 1; i < songs.length; i++) {
      const next = pickSong(now, played)
      now = next.song.id
      played = next.played
      order.push(now)
    }
    expect(new Set(order).size).toBe(songs.length)
    // The new round leaves out the last few songs.
    for (const r of [0, 0.5, 0.999]) expect(order.slice(-REST)).not.toContain(pickSong(now, played, () => r).song.id)
  })
})
