# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Start Vite dev server
npm run build      # Build extension to dist/
npm run generate-icons  # Regenerate PNG icons from scripts/generate-icons.js
```

There is no lint or test script configured.

To load the extension in Chrome: build first, then load `dist/` as an unpacked extension in `chrome://extensions`.

## Architecture

This is a **Chrome Extension (Manifest V3)** built with Vite + `@crxjs/vite-plugin`, React 18, TypeScript, and Tailwind CSS. UI primitives come from Radix UI with shadcn/ui-style components in `src/components/ui/`.

### Two entry points

- **Popup** (`src/popup/`) — shown when clicking the extension icon. Reads the active tab URL/title via `src/lib/chrome.ts` and renders `HighlightForm` to save a new highlight.
- **Manage page** (`src/manage/`) — opens as a full tab from the options UI. Full browse/search/filter/edit/delete interface grouped by week.

### Data layer

- `src/lib/types.ts` — `Highlight` (id, title, url, notes, tags, timestamp) and `HighlightDraft`
- `src/lib/storage.ts` — reads/writes all highlights to `chrome.storage.local` under key `weekly-highlights-v1`
- `src/hooks/useHighlights.ts` — single hook that wraps all CRUD operations and listens for `chrome.storage.onChanged` to sync state across open tabs/pages

### Path alias

`@/` resolves to `src/` (configured in `vite.config.ts`).

### Agent

A `frontend-designer` sub-agent is defined in `.claude/agents/frontend-designer.md`. Use it for UI/component design tasks.
