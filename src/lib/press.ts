let pressing = false
if (typeof window !== 'undefined') {
  addEventListener('pointerdown', () => { pressing = true }, true)
  for (const end of ['pointerup', 'pointercancel']) addEventListener(end, () => { pressing = false }, true)
}

/** Runs after the current press ends, so an error line can't push the button away from under a finger. */
export function afterPress(run: () => void) {
  if (pressing) addEventListener('pointerup', () => setTimeout(run), { once: true })
  else setTimeout(run)
}
