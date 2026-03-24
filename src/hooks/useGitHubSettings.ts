import { useEffect, useState } from 'react'
import { getGitHubSettings, saveGitHubSettings } from '@/lib/github'
import type { GitHubSettings } from '@/lib/github'

export function useGitHubSettings() {
  const [settings, setSettings] = useState<GitHubSettings | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    getGitHubSettings().then(s => {
      setSettings(s)
      setIsLoaded(true)
    })
  }, [])

  async function saveSettings(s: GitHubSettings) {
    await saveGitHubSettings(s)
    setSettings(s)
  }

  return { settings, saveSettings, isLoaded }
}
