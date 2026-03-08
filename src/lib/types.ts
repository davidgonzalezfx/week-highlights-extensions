export interface Highlight {
  id: string
  title: string
  url: string
  notes: string
  tags: string[]
  timestamp: number
}

export type HighlightDraft = Omit<Highlight, 'id' | 'timestamp'>

export interface WeekGroup {
  weekLabel: string
  weekKey: string
  highlights: Highlight[]
}
