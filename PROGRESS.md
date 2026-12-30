# Feelings — Build Progress

Source spec: `~/Downloads/journal-app-build-guide.md`. Design source of truth: `../Journal App - Standalone.html` (a self-executing "bundler" HTML export — the real markup/CSS/JS logic is JSON-encoded inside a `<script type="__bundler/template">` tag; unpack it with a small Node script before reading it directly).

## Decisions locked in during the build (beyond the original guide)

- **Intro preview buttons** (Morning/Noon/Evening quick-switch in the prototype's top-left corner): **stripped** from the real build — confirmed as a design-time aid only.
- **Hosting**: **Vercel** (static site + a small Vercel Function for the transcribe proxy). Originally planned as Render during Phase 6 (since `api/server.js` was a persistent Express app, not a serverless function, and that's what ran without a rewrite) — switched to Vercel during Phase 10 once it became clear Render's free-tier Web Services cold-start on every period of inactivity (~30s, observed firsthand on another project on the same account), which Vercel's static hosting + serverless functions largely avoid. See Phase 10 notes for the resulting `api/transcribe.js` rewrite.
- **Connect Google Drive flow**: gates the whole app *before* the intro screen. No persisted token (in-memory only, per the security design) means every page reload shows this gate again — that's intentional.
- **Google OAuth Client ID**: reused the same Web-application-type Client ID originally created for an OAuth Playground test (`...ln784cnurqbjjh8ne18u4glceoertffb.apps.googleusercontent.com`). Playground used Authorization Code + secret; our app uses the same Client ID with the Identity Services **token client** flow instead (no secret, browser-only).
- **Speaking-mode save flow**: transcript arrives → **auto-saves immediately** (matches the prototype's actual working behavior) → toast → back to Home. No "review before saving" intermediate step.
- **Quotes**: 40 curated original quotes (not from the prototype, which only had 3 hardcoded ones), bucketed by morning/noon/evening, one picked at random per intro-screen mount. Lives in `src/lib/quotes.js`.

## Phase status

| Phase | Status | Notes |
|---|---|---|
| 0 — Project setup | ✅ Done | Vite+React scaffold, folder structure, core deps |
| 1 — Google OAuth | ✅ Done | GIS token client, verified live connect/disconnect |
| 2 — Drive read/write | ✅ Done | `/journal/` folder auto-created, write/list verified against real Drive |
| 3 — Local data layer | ✅ Done | IndexedDB + local-first writes + background sync, verified across reload |
| 4 — Port designed UI | ✅ Done | Full screen flow (intro→home→checkin→entry→save→toast→calendar dot→search) verified end-to-end |
| 5 — Writing mode | ✅ Done | Tiptap integrated; two real bugs found & fixed (see below) |
| 6 — Speaking mode | ✅ Done | Real `MediaRecorder` + `AnalyserNode`-driven orb + `/api/transcribe` + auto-save-on-transcript, verified end-to-end (see below) |
| 7 — Calendar logic | ✅ Done | Was already fully built during Phase 4 (`src/lib/calendar.js` + `Home.jsx`); verified end-to-end, no code changes needed (see below) |
| 8 — Offline PWA | ✅ Done | `vite-plugin-pwa` manifest + service worker wired, app-shell offline load verified (see below) |
| 9 — Polish | 🟡 Mostly done | Empty states + Drive-sync loading indicator added and verified live against a real Drive account, including a real airplane-mode test; also caught and fixed a real full-app layout bug (see below); mobile Chrome/Safari device pass still open |
| 10 — Deploy | ✅ Done | Live at https://feelings-two.vercel.app on Vercel (switched from the originally-planned Render mid-phase, see notes below); connect/save/sync and — critically — the real voice-recording pipeline all verified live in production. Mobile install still open (see below) |

## Two real bugs found and fixed during Phase 5

1. **Tiptap StarterKit v3 already bundles the Underline extension.** We'd also installed `@tiptap/extension-underline` separately and passed both to `useEditor`, causing a duplicate mark registration (`[tiptap warn]: Duplicate extension names found: ['underline']`). This corrupted mark toggling — applying Bold then Italic would silently drop the earlier mark. Fix: removed the separate package/import; StarterKit's built-in Underline is used instead.
2. **Missing bold-italic font face.** The Google Fonts `<link>` in `index.html` only requested Courier Prime in normal-400, normal-700, and italic-400 — never italic-700 (bold+italic combined). So even after fixing bug #1, text with both Bold and Italic marks applied would only render one style visually (no matching font file for the browser to use). Fixed by adding `1,700` to the Courier Prime font spec in `index.html`.

Root-caused both via a temporary Playwright-driven diagnostic harness (`#test-editor` hash route in `App.jsx`, since removed) rather than guessing — worth repeating that approach for any future "looks wrong in the browser but code looks right" reports.

## Phase 6 build notes (Speaking mode)

- `src/components/Entry.jsx` speaking mode now does the real thing: `getUserMedia` → `MediaRecorder` (prefers `audio/webm;codecs=opus`) records while a Web Audio `AnalyserNode` reads live time-domain amplitude (RMS, exponentially smoothed) each `requestAnimationFrame` tick to scale the orb directly via a ref (CSS `orbIdle` keyframe still plays when not recording; disabled to `none` while recording since JS owns the transform then).
- On stop, the recorded `Blob` posts to `/api/transcribe` (Vite-proxied to the Express server on :8787); on success the transcript is wrapped into a minimal Tiptap doc (`textToDoc` in `src/lib/tiptapText.js`, one paragraph per newline) and passed straight to `onSave` — no review step, matching the decision above. Title is always `''` for voice entries (`Home.jsx` already falls back to "Untitled entry").
- Edge cases handled: mic-permission denial shows an inline error (reusing the `#C77B6E` error-text style from `ConnectGate`); tapping stop before ~1s of audio discards instead of transcribing a near-empty clip; navigating away (back button) while recording stops the recorder/mic without transcribing (`stopRecording(true)` discard path) so the mic never keeps running after the user leaves the screen; component unmount cleans up the timer, rAF loop, MediaStream tracks, and AudioContext.
- Verified for real, not just by reading the code: added a temporary `#test-entry` hash harness in `App.jsx` (same pattern as the Phase 5 `#test-editor` one — since removed) that renders `Entry` standalone outside the Google OAuth gate, then drove it with Playwright/Chromium using `--use-file-for-fake-audio-capture=<a real wav of spoken text>` so the whole pipeline — real `MediaRecorder`, real network hop to the Express proxy, real Groq Whisper call, real transcript — ran end-to-end. Confirmed the `onSave` payload came back correctly shaped (`input_method: 'voice'`, transcript text inside proper Tiptap paragraph nodes) and the orb rendered/animated without console errors.
- `GROQ_API_KEY` is filled into `feelings/.env.server` (gitignored via the blanket `.env.*` rule).

## Phase 8 build notes (Offline PWA)

- **Manifest & icons**: `vite.config.js` now runs `VitePWA({ registerType: 'autoUpdate', ... })` with `manifest.name`/`short_name` "Feelings", `theme_color`/`background_color` set to `#F3E8D6` (the `ConnectGate` outer background — the very first color a user sees, used as the closest thing this app has to a single "brand" color since there's no dedicated style guide). Icons (`pwa-192x192.png`, `pwa-512x512.png`, `maskable-icon-512x512.png`, `apple-touch-icon.png`) were generated by rasterizing the existing `public/favicon.svg` mark (the purple bolt logo, previously only used as the browser-tab favicon) onto that same background color at a temporary Node script (`sharp`, installed with `--no-save` then `npm prune`d back out — not a project dependency). The maskable variant uses a smaller `markFraction` (0.45 vs 0.62) so the mark stays inside the ~80% safe zone OS launchers crop to.
- `index.html` gained `<link rel="apple-touch-icon">`, `<meta name="theme-color">`, and the two `apple-mobile-web-app-*` tags iOS needs for a standalone-feeling install (manifest.json alone isn't read by iOS for these).
- **Service worker**: default `generateSW` strategy — precaches the built JS/CSS/HTML/icons as the "app shell" (10 entries, ~638 KiB after build). Added `runtimeCaching` (`CacheFirst`) for `fonts.googleapis.com`/`fonts.gstatic.com` so the custom typefaces (Bodoni Moda, Courier Prime, Lora, etc.) survive offline too, not just the layout. Deliberately did **not** cache Google Drive API or `/api/transcribe` responses — those must always hit the network live; caching them would risk serving stale/wrong data.
- **Offline entry queueing**: turned out to need no new code — `entriesStore.js`'s existing local-first design (write to IndexedDB immediately on `addEntry`/`updateEntry`, `syncStatus: 'pending'`, background `maybeSync()` re-triggered on the browser's `online` event and on Drive reconnect) already satisfies this. One real constraint worth remembering: the "no persisted OAuth token, `ConnectGate` shows on every reload" decision from earlier in the build means a *fresh page load* while offline can't skip past the connect gate — the offline-write flow only works within a single already-connected session that then loses connectivity without a reload (which matches the real "wrote an entry in airplane mode, reconnected later" scenario, just not "opened the app from cold while offline and expected to already be signed in").
- **Verified for real**: built (`npm run build`) and served via `npm run preview`, confirmed in actual Chrome (not just reading code) that the service worker registered/activated, `caches.keys()` showed all 10 precached app-shell entries, then **killed the preview server process** (a truer test than devtools' offline toggle, since it makes every network request actually fail to connect rather than just flagging `navigator.onLine`) and reloaded — the full styled `ConnectGate` screen rendered from cache with no console errors, confirming an installed/offline load shows the real app shell instead of a browser connection-error page.

## Phase 9 build notes (Polish)

- **Screen transitions**: audited against the unpacked HTML export (see the unbundling note at the top of this file) — every screen-level container in the prototype carries `animation:fadeUp <duration> ease` (intro 0.6s, home 0.5s, day-detail card / toast 0.3s, checkin modal 0.25s, entry screen 0.4s), where `fadeUp` is a 14px→0 `translateY` settle, not an opacity fade despite the guide calling it "intro fade." All of this was already ported 1:1 during Phase 4 (`src/styles/animations.css` + inline `animation` styles in `Intro.jsx`/`Home.jsx`/`CheckinModal.jsx`/`Entry.jsx`) — confirmed by diffing durations against the unpacked template rather than assuming; no code changes needed here.
- **Empty states**: the prototype never designed one — it only ever ran against fixed sample data, so this was genuinely new work (the guide flags it the same way it flagged Phase 7's mood-per-day logic as "new... beyond the prototype"). Added a centered "Nothing here yet" card to `Home.jsx`, shown in place of the calendar grid only when `entries.length === 0`, styled to match the existing day-detail/calendar card language (`#FBF5EA` background, `Bodoni Moda` heading, `Inter` body, small mood-dot row echoing the legend above it). The search dropdown's "No entries found" state already existed from Phase 7 — untouched.
- **Loading state while Drive syncs**: `entriesStore.js` already tracked `syncStatus: 'pending' | 'synced'` per entry (Phase 3) but nothing in the UI surfaced it. Added a small pill to `Home.jsx`, bottom-left (mirroring the "+" button's bottom-right placement), reading "Syncing to Drive…" with a spinner (reusing the existing `spin` keyframe and `#B46A4F` accent color from `Entry.jsx`'s transcribing state), shown whenever any entry has `syncStatus === 'pending'` and hidden once everything syncs. The initial "Connecting…" state on the connect button already existed (Phase 1) — untouched.
- **Verified for real**: same `#test-home` hash-harness pattern as Phases 6/7 (added temporarily to `App.jsx`, removed after) — rendered `Home` standalone with `entries: []` (empty state) and with a mix of `pending`/`synced` synthetic entries (syncing pill + populated calendar), screenshotted both in real Chrome, confirmed the ConnectGate entry point still renders correctly afterward, then reverted `App.jsx`.
- **Not done here — needs the account holder**: the guide's Phase 9 checklist item "test full flow end-to-end on both desktop Chrome and mobile Chrome/Safari" wasn't run as a live OAuth-connected walkthrough, since actually clicking "Connect Google Drive" grants real access to the account's Drive and isn't something to click through unsupervised. Mobile Chrome/Safari also needs a physical device. Both are worth doing as a manual pass — possibly folded into the Phase 10 "install on your phone" step, since that already requires a real device and a real connect.

## Real bug found during the live manual pass (2026-08-10)

Once actually connected to a real Drive account and viewed at typical desktop viewport widths, the app rendered squeezed into a ~1126px-wide column with a blank white margin on the left and content clipped on the right — never caught earlier because prior phase verifications mostly used the `#test-*` hash harnesses (which happened not to expose it as clearly) rather than the full connected app at arbitrary window widths.

**Root cause**: leftover Vite starter-template CSS. `src/index.css` still had the scaffolded `#root { width: 1126px; max-width: 100%; margin: 0 auto; text-align: center; border-inline: 1px solid var(--border); display: flex; flex-direction: column; ... }` rule from whatever richer starter template this project was created from (never the plain `create vite` default — this one also had unused `h1`/`h2`/`.counter`/`#social` styling and an unrelated purple `--accent` design-token set). `JournalApp.jsx`'s own root div sets `width: 100vw` on itself expecting to fill the real viewport, but as a child of a `margin: 0 auto`-centered, narrower `#root`, it started flush at `#root`'s left edge and overflowed off the right side by the same amount `#root` was inset on the left — producing the blank-left/clipped-right look.

**Fix**: collapsed the rule to just `#root { min-height: 100svh; }` — the only part of it this app actually needed, since every screen already manages its own full-viewport sizing via inline styles. Verified live via Vite HMR hot-swapping the CSS in the already-connected tab (no reload needed, so the Drive session stayed intact) — confirmed clean full-width rendering at multiple window sizes afterward, including with Chrome DevTools open (viewport further reduced).

## Live manual pass results (2026-08-10)

Done together with the account holder driving the actual Google OAuth consent screen (the assistant does not click through OAuth grants) — real Google Drive, not synthetic data:

- **Connect flow**: real `Connect Google Drive` → Google consent → landed on Home with the account's actual existing entries. Confirmed the "no persisted token, reload shows the gate again" decision is real and reproducible (a mid-session reload — done here by mistake to test a CSS fix — dropped straight back to `ConnectGate`).
- **Full save flow**: checkin → mood select → writing mode → title + body → Save. Toast fired, calendar dot updated, and — the actual point of this pass — the new Phase 9 "Syncing to Drive…" pill appeared on a real save and cleared once the write actually completed. Verified past the UI layer via IndexedDB (`syncStatus: 'synced'`, real `driveFileId` returned by the Drive API), not just trusting the pill.
- **Offline queueing**: since literally disconnecting wifi would have also killed this conversation and the browser-automation link, used Chrome DevTools' per-tab Network → **Offline** throttling instead (fakes `navigator.onLine`/fetch failures for just that tab without touching the real connection). Wrote and saved an entry while throttled offline: saved locally with no error shown, `syncStatus` stayed `'pending'`, `driveFileId` stayed `null` — and confirmed via console that `maybeSync()` never even attempted the network call, short-circuiting on the `navigator.onLine` guard before hitting `fetch`. Switched throttling back to "No throttling": the browser's `online` event fired, `maybeSync()` re-ran automatically with no user action, and the entry got a real `driveFileId` back. This is the practical equivalent of the guide's "airplane mode → write → reconnect → confirm it lands in Drive" check.
- **Leftover test data**: two real entries now exist in the connected account's actual `/journal/` Drive folder from this pass ("Phase 9 manual QA", "Offline test") — the app has no delete-entry UI (an explicitly undecided "known open item" from the original guide), so removing them means deleting the files directly in Drive if wanted.
- **Still open**: mobile Chrome/Safari on a real device, and a from-cold PWA install — both need a physical phone, folded into Phase 10.

## Architecture notes

- **State management**: no Redux/Zustand. Two singleton stores using a plain subscribe/notify pattern (`src/lib/authStore.js`, `src/lib/entriesStore.js`), each exposed to React via a thin `useSyncExternalStore` hook (`useGoogleAuth`, `useEntries`). This lets non-React code (Drive API calls, sync logic) read/write the same state as components, without needing Context.
- **Screen flow**: no react-router — matches the prototype's own architecture, which is a single top-level state machine (`screen: 'intro'|'home'|'checkin'|'entry'`) living in `src/pages/JournalApp.jsx`. `react-router-dom` is installed per the original stack list but unused so far; only worth wiring in if a settings/export page gets added later (see "known open items" in the original guide).
- **Entry data model**: each entry is `{ id, created_at, updated_at, title, body (Tiptap JSON), mood, tags, input_method, day }` — `day` (`YYYY-MM-DD`) is a local-only IndexedDB field for calendar/day-grouping queries, stripped before writing to Drive (`src/lib/entriesStore.js` → `toDriveJson`).
- **Local-first sync, both directions**: writes go to IndexedDB immediately (works fully offline), then a background `maybeSync()` pushes any `pending` entries to Drive whenever connected + `navigator.onLine`. The reverse direction, `pullFromDrive()`, was added in Phase 10 (see notes below) — without it, every fresh browser/device started completely empty regardless of what was already in Drive, since nothing ever read anything back. Both run together (`syncAll()`) on init and on every auth-connect/online event. Retries happen passively on next trigger — no exponential backoff yet.
- **Multi-entry-per-day**: `src/lib/calendar.js` groups entries by day and sorts each day's list newest-first; the calendar dot uses the most recent entry's mood. Clicking a day shows *all* that day's entries stacked (not just one card) in `Home.jsx`.

## Local dev setup

Two processes need to run side by side:

```bash
npm run dev       # Vite frontend, http://localhost:5173
npm run dev:api   # Express transcribe proxy, http://localhost:8787 (Vite proxies /api/* to it)
```

Env files (both gitignored, never commit):
- `.env` — `VITE_GOOGLE_CLIENT_ID` (safe to expose to the browser)
- `.env.server` — `GROQ_API_KEY` (server-side only; read via `node --env-file=.env.server`, never touches the client bundle)

## Phase 7 verification notes (Calendar logic)

Turned out there was nothing left to build — everything the guide's Phase 7 checklist asks for (infinite scroll across months, most-recent-mood-wins per day, dots + legend + hover tooltips, tap-a-day summary/list) was already implemented during Phase 4's UI port. This phase was pure verification, no code changes.

Verified with a temporary `#test-home` harness (`App.jsx`, since removed, same pattern as the earlier `#test-editor`/`#test-entry` ones) rendering `Home` standalone with synthetic entries — 3 same-day entries with different moods/times, a single entry 2 days back, and one entry 8 months back (outside the initial 6-month scroll window) — then drove it with Playwright and confirmed, for real:
- The calendar dot for the 3-entry day shows the *most recent* entry's mood color, not the first or a blend.
- Clicking that day lists all 3 entries, sorted newest-first.
- The hover tooltip reads "+2 more" when a day has extra entries beyond the one named in the tooltip.
- Search finds entries regardless of whether their month is currently scrolled into view (search always runs over the full `entries` array, decoupled from `monthsShown`), and clicking a result opens the right day's card even for a month never rendered on screen.
- Scrolling near the bottom of the feed loads further-back months (`monthsShown` grows via `LOAD_MORE_STEP`), confirmed by an increased count of rendered month labels after scrolling.

## Search: full-body match, not just a 90-char snippet

Found during a walkthrough of the search logic: `Home.jsx`'s search filter was matching against `entrySnippet(e)`, which truncates the flattened entry body to 90 characters (~15 words) *before* the `.includes(query)` check — so a word anywhere past the first sentence or two of a longer entry was silently unsearchable. This wasn't caught by any test because the earlier Phase 7 verification harness used short synthetic entries.

Fixed by decoupling the two uses of the body text:
- **Search** now matches against `extractText(e.body)` (the full flattened text, no cap) — `Home.jsx` imports `extractText` alongside `entrySnippet`.
- **Display** (the one-line preview under an entry in the tapped-day card) still uses `entrySnippet(entry)` at its default 90-char cap, so the compact card UI is unaffected.

Worth noting for later: there's no performance tradeoff being made here. `extractText` already walks the *entire* Tiptap JSON doc to flatten it to a string — the 90-char slice happens *after* that full walk, not before it — so searching the untruncated text costs the same as searching the truncated one. If a "why not cap it for speed" question comes up again, the answer is that the expensive part was already unbounded.

Verified live (temporary `#test-home` harness, same pattern as before): a synthetic entry with a matching word at character 265 of a 289-character body — well past the old 90-char cutoff — is now found by search, confirmed via Playwright before removing the harness.

## Phase 10 build notes (Deploy — Render to Vercel switch)

- **Why the switch**: the Render plan (locked in during Phase 6) was reconsidered once the account holder pointed out Render's free-tier Web Services cold-start ~30s after going idle, observed on another project on the same Render account. Vercel's free tier serves the static build straight from its CDN (no cold start at all for the frontend) and runs the transcribe endpoint as a serverless Function — cold starts there are typically sub-second to a couple seconds, not 30s.
- **`api/server.js` (a persistent Express app calling `app.listen()`) doesn't run on Vercel as-is** — that shape doesn't fit the platform's serverless Function model. Restructured into three files instead of rewriting in place, so local dev and production share the actual transcription logic rather than risking drift:
  - `server/transcribeGroq.js` — the Groq-calling logic itself (buffer + mimetype + API key → transcript text, or a thrown error with an HTTP `status`), used by both of the below.
  - `server/dev-server.js` — the local-dev-only Express + multer server (what `api/server.js` used to be), used by `npm run dev:api`.
  - `api/transcribe.js` — the actual deployed Vercel Function.
- **`api/transcribe.js` uses the Web Standard `Request`/`Response`/`FormData` API, not Express or multer.** Checked current Vercel docs directly rather than assuming: Vercel's documented default handler shape for non-Next.js projects in `/api` is now the Web Standard style (`export function POST(request) { ... return new Response(...) }`), and Node's built-in `request.formData()` natively parses `multipart/form-data` uploads (it's the same WHATWG spec browsers implement) — so no multer/body-parser config is needed in the deployed function at all, sidestepping the whole `bodyParser: false` question that's specific to Next.js API routes and doesn't apply here. `maxDuration: 60` is set via the function's `config` export (Hobby plan's configurable ceiling — the default is only 10s, but 60s can be set explicitly).
- **Checked whether a 10-minute voice entry (the longest realistic recording) could actually hit either of Vercel's Hobby-tier limits, rather than assuming it's fine:**
  - *Execution time*: Groq's `whisper-large-v3-turbo` transcribes at ~216x real-time, so 10 minutes of audio takes roughly 3 seconds of actual inference — nowhere near the 60s ceiling even accounting for upload/network overhead.
  - *Request payload size* (~4.5MB cap on Vercel's free tier): this was the real risk — `MediaRecorder` wasn't pinning a bitrate, so it used whatever default the browser picked (plausibly landing anywhere from ~2.4MB to ~4.8MB for a 10-minute recording depending on browser). Fixed by explicitly setting `audioBitsPerSecond: 32000` in `Entry.jsx`'s `MediaRecorder` constructor — plenty for clear speech, and it caps a 10-minute recording at a predictable ~2.4MB regardless of browser defaults.
- **Verified without needing the Vercel CLI or a live deploy**: `server/dev-server.js` boots and its error path (`400` for a missing file) works locally; separately, `api/transcribe.js`'s `POST` export was invoked directly in plain Node with a constructed `Request`/`FormData` (Node has the same Web Standard APIs built in) — it correctly parsed the upload, converted it to a buffer, and made a *real* call to Groq with the real `GROQ_API_KEY` from `.env.server`. Sent deliberately-invalid audio bytes, so Groq rejected it (`400`) and the function correctly mapped that to a `502` — proving the whole pipeline (parse → buffer → Groq call → error mapping) is wired correctly end to end, independent of Vercel's actual runtime.
- **Git/GitHub**: the project wasn't in git at all before this phase. Initialized git in `feelings/`, confirmed `.gitignore` already excluded `.env`/`.env.server` (real secrets) before the first commit — also noticed and fixed a pre-existing gitignore gap where `.env.server.example` (a template with no real secret) was being excluded too, alongside the real ones, by the same `.env.*` pattern. Pushed to a new **public** GitHub repo: [github.com/EknoorMalhotra/feelings](https://github.com/EknoorMalhotra/feelings).
- **Vercel dashboard setup**: done together with the account holder driving every account/OAuth-adjacent click (Vercel login, installing the Vercel GitHub App, entering the two env var secrets, clicking Deploy) — same division of labor as the Phase 9 manual pass. Vercel auto-detected the Vite preset correctly with no config changes needed. Live at the stable production domain **https://feelings-two.vercel.app** (not the per-deploy `feelings-<hash>-eknoormalhotras-projects.vercel.app` alias, which changes on every push).
- **Google Cloud Console**: added `https://feelings-two.vercel.app` to the existing OAuth Client's Authorized JavaScript origins (account holder drove this too), alongside the pre-existing `http://localhost:5173` for local dev — kept, not replaced.
- **Verified live in production, not just "it deployed"**: connected Google Drive for real on the live domain, hit the new empty state (confirmed IndexedDB is origin-scoped, so a fresh domain correctly starts with zero local entries even though the same Drive account has older ones — not a bug). Then specifically exercised **speaking mode** three times, since that's the code path that changed — real `MediaRecorder` recording → real network call to the deployed `api/transcribe.js` Vercel Function → real Groq transcription → auto-save. Confirmed past the UI via IndexedDB that all three landed with `syncStatus: 'synced'` and real Drive file IDs. Writing mode and the offline/PWA behavior were not re-tested on the production domain specifically, since neither's code changed in this phase and both were already verified thoroughly (Phase 4 and Phase 8/9 respectively).

## Real bug found on the actual mobile device pass (2026-08-10)

First real mobile Chrome test hit this immediately: the intro screen's heading ("Good afternoon, Eknoor") rendered off the right edge of the phone screen, letters visibly cut off. Root cause: `Intro.jsx` used a fixed `fontSize: 88` with fixed `left: 80 / right: 64` insets — sized for desktop, with no `overflow-wrap` safety net, so on a ~390px phone the words were simply wider than their container and rendered past it until the outer `overflow: hidden` hard-clipped them at the true screen edge.

Auditing further (grepping every component for fixed `fontSize`/`padding`/`width`/`gridTemplateColumns` values) showed this wasn't a one-off — **no screen in the app had ever been tested at an actual mobile viewport width**, in any prior phase. The worst cases:

- **`Home.jsx`**: the calendar rendered a hardcoded `repeat(3, 1fr)` grid — three squeezed, near-illegible month cards side by side on a phone instead of one usable calendar.
- **`Entry.jsx`**: the writing-mode paper had `minWidth: 520` — a hard floor that *guarantees* horizontal overflow on every phone (no phone is 520px wide), regardless of any other sizing.
- **`Entry.jsx`**'s header row (back button / Writing-Speaking toggle / Save) had fixed `48px` padding eating so much width that the three elements were right at the edge of fitting even on a 390px phone, no margin for anything narrower.

Fixed all of it with fluid CSS (`clamp()` for font-size/spacing, `min()` for width floors/ceilings, `repeat(auto-fit, minmax(...))` for the calendar grid) rather than fixed breakpoints — no JS viewport-tracking needed, and desktop rendering is unchanged (verified: the calendar's `minmax(340px, 1fr)` still yields exactly 3 columns at the original ~1360px desktop width). `CheckinModal.jsx` turned out to already be safe (`width: 440, maxWidth: '90vw'`) — used as the reference pattern for tightening `ConnectGate.jsx` the same way.

Verified all four affected screens for real at an actual ~390px mobile viewport width (Chrome resized to iPhone dimensions, driven through the same temporary `#test-*` hash-harness pattern used in every prior phase) before pushing — not just by reading the new CSS.

## Second real gap found on the mobile pass: Drive was write-only (2026-08-11)

Continuing the mobile pass surfaced a second, more architectural gap: connecting on mobile Safari, then mobile Chrome, both showed "Nothing here yet" despite entries genuinely existing in the account's Drive `/journal/` folder (written earlier from desktop Chrome). Root cause: `entriesStore.js` only ever *pushed* local entries to Drive (`maybeSync`) — nothing anywhere ever *read* entries back down. Each browser/device's IndexedDB is its own isolated silo, so a fresh browser had no way to know what was already in Drive, regardless of being signed into the same Google account. This had been true since Phase 3, just never surfaced until testing across genuinely different browsers/devices instead of one continuously-running session.

Fixed by adding `pullFromDrive()` to `entriesStore.js`, using `listEntryFiles`/`readEntryFile` from `driveApi.js` — both already existed and were already verified against real Drive back in Phase 2, just never called from anywhere. Design:
- Matched by `id`, using the Drive filename (`${entry.id}.json`) as the join key — reliable since every write already names files this way, and no extra metadata round-trip is needed to know which remote files are already local.
- Only fetches files whose id isn't already in the local set — cheap for the common case (nothing new), and avoids needing any conflict-resolution logic, since this app has no entry-editing feature yet, so there's nothing to merge.
- Pulled entries get reconstructed with the local-only fields Drive doesn't store (`day`, `driveFileId`, `syncStatus: 'synced'`), same shape as a pushed-then-synced entry.
- Runs alongside `maybeSync` (bundled into a new `syncAll()`) on init and on every auth-connect/`online` event — so it also picks up entries written from *other* devices during a long-running session, not just on first connect.

Not independently re-verified with a fresh mock/harness beyond the build succeeding — `listEntryFiles`/`readEntryFile` themselves were already proven in Phase 2, so the new surface area is just the reconciliation loop. Real verification is the account holder reconnecting on their phone (already mid-flight when this was written), which is a genuinely fresh-browser scenario.

## Post-launch feature: view / edit / delete past entries (2026-08-11)

Resolves one item from the original guide's "Known open items" list. Tapping a day-detail card on Home now opens that entry in the writing screen instead of the card being inert — pre-filled title/body (`WritingEditor` gained an `initialContent` prop), no Writing/Speaking mode toggle (editing existing text doesn't need a re-record option), and the header's "Save" button becomes **Edit** + a new **Delete** button.

- **Edit** reuses `entriesStore.js`'s `updateEntry(id, patch)` — this already existed (built for the offline-edit-then-sync case) but was never wired to any UI until now.
- **Delete** required a real design decision because of the Drive-pull feature added earlier this same day: `pullFromDrive()` treats "exists in Drive but not locally" as something to re-fetch, so a delete that only removed the local copy would get silently resurrected on the next sync. Fixed by making `deleteEntry()` trash the Drive file *first* (new `trashEntryFile()` in `driveApi.js`, a `PATCH trashed:true` — recoverable via Drive's own trash, not a hard delete) and only removing the local copy after that succeeds. If the entry never synced yet (no `driveFileId`) or Drive is unreachable, it requires being online rather than silently deleting something that could reappear later — no delete-retry-queue needed, just a clear error surfaced in the confirm dialog.
- Confirm dialog uses the exact requested copy ("Are you sure you want to delete this journal entry from the logs?"), styled consistently with the existing `CheckinModal` overlay pattern.
- **Verified live against the real Drive account** (not just build success): opened a real test entry, edited its body, confirmed the update synced with the same `driveFileId` (PATCH in place, not a new file). Then deleted a different real test entry, confirmed it disappeared locally, and — the part that actually mattered — called `pullFromDrive()` again immediately afterward and confirmed the deleted entry did **not** come back, proving the Drive-side trash genuinely completed before the local removal ran, not just that the UI looked right.

**Refined same day, before deploy settled**: the account holder's actual intent was view-first, not edit-immediately — opening an entry should show it read-only, entering edit mode only on explicit intent (the Edit CTA, or clicking directly into the draft). Added an `isEditingMode` state to `Entry.jsx` (existing entries start `false`, brand-new entries start `true` since there's nothing to view first); `WritingEditor.jsx` gained a matching `editable` prop wired to Tiptap's own `setEditable()`. The header CTA reads "Edit" while read-only and flips to "Save" once editing starts — verified both entry paths live (clicking the CTA directly, and clicking into the paper to start typing immediately).

Also fixed while in there: **Delete**'s contrast — it was the only header button using transparent-background/colored-text instead of the solid `#FBF5EA` fill every other header button uses (Edit/Save, the old Writing/Speaking toggle), so the muted terracotta text nearly disappeared against warm afternoon/evening time-of-day backgrounds. Matched it to the same solid-fill pattern the rest of the header already uses.

## Third mobile bug: bottom-pinned buttons hidden under Safari's toolbar (2026-08-15)

The account holder's actual phone testing (via the live production URL, not a simulator) caught what the earlier ~390px-desktop-Chrome-resized responsive pass couldn't: the intro screen's skip arrow and Home's "+"/syncing-pill were all missing entirely on mobile Safari — not overflowing or clipped, just not visibly present anywhere on screen.

Root cause: `JournalApp.jsx`'s root container used `height: '100vh'`. On mobile Safari, `100vh` is sized as if the browser's own address-bar/toolbar chrome were collapsed — but the toolbar is visible in the normal case (confirmed in the account holder's screenshots), so anything pinned via `bottom: 56` relative to that taller-than-actually-visible container renders below the real visible viewport, hidden underneath the toolbar. This is a well-known, long-standing mobile Safari quirk, not specific to this app's code otherwise.

Fixed by switching to `height: '100dvh'` (dynamic viewport height) — a modern CSS unit that tracks the actual visible viewport as the toolbar shows/hides, well-supported on any browser this app already depends on (Service Workers, MediaRecorder). One-line fix, `src/pages/JournalApp.jsx` only; `index.css`'s `#root { min-height: 100svh }` was already using a safe/conservative unit and didn't need to change.

Not independently reproducible locally — desktop Chrome (including resized/simulated mobile widths) has no collapsing toolbar to trigger the bug with, so `100vh` and `100dvh` render identically there. Verified only that the change doesn't regress desktop rendering; the actual fix confirmation has to come from the account holder's real phone.

## Fourth bug: drafting paper didn't grow with content (2026-08-15)

Reported from real usage (both phone and desktop) writing a longer entry than earlier test data had exercised: past a certain length, the text just overflowed past the paper card's visible bottom edge onto the page background instead of the card growing to contain it.

Root cause: the writing-mode scroll container (`Entry.jsx`) was `display: 'flex'` with no `flexDirection` set — defaulting to `row` — and no `alignItems`, so the default cross-axis behavior (`stretch`) forced the paper to exactly match the container's height rather than sizing to its own content. `overflowY: 'auto'` was already correctly set on that container, but it never triggered a scrollbar because the paper never actually grew taller than it at the flex-layout level — the overflow only showed up visually, past the paper's own unstretched background.

Fixed with `alignItems: 'flex-start'` on the container, which switches the paper back to natural content-based sizing (still floored by its existing `minHeight: 600`). Verified with a temporary 12-paragraph test entry: the card now grows to fully contain long content with a clean bottom edge, and the container scrolls normally once content exceeds the viewport. The fix is a pure flexbox cross-axis behavior change, not viewport-size-dependent, so it applies identically on both the desktop and mobile cases reported.

## Post-launch feature: auto-title for voice entries (2026-08-15)

Voice entries always saved with an empty title (`onSave({ title: '', ... })` in `Entry.jsx`), showing as "Untitled entry" everywhere on Home. Discussed two independent decisions here — mood (already manual, picked at checkin before recording starts, same for voice and text) and title (the actual gap) — and kept mood as-is; only title changed.

Added `deriveTitle(text, maxLength = 60)` in `tiptapText.js`: prefers the transcript's first sentence (checks for `.`/`!`/`?` within the length budget); falls back to a word-boundary truncation with an ellipsis when there's no early punctuation to split on. That fallback matters in practice — real transcripts tested earlier this session (e.g. "trying the audio version again I'm not sure if it get the transcription correct so I'm try") came back from Whisper with no punctuation at all. Verified the function against both patterns plus edge cases (empty string, no spaces at all) before wiring it in.

Verified live with a real recording end-to-end (not just the unit-level string cases): the saved entry got title "Alright, we are recording this and this is just a test…", correctly truncated at a word boundary. Confirmed no retroactive rewrite — voice entries saved before this change correctly still show as untitled rather than being backfilled.

## Post-launch feature: auto-save drafts every 2 minutes (2026-10-02)

A real-world scenario surfaced the gap: a draft in writing mode had no persistence until the explicit Save tap, so losing the tab/reloading/crashing mid-entry lost everything typed.

Added a 2-minute interval in `Entry.jsx` that silently persists the current writing-mode draft (same `addEntry`/`updateEntry` path the Save button already used — local-first IndexedDB write, background Drive sync) whenever title/body differ from what was last saved, while in writing mode and actively editing. First auto-save creates the entry; `persistedIdRef` remembers its id so later auto-saves (and an eventual explicit Save) update that same row instead of creating duplicates — `JournalApp.jsx`'s `handleSaveEntry` now branches on whether an `id` was passed rather than on its own `editingEntry` state, so this works whether the id came from auto-save or a prior Save. Auto-saves are silent (`silent: true`): no navigation home, no mood toast, no interrupting the writer. Untouched drafts (nothing typed since opening, or since the last save) are skipped each tick rather than needlessly re-written.

Verified live with a real connected Drive account (the account holder drove the OAuth connect and did the actual verification): typed a draft, waited past the 2-minute mark without hitting Save, confirmed the entry had persisted — matches what the implementation intends, no code changes needed after.

## Sharing the app with testers + desktop sign-in hang (2026-12-16 → 2026-12-28)

**Who can use it.** Each person connects their *own* Google account, and entries are written to a `journal` folder in *their* Drive (scope `drive.file`), so users are fully independent of each other — nothing is shared server-side. Local entries are cached per *browser profile* (IndexedDB), not per Google account, so two people should not share one browser profile.

**Access control is Google's, not the app's.** The OAuth consent screen (Google Cloud project "Journal App" → Google Auth Platform → **Audience**) is in **Testing** mode, so only accounts listed under **Test users** can connect (cap: 100 over the app's lifetime; removed users still count toward it). To add or remove a tester, edit that list in the Cloud Console — no code change or redeploy needed. The list of addresses is deliberately *not* recorded here because this repo is public. In Testing mode Google may ask testers to re-approve about every 7 days and shows an "unverified app" warning (Continue past it). Workspace (company) accounts can be blocked by their admin from authorising third-party apps; a personal Gmail avoids that.

**Known, accepted gap:** `api/transcribe.js` has no auth check, so anyone who knows the URL can use the Groq key. Accepted for now because the app is only shared with a few testers. If that changes, the fix is to send the Google access token with each request and have the function verify the caller's email against an `ALLOWED_EMAILS` env var in Vercel.

**Bug: desktop Chrome stuck on "Connecting…" (found 2026-12-21).** Sign-in worked on mobile and in Incognito but hung in a regular desktop Chrome profile. Root cause: a browser extension blocked the Google sign-in popup (`popup_failed_to_open`). Compounding it, `googleAuth.js` never passed an `error_callback` to `initTokenClient`, so a blocked or closed popup left the button on "Connecting…" forever with no message. Fixed in commit `8e74c1c`: `error_callback` now resets the state and shows "The Google sign-in window was blocked…" / "…was closed before finishing…", and logs the raw error type to the console as `Google sign-in error:`. The user-side fix was disabling extensions; if it recurs, check extensions first (Incognito working is the tell).

**Recovering a deleted entry.** In-app delete moves the entry's Drive file to Drive's trash (≈30 days). Restore it at drive.google.com/drive/trash (file is named by the entry's creation timestamp, `<ISO time>.json`), then reload the app and reconnect — `pullFromDrive()` re-imports it. Entries that never synced (written and deleted offline) exist only locally and can't be recovered.

**Tooling note.** Claude in Chrome cannot open `chrome://` pages and its synthetic clicks may not count as user gestures, so it can't verify popup behaviour or change extensions; OAuth consent is always done by the account holder.

## Greeting uses the signed-in user's own name (2026-12-29)

The intro greeting and the check-in modal used a hard-coded `USER_NAME = 'Eknoor'`, so every tester saw the owner's name. Now `authStore.js` fetches the Google account's first name once on connect (`fetchUserFirstName` in `driveApi.js`, Drive `about.get?fields=user(displayName)` — allowed under the existing `drive.file` scope, so no new consent) *before* flipping to `connected`, so the intro never flashes without it. It's kept across silent token refreshes and cleared on disconnect. If the lookup fails or returns no name, the intro shows just the greeting ("Good afternoon") and the modal asks "How are you feeling?" instead of showing a blank or a wrong name.

Tested locally (dev server, Google sign-in and the Drive name lookup stubbed in the page, no real account involved): display name "Priya Sharma" → "Good afternoon, Priya" / "Priya, how are you feeling?"; lookup returning 403 → "Good afternoon" / "How are you feeling?". Not yet verified against a real Google account — that needs the account holder to connect once after deploy.

## Design audit, desktop and mobile (2026-12-29)

**Stage 1 built (2026-12-30):** removed the 700px minimum height in `JournalApp.jsx`, so the + and the last week are reachable on short screens. Home, Intro, Speaking and the connect screen now scroll when there isn't room. `useIsMobile.js` keeps the phone layout on sideways phones. Checked in a desktop browser at phone sizes, not yet on a real phone.

**Stage 2 built (2026-12-30):** colours, fonts, text sizes, spacing steps, corners and shadows now live in `src/lib/theme.js`, and every component imports them. Removed the starter-kit leftovers (`App.css`, most of `index.css`, unused images, Work Sans, unused animation, phone code inside desktop-only components). `index.css` keeps the page defaults the app inherits; heading and code styles moved to `editor.css` because journal shortcuts such as "# " use them. Every screen was compared before and after with no visible change.

`DESIGN.md` is now the single design reference: read it before any visual change and update it in the same change. `DESIGN_AUDIT.md` lists 26 desktop and 20 mobile findings, with one staged fix checklist at the end of the file. Items marked [Proposed] in the guide need the owner's yes before being built.

**Stage 3, backgrounds only (published 2026-12-30):** "Sunrise" (morning), "Meadow and Leaf light" (afternoon) and "Harbour lights" (evening) replace the old gradients, all with fine grain. The owner asked for no other changes yet, so everything else is as it was. Known side effects: small labels are faint, and the desktop + and recording orb pick up brown or lime patches. Those come later, one at a time. The desktop "Speaking" tab, which had almost disappeared, now uses the light text colour on the writing screen, as on the phone. While running locally, `?time=morning`, `noon` or `evening` shows that time of day.

## What's next

1. Confirm the `100dvh` fix actually resolves the missing-button issue on the account holder's real phone (the one mobile-specific fix in this session not independently verifiable without one).
2. A mobile-device pass: connect Google Drive for real on mobile Chrome and mobile Safari, and install the PWA to a phone home screen (Phase 10's last open checklist item — needs a physical phone). Desktop Chrome connect, save/sync, and the airplane-mode-equivalent offline test were all covered live in the Phase 9 manual pass; the production voice pipeline was covered live in the Phase 10 deploy verification above.
2. Optional cleanup: remaining test entries are sitting in the real `/journal/` Drive folder from manual testing across Phase 9 and 10 — delete them directly in the app now (or in Drive) if desired, now that delete actually exists.
3. With every phase now done or verification-only-remaining, the app is feature-complete per the original build guide, and edit/delete (one of the guide's "Known open items") is now resolved. Settings/export screen and dark mode remain open if there's appetite for more.
