import { expect, test } from 'vitest'
import { chuan, khop } from './duong-dan.ts'

test('chuẩn hóa đường dẫn', () => {
  expect(chuan('')).toBe('/')
  expect(chuan('#/')).toBe('/')
  expect(chuan('#/calendar/')).toBe('/calendar')
  expect(chuan('#/notes?q=a')).toBe('/notes')
})
test('khớp có tham số', () => {
  expect(khop('/vocab/word/:word', '/vocab/word/run')).toEqual({ word: 'run' })
  expect(khop('/notes/:id', '/notes/%C3%BD%20t%C6%B0%E1%BB%9Fng')).toEqual({ id: 'ý tưởng' })
})
test('không khớp', () => {
  expect(khop('/notes', '/plan')).toBeNull()
  expect(khop('/notes', '/notes/1')).toBeNull()
  expect(khop('/notes/:id', '/notes/%E0%A4%A')).toBeNull()
})
