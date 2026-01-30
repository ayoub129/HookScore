# HookScore

A Chrome extension (Manifest V3) that analyzes social media hooks and captions. Built with **TypeScript**, **React**, and **Vite**.

## Features

- **Analyze** – Paste a hook/caption, choose platform (TikTok, Instagram, YouTube, X, LinkedIn) and tone (neutral, bold, funny, luxury), then click **Analyze**.
- **Results** – Score (0–100), hook type, 4 bullet reasons (what works / what doesn’t), 3 improved rewrites, and 1 “best version,” each with a **Copy** button.
- **Use Selected Text** – Select text on any page, open the popup, and click **Use Selected Text** to fill the text area.
- **History** – Last 20 analyses stored in `chrome.storage.local`; open the **History** tab to revisit and re-display any result.
- **Settings** – Set API base URL and (if your backend provides it) see remaining free credits.

## Architecture

- **Popup** – React UI (analyzer form, results, history list, settings).
- **Background** – Service worker: handles `POST /analyze` and messaging; reads/writes settings and history.
- **Content script** – Optional MVP: can be extended to read selection or add in-page actions; “Use Selected Text” currently uses `chrome.scripting.executeScript` from the background.

## API contract

- **Endpoint:** `POST {apiBaseUrl}/analyze`
- **Request:** `{ "text": string, "platform": string, "tone": string }`
- **Response:** `{ "score": number, "type": string, "reasons": string[], "rewrites": string[], "best": string, "creditsRemaining"?: number }`

Default base URL: `https://api.myapp.com`.

## Run locally and load in Chrome

1. **Install dependencies**
   ```bash
   cd HookScore
   npm install
   ```

2. **Build the extension**
   ```bash
   npm run build
   ```
   Output is in the `dist/` folder.

3. **Load unpacked in Chrome**
   - Open `chrome://extensions/`
   - Turn on **Developer mode**
   - Click **Load unpacked**
   - Select the **`dist`** folder inside the project

4. **Development (rebuild on change)**
   ```bash
   npm run dev
   ```
   Keep this running; after code changes, go to `chrome://extensions/` and click the **Reload** icon on HookScore.

## Project layout

```
HookScore/
├── public/
│   ├── manifest.json      # Extension manifest (V3)
│   └── icons/             # 16.png, 48.png, 128.png (add your own or leave default)
├── src/
│   ├── background.ts      # Service worker: API, messaging, storage
│   ├── content.ts         # Content script (optional MVP)
│   ├── types.ts           # Shared types and constants
│   ├── vite-env.d.ts
│   └── popup/
│       ├── main.tsx       # React entry
│       ├── App.tsx        # Tabs: Analyze, History, Settings
│       ├── ResultView.tsx # Score, reasons, rewrites, best, copy buttons
│       ├── HistoryView.tsx
│       ├── SettingsView.tsx
│       ├── api.ts         # chrome.runtime.sendMessage wrappers
│       ├── popup.css      # Styles
│       └── ...
├── popup.html             # Popup HTML entry
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## Permissions

- **storage** – Settings and history.
- **activeTab** – Access to the current tab for “Use Selected Text.”
- **scripting** – Execute a small script in the active tab to read selected text.

## Icons

Put `16.png`, `48.png`, and `128.png` in `public/icons/`. If they’re missing, Chrome will use a default icon; the extension still works.

## Error handling and UI

- API errors are shown under the Analyze button.
- “Use Selected Text” shows a message if nothing is selected or the tab can’t be read.
- Loading state: Analyze button shows a spinner and “Analyzing…” while the request is in progress.
- Copy buttons show “Copied” briefly after a successful copy.
