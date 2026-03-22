# TL;DW — Too Long; Didn't Watch

Paste any YouTube video URL and get an instant AI-powered summary with timestamps, emojis, and one-sentence descriptions for each segment. Ask follow-up questions about the video, and export summaries as Markdown or PDF.

## Local Development

```bash
npm install
cp .env.example .env
# Add your Anthropic API key to .env
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Deploy to Vercel

1. Push the project to a GitHub repository
2. Go to [vercel.com](https://vercel.com) → New Project → Import GitHub repo
3. Add `ANTHROPIC_API_KEY` in Project Settings → Environment Variables
4. Click Deploy — Vercel auto-detects Vite and builds correctly
5. You get a public URL instantly — bookmark on all devices

## Access from Any Device

- Bookmark the Vercel URL on your phone and other laptops
- On iPhone: Safari → Share → Add to Home Screen for app-like access
- Works in any modern browser, no install required

## Tech Stack

- **Frontend:** React (Vite), TailwindCSS
- **Backend:** Vercel Serverless Functions
- **AI:** Anthropic Claude API
- **Transcript:** youtubei.js (no API key required)
