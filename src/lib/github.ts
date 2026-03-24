import type { Highlight } from './types'

const GITHUB_SETTINGS_KEY = 'github-settings-v1'

export interface GitHubSettings {
  pat: string
  repo: string
  filePath: string
  commitMessage: string
}

export type GitHubPushErrorCode =
  | 'auth'
  | 'not_found'
  | 'permission'
  | 'conflict'
  | 'network'
  | 'unknown'

export interface GitHubPushError {
  code: GitHubPushErrorCode
  message: string
}

export async function getGitHubSettings(): Promise<GitHubSettings | null> {
  const result = await chrome.storage.local.get(GITHUB_SETTINGS_KEY)
  return (result[GITHUB_SETTINGS_KEY] as GitHubSettings) ?? null
}

export async function saveGitHubSettings(settings: GitHubSettings): Promise<void> {
  await chrome.storage.local.set({ [GITHUB_SETTINGS_KEY]: settings })
}

function encodeBase64(str: string): string {
  const bytes = new TextEncoder().encode(str)
  return btoa(String.fromCharCode(...bytes))
}

function throwFromStatus(status: number, fallbackMessage: string): never {
  if (status === 401) throw { code: 'auth', message: 'Unauthorized' } as GitHubPushError
  if (status === 403) throw { code: 'permission', message: 'Forbidden' } as GitHubPushError
  if (status === 404) throw { code: 'not_found', message: 'Not found' } as GitHubPushError
  if (status === 409 || status === 422)
    throw { code: 'conflict', message: 'Conflict' } as GitHubPushError
  throw { code: 'unknown', message: fallbackMessage } as GitHubPushError
}

export async function pushHighlightsToGitHub(
  settings: GitHubSettings,
  highlights: Highlight[],
): Promise<void> {
  const { pat, repo, filePath, commitMessage } = settings
  const apiBase = `https://api.github.com/repos/${repo}/contents/${filePath}`
  const headers = {
    Authorization: `Bearer ${pat}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'Content-Type': 'application/json',
  }

  let sha: string | undefined
  try {
    const getRes = await fetch(apiBase, { headers })
    if (getRes.ok) {
      const data = await getRes.json()
      sha = data.sha
    } else if (getRes.status !== 404) {
      throwFromStatus(getRes.status, getRes.statusText)
    }
  } catch (err) {
    if ((err as GitHubPushError).code) throw err
    throw { code: 'network', message: String(err) } as GitHubPushError
  }

  const json = JSON.stringify(highlights, null, 2)
  const body: Record<string, string> = {
    message: commitMessage || 'chore: update highlights',
    content: encodeBase64(json),
  }
  if (sha) body.sha = sha

  try {
    const putRes = await fetch(apiBase, { method: 'PUT', headers, body: JSON.stringify(body) })
    if (!putRes.ok) throwFromStatus(putRes.status, putRes.statusText)
  } catch (err) {
    if ((err as GitHubPushError).code) throw err
    throw { code: 'network', message: String(err) } as GitHubPushError
  }
}
