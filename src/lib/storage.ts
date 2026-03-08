import type { Highlight } from './types'

const STORAGE_KEY = 'weekly-highlights-v1'

export function getAll(): Highlight[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return JSON.parse(raw) as Highlight[]
  } catch {
    return []
  }
}

export function saveAll(highlights: Highlight[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(highlights))
}
