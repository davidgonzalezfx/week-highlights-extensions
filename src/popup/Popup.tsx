import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { getActiveTabInfo } from '@/lib/chrome'
import { HighlightForm } from '@/components/popup/HighlightForm'
import { useTheme } from '@/hooks/useTheme'

interface TabInfo {
  title: string
  url: string
}

export function Popup() {
  const [tabInfo, setTabInfo] = useState<TabInfo | null>(null)
  const { theme, toggle: toggleTheme } = useTheme()

  useEffect(() => {
    getActiveTabInfo().then(info => setTabInfo(info))
  }, [])

  return (
    <div className="w-[400px] min-h-[300px] p-4 bg-background">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h1 className="text-base font-semibold tracking-tight">Weekly Highlights</h1>
          <p className="text-xs text-muted-foreground">Save this page to your highlights</p>
        </div>
        <button
          onClick={toggleTheme}
          className="rounded-md p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
        </button>
      </div>

      {tabInfo === null ? (
        <div className="space-y-3 animate-pulse">
          <div className="h-8 rounded bg-muted" />
          <div className="h-10 rounded bg-muted" />
          <div className="h-20 rounded bg-muted" />
          <div className="h-10 rounded bg-muted" />
        </div>
      ) : (
        <HighlightForm defaultTitle={tabInfo.title} defaultUrl={tabInfo.url} />
      )}
    </div>
  )
}
