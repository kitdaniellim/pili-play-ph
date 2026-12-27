import { useSyncExternalStore } from 'react'
import { categories } from '../config/products'
import shop from '../config/shop.json'
import { peso } from './money'
import { undoOnReturn } from './router'
import type { CategoryId, Product } from './types'

export type Filter = CategoryId | 'all' | 'budget'
export const filters: { id: Filter; name: string }[] = [{ id: 'all', name: 'All' }, { id: 'budget', name: `Under ${peso(shop.giftBudget)}` }, ...categories]
export const fits = (p: Product, f: Filter) => f === 'all' || (f === 'budget' ? p.price !== null && p.price < shop.giftBudget : p.category === f)

// Kept outside the shop section, because the footer sets it too.
let now: Filter = 'all'
const listeners = new Set<() => void>()
export function setFilter(f: Filter) {
  now = f
  listeners.forEach((l) => l())
}
/** For links elsewhere on the page: Back brings the old filter back too. */
export function openFilter(f: Filter) {
  const before = now
  undoOnReturn(() => setFilter(before))
  setFilter(f)
}
export const useFilter = () => useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => now, () => 'all' as Filter)
