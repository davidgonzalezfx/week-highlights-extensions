import { useState, useMemo } from 'react'
import { Moon, Sun, Download } from 'lucide-react'
import { useHighlights } from '@/hooks/useHighlights'
import { useTheme } from '@/hooks/useTheme'
import { groupByWeek } from '@/lib/utils'
import { SearchBar } from '@/components/manage/SearchBar'
import { TagFilterSidebar } from '@/components/manage/TagFilterSidebar'
import { WeekGroup } from '@/components/manage/WeekGroup'
import { EditDialog } from '@/components/manage/EditDialog'
import { ExportDialog } from '@/components/manage/ExportDialog'
import { EmptyState } from '@/components/manage/EmptyState'

export function Manage() {
  const { highlights, allTags, updateHighlight, deleteHighlight } = useHighlights()
  const { theme, toggle: toggleTheme } = useTheme()
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTags, setActiveTags] = useState<Set<string>>(new Set())
  const [editingId, setEditingId] = useState<string | null>(null)
  const [exportOpen, setExportOpen] = useState(false)

  const editingHighlight = editingId
    ? (highlights.find(h => h.id === editingId) ?? null)
    : null

  const filtered = useMemo(() => {
    let result = highlights

    if (activeTags.size > 0) {
      result = result.filter(h => h.tags.some(t => activeTags.has(t)))
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        h =>
          h.title.toLowerCase().includes(q) ||
          h.url.toLowerCase().includes(q) ||
          h.notes.toLowerCase().includes(q) ||
          h.tags.some(t => t.toLowerCase().includes(q))
      )
    }

    return result
  }, [highlights, activeTags, searchQuery])

  const grouped = useMemo(() => groupByWeek(filtered), [filtered])

  function toggleTag(tag: string) {
    setActiveTags(prev => {
      const next = new Set(prev)
      if (next.has(tag)) next.delete(tag)
      else next.add(tag)
      return next
    })
  }

  function clearFilters() {
    setSearchQuery('')
    setActiveTags(new Set())
  }

  const hasFilters = searchQuery.trim().length > 0 || activeTags.size > 0

  return (
    <div className="flex h-screen overflow-hidden">
      <aside className="w-56 shrink-0 border-r overflow-y-auto">
        <TagFilterSidebar
          allTags={allTags}
          activeTags={activeTags}
          onToggle={toggleTag}
          onClearAll={() => setActiveTags(new Set())}
          highlights={highlights}
        />
      </aside>

      <main className="flex-1 overflow-y-auto">
        <div className="sticky top-0 z-10 bg-background border-b px-6 py-3 flex items-center gap-4">
          <div>
            <h1 className="text-base font-semibold">Weekly Highlights</h1>
            <p className="text-xs text-muted-foreground">
              {highlights.length} {highlights.length === 1 ? 'highlight' : 'highlights'} saved
            </p>
          </div>
          <div className="flex-1 max-w-sm">
            <SearchBar value={searchQuery} onChange={setSearchQuery} />
          </div>
          <div className="ml-auto flex items-center gap-1">
            <button
              onClick={() => setExportOpen(true)}
              className="rounded-md p-2 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              aria-label="Export highlights"
            >
              <Download size={16} />
            </button>
            <button
              onClick={toggleTheme}
              className="rounded-md p-2 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>

        <div className="px-6 py-6">
          {grouped.length === 0 ? (
            <EmptyState hasFilters={hasFilters} onClearFilters={clearFilters} />
          ) : (
            grouped.map(group => (
              <WeekGroup
                key={group.weekKey}
                group={group}
                onEdit={setEditingId}
                onDelete={deleteHighlight}
              />
            ))
          )}
        </div>
      </main>

      <ExportDialog
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        highlights={highlights}
      />

      <EditDialog
        highlight={editingHighlight}
        onClose={() => setEditingId(null)}
        onSave={(id, patch) => updateHighlight(id, patch)}
      />
    </div>
  )
}
