import { useState } from 'react'
import { Loader2, Check, Github, ChevronDown, ChevronUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useGitHubSettings } from '@/hooks/useGitHubSettings'
import { pushHighlightsToGitHub } from '@/lib/github'
import type { GitHubPushError } from '@/lib/github'
import type { Highlight } from '@/lib/types'

const ERROR_MESSAGES: Record<string, string> = {
  auth: "Invalid PAT — check the token has 'repo' (or 'contents: write') scope.",
  not_found: 'Repository not found — check the owner/repo value.',
  permission: 'Permission denied — your PAT may not have write access to this repo.',
  conflict: 'File changed remotely since last push. Try pushing again.',
  network: 'Network error — check your connection.',
}

interface GitHubTabProps {
  highlights: Highlight[]
}

export function GitHubTab({ highlights }: GitHubTabProps) {
  const { settings, saveSettings, isLoaded } = useGitHubSettings()

  const [settingsOpen, setSettingsOpen] = useState(false)
  const [pat, setPat] = useState('')
  const [repo, setRepo] = useState('')
  const [filePath, setFilePath] = useState('')
  const [commitMessage, setCommitMessage] = useState('')

  const [pushStatus, setPushStatus] = useState<'idle' | 'pushing' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')

  // Open settings form when loaded and unconfigured, or populate fields from stored settings
  const [initialized, setInitialized] = useState(false)
  if (isLoaded && !initialized) {
    setInitialized(true)
    if (!settings) {
      setSettingsOpen(true)
    } else {
      setPat(settings.pat)
      setRepo(settings.repo)
      setFilePath(settings.filePath)
      setCommitMessage(settings.commitMessage)
    }
  }

  async function handleSave() {
    await saveSettings({ pat, repo, filePath, commitMessage })
    setSettingsOpen(false)
  }

  async function handlePush() {
    if (!settings) return
    setPushStatus('pushing')
    setErrorMessage('')
    try {
      await pushHighlightsToGitHub(settings, highlights)
      setPushStatus('success')
      setTimeout(() => setPushStatus('idle'), 3000)
    } catch (err) {
      const e = err as GitHubPushError
      setPushStatus('error')
      setErrorMessage(ERROR_MESSAGES[e.code] ?? e.message)
    }
  }

  const canSave = pat.trim() && repo.trim() && filePath.trim()
  const json = JSON.stringify(highlights, null, 2)

  return (
    <div className="flex flex-col gap-3 flex-1 min-h-0">
      {/* Settings section */}
      <div className="rounded-md border bg-muted/30 shrink-0">
        {settings && !settingsOpen ? (
          <div className="flex items-center justify-between px-3 py-2">
            <span className="text-xs text-muted-foreground font-mono">
              {settings.repo} → {settings.filePath}
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-xs gap-1"
              onClick={() => setSettingsOpen(true)}
            >
              <ChevronDown size={12} />
              Edit
            </Button>
          </div>
        ) : (
          <div className="p-3 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium">GitHub Settings</span>
              {settings && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-xs gap-1"
                  onClick={() => setSettingsOpen(false)}
                >
                  <ChevronUp size={12} />
                  Collapse
                </Button>
              )}
            </div>
            <div className="grid gap-2">
              <div className="grid gap-1">
                <Label className="text-xs">Personal Access Token</Label>
                <Input
                  type="password"
                  placeholder="ghp_xxxxxxxxxxxx"
                  value={pat}
                  onChange={e => setPat(e.target.value)}
                  className="h-7 text-xs font-mono"
                />
              </div>
              <div className="grid gap-1">
                <Label className="text-xs">Repository</Label>
                <Input
                  placeholder="owner/repo"
                  value={repo}
                  onChange={e => setRepo(e.target.value)}
                  className="h-7 text-xs font-mono"
                />
              </div>
              <div className="grid gap-1">
                <Label className="text-xs">File path</Label>
                <Input
                  placeholder="src/content/bookmarks.json"
                  value={filePath}
                  onChange={e => setFilePath(e.target.value)}
                  className="h-7 text-xs font-mono"
                />
              </div>
              <div className="grid gap-1">
                <Label className="text-xs">Commit message</Label>
                <Input
                  placeholder="chore: update highlights"
                  value={commitMessage}
                  onChange={e => setCommitMessage(e.target.value)}
                  className="h-7 text-xs"
                />
              </div>
            </div>
            <Button size="sm" disabled={!canSave} onClick={handleSave} className="w-fit">
              Save Settings
            </Button>
          </div>
        )}
      </div>

      {/* Security note */}
      <p className="text-xs text-muted-foreground shrink-0">
        Your PAT is stored locally in <code className="font-mono">chrome.storage.local</code> and
        never leaves your browser.
      </p>

      {/* JSON preview */}
      <pre className="flex-1 min-h-0 overflow-auto rounded-md border bg-muted/50 p-3 text-xs font-mono whitespace-pre leading-relaxed">
        {json}
      </pre>

      {/* Push button */}
      <div className="shrink-0 flex flex-col gap-1.5">
        <Button
          size="sm"
          disabled={!settings || pushStatus === 'pushing'}
          onClick={handlePush}
          className="w-fit gap-1.5"
        >
          {pushStatus === 'pushing' && <Loader2 size={14} className="animate-spin" />}
          {pushStatus === 'success' && <Check size={14} className="text-green-500" />}
          {pushStatus !== 'pushing' && pushStatus !== 'success' && <Github size={14} />}
          {pushStatus === 'pushing'
            ? 'Pushing…'
            : pushStatus === 'success'
              ? 'Pushed!'
              : 'Push to GitHub'}
        </Button>
        {pushStatus === 'error' && (
          <p className="text-xs text-destructive">{errorMessage}</p>
        )}
      </div>
    </div>
  )
}
