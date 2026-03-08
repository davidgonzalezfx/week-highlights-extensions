import { cn } from '@/lib/utils'
import type { Highlight } from '@/lib/types'

interface TagFilterSidebarProps {
  allTags: string[]
  activeTags: Set<string>
  onToggle: (tag: string) => void
  onClearAll: () => void
  highlights: Highlight[]
}

export function TagFilterSidebar({
  allTags,
  activeTags,
  onToggle,
  onClearAll,
  highlights,
}: TagFilterSidebarProps) {
  function getTagCount(tag: string) {
    return highlights.filter(h => h.tags.includes(tag)).length
  }

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-foreground">Tags</h2>
        {activeTags.size > 0 && (
          <button
            onClick={onClearAll}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Clear all
          </button>
        )}
      </div>

      {allTags.length === 0 ? (
        <p className="text-xs text-muted-foreground">No tags yet</p>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {allTags.map(tag => {
            const active = activeTags.has(tag)
            return (
              <button
                key={tag}
                onClick={() => onToggle(tag)}
                className={cn(
                  'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-all',
                  'border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  active
                    ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                    : 'border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground hover:bg-muted'
                )}
              >
                <span>{tag}</span>
                <span
                  className={cn(
                    'rounded-full px-1 py-px text-[10px] font-semibold leading-none',
                    active
                      ? 'bg-primary-foreground/20 text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  )}
                >
                  {getTagCount(tag)}
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
