import { expect, test } from 'vitest'
import { peso } from './money'

test('peso', () => {
  expect(peso(0)).toBe('₱0')
  expect(peso(300)).toBe('₱300')
  expect(peso(1250)).toBe('₱1,250')
  expect(peso(99.5)).toBe('₱99.50')
})
