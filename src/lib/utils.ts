import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { Highlight, WeekGroup } from './types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function parseTags(raw: string): string[] {
  return [...new Set(
    raw.split(',')
      .map(t => t.trim().toLowerCase())
      .filter(t => t.length > 0)
  )]
}

function getMondayOfWeek(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay()
  const offset = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + offset)
  d.setHours(0, 0, 0, 0)
  return d
}

function formatWeekLabel(monday: Date): string {
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)

  const fmt = (d: Date) =>
    d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

  return `Week of ${fmt(monday)} – ${fmt(sunday)}`
}

export function groupByWeek(highlights: Highlight[]): WeekGroup[] {
  const sorted = [...highlights].sort((a, b) => b.timestamp - a.timestamp)
  const groups = new Map<string, WeekGroup>()

  for (const h of sorted) {
    const monday = getMondayOfWeek(new Date(h.timestamp))
    const weekKey = monday.toISOString().slice(0, 10)

    if (!groups.has(weekKey)) {
      groups.set(weekKey, {
        weekKey,
        weekLabel: formatWeekLabel(monday),
        highlights: [],
      })
    }
    groups.get(weekKey)!.highlights.push(h)
  }

  return [...groups.values()]
}

export function truncateUrl(url: string, max = 50): string {
  const stripped = url.replace(/^https?:\/\//, '')
  if (stripped.length <= max) return stripped
  const half = Math.floor((max - 3) / 2)
  return stripped.slice(0, half) + '...' + stripped.slice(stripped.length - half)
}

export function formatRelativeTime(timestamp: number): string {
  const diffMs = Date.now() - timestamp
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)
  const diffWeek = Math.floor(diffDay / 7)

  if (diffSec < 60) return 'just now'
  if (diffMin < 60) return `${diffMin} minute${diffMin === 1 ? '' : 's'} ago`
  if (diffHour < 24) return `${diffHour} hour${diffHour === 1 ? '' : 's'} ago`
  if (diffDay < 7) return `${diffDay} day${diffDay === 1 ? '' : 's'} ago`
  if (diffWeek < 4) return `${diffWeek} week${diffWeek === 1 ? '' : 's'} ago`
  return new Date(timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
