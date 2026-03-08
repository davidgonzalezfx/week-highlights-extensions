import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { HighlightCard } from './HighlightCard'
import type { WeekGroup as WeekGroupType } from '@/lib/types'

interface WeekGroupProps {
  group: WeekGroupType
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}

export function WeekGroup({ group, onEdit, onDelete }: WeekGroupProps) {
  return (
    <section className="mb-8">
      <div className="flex items-center gap-3 mb-3">
        <h2 className="text-sm font-semibold text-foreground whitespace-nowrap">
          {group.weekLabel}
        </h2>
        <Separator className="flex-1" />
        <Badge variant="secondary" className="shrink-0 text-xs">
          {group.highlights.length} {group.highlights.length === 1 ? 'highlight' : 'highlights'}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {group.highlights.map(h => (
          <HighlightCard
            key={h.id}
            highlight={h}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </section>
  )
}
