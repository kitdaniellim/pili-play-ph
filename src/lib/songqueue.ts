import { songs, type Song } from '../config/songs'

const KEY = 'pili.songs'

/** Songs heard since the last full round, oldest first. */
function heard(): string[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(raw) ? raw.filter((id) => songs.some((s) => s.id === id)) : []
  } catch {
    return []
  }
}

/** How many of the latest songs stay out of a new round. */
export const REST = 6

/** A song this visitor hasn't had yet. Once all have been played a new round starts, without the last few. */
export function pickSong(current: string, played: string[], random: () => number = Math.random): { song: Song; played: string[] } {
  let done = [...played.filter((id) => id !== current), current]
  let left = songs.filter((s) => !done.includes(s.id))
  if (left.length === 0) {
    done = done.slice(-REST)
    left = songs.filter((s) => !done.includes(s.id))
  }
  return { song: left[Math.floor(random() * left.length)] ?? songs[0]!, played: done }
}

export function nextSong(current: string): Song {
  const { song, played } = pickSong(current, heard())
  try { localStorage.setItem(KEY, JSON.stringify(played)) } catch { /* private mode: it may repeat next visit */ }
  return song
}
