import { useEffect, useState } from 'react'
import { latestOrder } from './orders'
import type { Order } from './types'

/** The newest order made in this tab, looked up only when it is wanted. */
export function useLatestOrder(wanted: boolean): Order | null {
  const [order, setOrder] = useState<Order | null>(null)
  useEffect(() => {
    if (wanted) void latestOrder().then(setOrder)
  }, [wanted])
  return wanted ? order : null
}
