let ac: AudioContext | undefined
let out: GainNode | undefined

// C5 up to C6, the eight notes on a toy xylophone.
const NOTES = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5]
// A struck metal bar rings at these multiples of its note; the high ones die away first.
const PARTIALS: [multiple: number, level: number, seconds: number][] = [[1, 1, 1.5], [2.756, 0.3, 0.55], [5.404, 0.12, 0.18]]

/** iPhones only allow sound once a touch has ended, so this is called then too. */
export const unlock = () => void ac?.resume()

/** Plays one bar. Only ever called from a tap or key press, so the page never makes a sound on its own. */
export function strike(bar: number) {
  const pitch = NOTES[bar]
  if (!pitch || typeof AudioContext === 'undefined') return
  if (!ac || !out) {
    ac = new AudioContext()
    out = ac.createGain()
    out.gain.value = 0.22
    out.connect(ac.destination)
  }
  void ac.resume()
  const t = ac.currentTime
  for (const [multiple, level, seconds] of PARTIALS) {
    const tone = ac.createOscillator()
    const gain = ac.createGain()
    tone.frequency.value = pitch * multiple
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(level, t + 0.004)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds)
    tone.connect(gain).connect(out)
    tone.start(t)
    tone.stop(t + seconds)
  }
}
