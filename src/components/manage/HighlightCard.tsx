import { useState } from 'react'
import { Pencil, Trash2, ExternalLink } from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Highlight } from '@/lib/types'
import { truncateUrl, formatRelativeTime } from '@/lib/utils'

interface HighlightCardProps {
  highlight: Highlight
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}

export function HighlightCard({ highlight, onEdit, onDelete }: HighlightCardProps) {
  const [confirmDelete, setConfirmDelete] = useState(false)

  return (
    <Card className="transition-shadow hover:shadow-md flex flex-col">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-sm leading-snug line-clamp-2">
              {highlight.title}
            </h3>
            <a
              href={highlight.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mt-0.5 group"
            >
              <ExternalLink className="h-3 w-3 shrink-0" />
              <span className="truncate">{truncateUrl(highlight.url)}</span>
            </a>
          </div>
        </div>

        <div className="flex items-center gap-1 mt-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => onEdit(highlight.id)}
            title="Edit"
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => window.open(highlight.url, '_blank')}
            title="Open"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-destructive hover:text-destructive"
            onClick={() => setConfirmDelete(true)}
            title="Delete"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>

        {confirmDelete && (
          <div className="flex items-center gap-2 text-xs mt-1 p-2 rounded-md bg-destructive/10 border border-destructive/20">
            <span className="text-destructive font-medium">Delete this highlight?</span>
            <Button
              size="sm"
              variant="destructive"
              className="h-6 px-2 text-xs"
              onClick={() => onDelete(highlight.id)}
            >
              Confirm
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-6 px-2 text-xs"
              onClick={() => setConfirmDelete(false)}
            >
              Cancel
            </Button>
          </div>
        )}
      </CardHeader>

      <CardContent className="flex-1 flex flex-col gap-2 pt-0">
        {highlight.notes && (
          <p className="text-xs text-muted-foreground line-clamp-3">
            {highlight.notes}
          </p>
        )}

        {highlight.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {highlight.tags.map(tag => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        <p className="text-xs text-muted-foreground mt-auto">
          {formatRelativeTime(highlight.timestamp)}
        </p>
      </CardContent>
    </Card>
  )
}
