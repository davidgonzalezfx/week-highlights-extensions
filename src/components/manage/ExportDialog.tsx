import { useState, useMemo } from 'react'
import { Download, Copy, Check } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import type { Highlight } from '@/lib/types'
import { groupByWeek } from '@/lib/utils'
import { GitHubTab } from './GitHubTab'

type Format = 'json' | 'csv' | 'markdown' | 'github'

interface ExportDialogProps {
  open: boolean
  onClose: () => void
  highlights: Highlight[]
}

function toJson(highlights: Highlight[]): string {
  return JSON.stringify(highlights, null, 2)
}

function toCsv(highlights: Highlight[]): string {
  const headers = ['id', 'title', 'url', 'notes', 'tags', 'date']
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`
  const rows = highlights.map(h => [
    escape(h.id),
    escape(h.title),
    escape(h.url),
    escape(h.notes),
    escape(h.tags.join(', ')),
    new Date(h.timestamp).toISOString().split('T')[0],
  ])
  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
}

function toMarkdown(highlights: Highlight[]): string {
  const groups = groupByWeek(highlights)
  return groups
    .map(g => {
      const items = g.highlights
        .map(h => {
          const date = new Date(h.timestamp).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
          })
          const tags = h.tags.length > 0 ? ` · ${h.tags.map(t => `\`${t}\``).join(' ')}` : ''
          const notes = h.notes ? `\n  > ${h.notes}` : ''
          return `- [${h.title}](${h.url}) — ${date}${tags}${notes}`
        })
        .join('\n')
      return `## ${g.weekLabel}\n\n${items}`
    })
    .join('\n\n')
}

const FORMATS: { id: Format; label: string; ext: string; mime: string }[] = [
  { id: 'json', label: 'JSON', ext: 'json', mime: 'application/json' },
  { id: 'csv', label: 'CSV', ext: 'csv', mime: 'text/csv' },
  { id: 'markdown', label: 'Markdown', ext: 'md', mime: 'text/markdown' },
]

export function ExportDialog({ open, onClose, highlights }: ExportDialogProps) {
  const [format, setFormat] = useState<Format>('json')
  const [copied, setCopied] = useState(false)

  const content = useMemo(() => {
    if (format === 'json') return toJson(highlights)
    if (format === 'csv') return toCsv(highlights)
    return toMarkdown(highlights)
  }, [format, highlights])

  const currentFormat = FORMATS.find(f => f.id === format)!

  function handleDownload() {
    const blob = new Blob([content], { type: currentFormat.mime })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `week-highlights-${new Date().toISOString().split('T')[0]}.${currentFormat.ext}`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Dialog open={open} onOpenChange={o => !o && onClose()}>
      <DialogContent className="sm:max-w-2xl flex flex-col max-h-[80vh]">
        <DialogHeader className="shrink-0">
          <DialogTitle>Export Highlights</DialogTitle>
          <DialogDescription>
            {highlights.length} {highlights.length === 1 ? 'highlight' : 'highlights'} · choose a
            format to download or copy
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3 min-h-0 flex-1">
          <div className="flex gap-1 items-center shrink-0">
            <div className="flex gap-1 rounded-md bg-muted p-1 w-fit">
              {FORMATS.map(f => (
                <button
                  key={f.id}
                  onClick={() => setFormat(f.id)}
                  className={`px-3 py-1 text-sm rounded font-medium transition-colors ${
                    format === f.id
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <span className="text-muted-foreground/40 text-sm select-none px-1">|</span>
            <div className="flex gap-1 rounded-md bg-muted p-1 w-fit">
              <button
                onClick={() => setFormat('github')}
                className={`px-3 py-1 text-sm rounded font-medium transition-colors ${
                  format === 'github'
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                GitHub
              </button>
            </div>
          </div>

          {format === 'github' ? (
            <GitHubTab highlights={highlights} />
          ) : (
            <pre className="flex-1 min-h-0 overflow-auto rounded-md border bg-muted/50 p-3 text-xs font-mono whitespace-pre leading-relaxed">
              {content}
            </pre>
          )}
        </div>

        {format !== 'github' && (
          <DialogFooter className="shrink-0 gap-2">
            <Button variant="outline" size="sm" onClick={handleCopy} className="gap-1.5">
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied!' : 'Copy'}
            </Button>
            <Button size="sm" onClick={handleDownload} className="gap-1.5">
              <Download size={14} />
              Download .{currentFormat.ext}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}
