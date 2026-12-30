# Feelings

A private, ad-free journal PWA. Entries are stored as JSON files in your own Google Drive — no backend database, no accounts beyond your Google account.

See `PROGRESS.md` for build status, architecture notes, and decisions made along the way. See `DESIGN.md` for the design guide.

## Running locally

```bash
npm install
npm run dev       # frontend, http://localhost:5173
npm run dev:api   # transcribe proxy, http://localhost:8787
```

Copy `.env.example` → `.env` (Google OAuth Client ID) and `.env.server.example` → `.env.server` (Groq API key) and fill in real values before running.

## Sharing with testers

Access is controlled in Google Cloud Console (project "Journal App" → Google Auth Platform → **Audience → Test users**) while the consent screen is in Testing mode. Add a tester's Google address there; no redeploy needed. Each user's entries live in their own Google Drive. If sign-in hangs on "Connecting…", a browser extension is blocking the Google popup — try Incognito or disable extensions. Details in `PROGRESS.md`.
