import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { TagInput } from '@/components/popup/TagInput'
import type { Highlight } from '@/lib/types'
import { parseTags, truncateUrl } from '@/lib/utils'

interface EditDialogProps {
  highlight: Highlight | null
  onClose: () => void
  onSave: (id: string, patch: { notes: string; tags: string[]; timestamp: number }) => void
}

function timestampToDateInput(ts: number): string {
  const d = new Date(ts)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function dateInputToTimestamp(dateStr: string, originalTs: number): number {
  // Preserve the time-of-day from the original timestamp, just change the date
  const original = new Date(originalTs)
  const [year, month, day] = dateStr.split('-').map(Number)
  const result = new Date(original)
  result.setFullYear(year, month - 1, day)
  return result.getTime()
}

export function EditDialog({ highlight, onClose, onSave }: EditDialogProps) {
  const [notes, setNotes] = useState('')
  const [rawTags, setRawTags] = useState('')
  const [dateValue, setDateValue] = useState('')

  useEffect(() => {
    if (highlight) {
      setNotes(highlight.notes)
      setRawTags(highlight.tags.join(', '))
      setDateValue(timestampToDateInput(highlight.timestamp))
    }
  }, [highlight])

  function handleSave() {
    if (!highlight) return
    const timestamp = dateValue
      ? dateInputToTimestamp(dateValue, highlight.timestamp)
      : highlight.timestamp
    onSave(highlight.id, { notes, tags: parseTags(rawTags), timestamp })
    onClose()
  }

  return (
    <Dialog open={highlight !== null} onOpenChange={open => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Highlight</DialogTitle>
          <DialogDescription>Update the date, notes, or tags for this highlight.</DialogDescription>
        </DialogHeader>

        {highlight && (
          <div className="space-y-4">
            <div className="rounded-md bg-muted p-3 space-y-0.5">
              <p className="text-sm font-medium line-clamp-1">{highlight.title}</p>
              <p className="text-xs text-muted-foreground">{truncateUrl(highlight.url)}</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-date">Date</Label>
              <Input
                id="edit-date"
                type="date"
                value={dateValue}
                onChange={e => setDateValue(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-notes">Notes</Label>
              <Textarea
                id="edit-notes"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="What did you find interesting?"
                className="h-24"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Tags</Label>
              <TagInput value={rawTags} onChange={setRawTags} />
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
