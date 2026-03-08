import { useState, useEffect, useMemo } from 'react'
import type { Highlight, HighlightDraft } from '@/lib/types'
import { getAll, saveAll } from '@/lib/storage'

const STORAGE_KEY = 'weekly-highlights-v1'

export function useHighlights() {
  const [highlights, setHighlights] = useState<Highlight[]>([])

  // Load initial data from chrome.storage
  useEffect(() => {
    getAll().then(setHighlights)
  }, [])

  // Sync across open tabs/pages via chrome.storage.onChanged
  useEffect(() => {
    function onChanged(
      changes: { [key: string]: chrome.storage.StorageChange },
      area: string
    ) {
      if (area === 'local' && STORAGE_KEY in changes) {
        setHighlights(changes[STORAGE_KEY].newValue ?? [])
      }
    }
    chrome.storage.onChanged.addListener(onChanged)
    return () => chrome.storage.onChanged.removeListener(onChanged)
  }, [])

  async function addHighlight(draft: HighlightDraft) {
    const newHighlight: Highlight = {
      ...draft,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    }
    const updated = [newHighlight, ...highlights]
    setHighlights(updated)
    await saveAll(updated)
  }

  async function updateHighlight(id: string, patch: Partial<Omit<Highlight, 'id'>>) {
    const updated = highlights.map(h => (h.id === id ? { ...h, ...patch } : h))
    setHighlights(updated)
    await saveAll(updated)
  }

  async function deleteHighlight(id: string) {
    const updated = highlights.filter(h => h.id !== id)
    setHighlights(updated)
    await saveAll(updated)
  }

  const allTags = useMemo(() => {
    const tagSet = new Set<string>()
    for (const h of highlights) {
      for (const t of h.tags) tagSet.add(t)
    }
    return [...tagSet].sort()
  }, [highlights])

  return { highlights, addHighlight, updateHighlight, deleteHighlight, allTags }
}
