import { useState, useEffect, useMemo } from 'react'
import type { Highlight, HighlightDraft } from '@/lib/types'
import { getAll, saveAll } from '@/lib/storage'

export function useHighlights() {
  const [highlights, setHighlights] = useState<Highlight[]>(() => getAll())

  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key === 'weekly-highlights-v1') {
        setHighlights(getAll())
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  function addHighlight(draft: HighlightDraft) {
    const newHighlight: Highlight = {
      ...draft,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    }
    const updated = [newHighlight, ...highlights]
    saveAll(updated)
    setHighlights(updated)
  }

  function updateHighlight(id: string, patch: Partial<HighlightDraft>) {
    const updated = highlights.map(h => h.id === id ? { ...h, ...patch } : h)
    saveAll(updated)
    setHighlights(updated)
  }

  function deleteHighlight(id: string) {
    const updated = highlights.filter(h => h.id !== id)
    saveAll(updated)
    setHighlights(updated)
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
