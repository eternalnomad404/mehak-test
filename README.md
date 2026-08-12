<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Apex Tasks

Minimal AI-powered task manager. AI summaries run through Gemini on the server (`/api/ai-summary`) so the API key never ships to the browser.

## Run Locally

**Prerequisites:** Node.js 20+

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and set `GEMINI_API_KEY`
3. Run: `npm run dev`
4. Open http://localhost:3000

## Deploy to Vercel (from GitHub)

1. Push this repo to GitHub (do **not** commit `.env`).
2. In [Vercel](https://vercel.com): **Add New Project** → import the GitHub repo.
3. Framework preset should be **Vite** (`build`: `npm run build`, output: `dist`).
4. Add environment variable:
   - Name: `GEMINI_API_KEY`
   - Value: your Gemini API key
   - Environments: Production, Preview, Development
5. Deploy. Every push to the connected branch triggers a new deployment.

Optional: set `APP_URL` to your Vercel URL (e.g. `https://your-app.vercel.app`).

### What Vercel uses

| Concern | Local (`npm run dev`) | Vercel production |
| --- | --- | --- |
| Frontend | Vite | Static `dist/` |
| `/api/ai-summary` | Vite middleware | Serverless function in `api/ai-summary.ts` |
| Secrets | `.env` (gitignored) | Vercel Environment Variables |
