import type { Highlight } from './types'

const STORAGE_KEY = 'weekly-highlights-v1'

export async function getAll(): Promise<Highlight[]> {
  const result = await chrome.storage.local.get(STORAGE_KEY)
  return (result[STORAGE_KEY] as Highlight[]) ?? []
}

export async function saveAll(highlights: Highlight[]): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEY]: highlights })
}
