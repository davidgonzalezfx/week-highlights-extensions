import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { TagInput } from '@/components/popup/TagInput'
import type { Highlight } from '@/lib/types'
import { parseTags, truncateUrl } from '@/lib/utils'

interface EditDialogProps {
  highlight: Highlight | null
  onClose: () => void
  onSave: (id: string, patch: { notes: string; tags: string[] }) => void
}

export function EditDialog({ highlight, onClose, onSave }: EditDialogProps) {
  const [notes, setNotes] = useState('')
  const [rawTags, setRawTags] = useState('')

  useEffect(() => {
    if (highlight) {
      setNotes(highlight.notes)
      setRawTags(highlight.tags.join(', '))
    }
  }, [highlight])

  function handleSave() {
    if (!highlight) return
    onSave(highlight.id, { notes, tags: parseTags(rawTags) })
    onClose()
  }

  return (
    <Dialog open={highlight !== null} onOpenChange={open => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Highlight</DialogTitle>
        </DialogHeader>

        {highlight && (
          <div className="space-y-4">
            <div className="rounded-md bg-muted p-3 space-y-0.5">
              <p className="text-sm font-medium line-clamp-1">{highlight.title}</p>
              <p className="text-xs text-muted-foreground">{truncateUrl(highlight.url)}</p>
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
