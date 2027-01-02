# Tracalorie (Complete Vercel Overhaul)

## Files Included
- `index.html` — Full frontend app (copy/paste meals, favorites, days of week, goal weight + TDEE calculator, fridge/menu AI coach, accurate meal/bag/kJ label scanner, barcode scanner, water tracker, weekly calorie bank, shift-worker rollover, light/dark theme, CSV/JSON export, and robust Median/GoNative Health Bridge sync).
- `api/gemini.js` — Serverless Vercel proxy for the Gemini API with automatic model fallback and a `GET /api/gemini` health check.
- `vercel.json` — Clean v2 config (no conflicting `/api/*` rewrite loop).
- `manifest.json` — PWA web app manifest.
- `.gitignore` — Keeps local env and build artifacts out of GitHub.

## Deployment (GitHub -> Vercel)
1. Upload/extract these files into your `irish287/tracalorie` GitHub repository (replacing the old files).
2. In Vercel -> Project Settings -> **Environment Variables**, ensure **`GEMINI_API_KEY`** is set for **Production**, **Preview**, and **Development**.
3. Redeploy if you just added the key. Visit `https://tracalorie-vercel.vercel.app/api/gemini` — it should return `{"ok":true,"service":"Tracalorie Gemini Proxy","configured":true}`.
