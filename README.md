# Weekly Highlights

A Chrome extension to bookmark and curate the web pages you actually care about, organized by week. Save links with notes and tags as you browse, then review, search, and export them later.

![Manage page showing highlights grouped by week](docs/screenshot-manage.png)

## Features

- **One-click save** — click the extension icon on any page to save its title, URL, notes, and tags
- **Weekly view** — highlights are automatically grouped by week so you can see what you were reading at a glance
- **Tag filtering** — sidebar shows all your tags with counts; click any to filter the list
- **Full-text search** — searches across title, URL, notes, and tags simultaneously
- **Edit and delete** — update any highlight inline from the manage page
- **Export** — download your highlights as JSON, CSV, or Markdown
- **Push to GitHub** — sync your highlights to any repo via a Personal Access Token (stored locally, never sent anywhere except the GitHub API)
- **Dark / light theme** — remembers your preference

![Export dialog showing GitHub push settings](docs/screenshot-export.png)

## Installation

The extension is not published to the Chrome Web Store. Install it manually:

**1. Build from source**

```bash
git clone https://github.com/YOUR_USERNAME/week-highlights-extensions.git
cd week-highlights-extensions
npm install
npm run build
```

**2. Load in Chrome**

1. Open `chrome://extensions`
2. Enable **Developer mode** (toggle in the top-right corner)
3. Click **Load unpacked**
4. Select the `dist/` folder

The extension icon will appear in your toolbar.

## Usage

### Saving a highlight

Click the extension icon while on any page. The title and URL are pre-filled. Add optional notes and tags (comma-separated), then click **Save Highlight**. Hit **Manage** to open the full browse view.

![Popup showing the save form for a GitHub page](docs/screenshot-popup.png)

### Browsing your highlights

Click **Manage highlights** at the bottom of the popup, or go to `chrome://extensions` > Weekly Highlights > **Extension options**. From there you can search, filter by tag, edit, and delete highlights.

### Exporting

Click the download icon in the top-right of the manage page. Choose a format:

| Format | Contents |
|--------|----------|
| JSON | Full structured data, good for programmatic use |
| CSV | Spreadsheet-friendly, importable anywhere |
| Markdown | Grouped by week with links, ready for a blog or notes |
| GitHub | Push the JSON directly to a file in any GitHub repo |

### GitHub push setup

1. Create a GitHub [Personal Access Token](https://github.com/settings/tokens) with `repo` scope (classic) or `contents: write` (fine-grained)
2. Open the Export dialog > **GitHub** tab
3. Fill in your PAT, the repo (`owner/repo`), and the target file path
4. Click **Save Settings**, then **Push to GitHub**

Your PAT is stored in `chrome.storage.local` and is never sent anywhere except the GitHub API over HTTPS.

## Development

```bash
npm run dev          # Start Vite dev server with HMR
npm run build        # Build extension to dist/
npm run generate-icons  # Regenerate PNG icons from scripts/generate-icons.js
```

**Tech stack:** Vite + `@crxjs/vite-plugin`, React 18, TypeScript, Tailwind CSS, Radix UI

**Project structure:**

```
src/
  popup/          # Extension popup (save a highlight)
  manage/         # Full-page manage UI (browse / search / export)
  components/     # React components
  hooks/          # useHighlights, useTheme, useGitHubSettings
  lib/            # types, storage, chrome API wrappers, GitHub API
```

All data lives in `chrome.storage.local` under the key `weekly-highlights-v1`.

## License

MIT
