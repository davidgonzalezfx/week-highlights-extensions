import { useState } from 'react'
import { ExternalLink, BookmarkCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { TagInput } from './TagInput'
import { useHighlights } from '@/hooks/useHighlights'
import { parseTags, truncateUrl } from '@/lib/utils'
import { openManagePage } from '@/lib/chrome'

interface HighlightFormProps {
  defaultTitle: string
  defaultUrl: string
}

export function HighlightForm({ defaultTitle, defaultUrl }: HighlightFormProps) {
  const { addHighlight } = useHighlights()
  const [title, setTitle] = useState(defaultTitle)
  const [notes, setNotes] = useState('')
  const [rawTags, setRawTags] = useState('')
  const [titleError, setTitleError] = useState('')
  const [saved, setSaved] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) {
      setTitleError('Title is required')
      return
    }
    setTitleError('')
    addHighlight({
      title: title.trim(),
      url: defaultUrl,
      notes: notes.trim(),
      tags: parseTags(rawTags),
    })
    setSaved(true)
    setTimeout(() => window.close(), 1200)
  }

  if (saved) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-8">
        <BookmarkCheck className="h-10 w-10 text-primary" />
        <p className="text-sm font-medium text-foreground">Highlight saved!</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {defaultUrl && (
        <div className="flex items-center gap-1.5 rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
          <ExternalLink className="h-3 w-3 shrink-0" />
          <span className="truncate">{truncateUrl(defaultUrl)}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          value={title}
          onChange={e => {
            setTitle(e.target.value)
            if (titleError) setTitleError('')
          }}
          placeholder="Page title"
        />
        {titleError && (
          <p className="text-xs text-destructive">{titleError}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="What did you find interesting?"
          className="h-20"
        />
      </div>

      <div className="space-y-1.5">
        <Label>Tags</Label>
        <TagInput value={rawTags} onChange={setRawTags} />
      </div>

      <div className="flex gap-2 pt-1">
        <Button type="submit" className="flex-1">
          Save Highlight
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            openManagePage()
            window.close()
          }}
        >
          Manage
        </Button>
      </div>
    </form>
  )
}
