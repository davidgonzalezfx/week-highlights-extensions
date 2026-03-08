import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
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
        <h2 className="text-sm font-semibold">Filter by Tag</h2>
        {activeTags.size > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="h-auto py-0 px-1 text-xs text-muted-foreground hover:text-foreground"
            onClick={onClearAll}
          >
            Clear
          </Button>
        )}
      </div>

      {allTags.length === 0 ? (
        <p className="text-xs text-muted-foreground">No tags yet</p>
      ) : (
        <div className="flex flex-col gap-1.5">
          {allTags.map(tag => (
            <button
              key={tag}
              onClick={() => onToggle(tag)}
              className="text-left"
            >
              <Badge
                variant={activeTags.has(tag) ? 'default' : 'outline'}
                className="cursor-pointer w-full justify-between"
              >
                <span className="truncate">{tag}</span>
                <span className="ml-1 shrink-0 opacity-70">{getTagCount(tag)}</span>
              </Badge>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
