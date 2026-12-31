# Design audit: 2026-12-29

A snapshot of where the app departs from its design or contradicts itself. The rules live in [DESIGN.md](DESIGN.md). The fix checklist at the end shows what is done. Desktop findings are 1–26; mobile findings are M1–M20.

# Part 1: Desktop

**How it was done:** read all desktop styling code; compared it with `Feelings_4Sep_UI.html`; ran the app locally with sample entries and a simulated sign-in, mainly at 1440×900 and also at 1280×600 and 800×760; measured contrast against the real gradients at 1440×900.
**Not covered:** recording and transcription in progress, error messages on screen, the empty state on screen, Safari and Firefox, and real screen-reader use. The first three were reviewed in code only.

**Source:** *Design* = already in the original design. *Build* = introduced or lost while building.

## High: affects reading or use

| # | Finding | Evidence | Source | Suggested fix |
|---|---|---|---|---|
| 1 | Text is too faint on the gradient, worst in the morning | Target 4.5:1. Morning: stat labels 1.4, stat values 1.9–2.1, entry titles 1.6–3.2. Afternoon titles 2.4–5.4; evening 2.9–6.1 | Design | Darken Home's background with a tinted layer. Full-strength text passes nearly everywhere at about 50% morning, 30% afternoon, 20% evening. Faint text must also get stronger |
| 2 | Mood dots blend into the background | Below 1.5:1 over most of the morning screen for all three moods. In the afternoon, Low looks like an empty ring, much like "No entry" | Design | Finding 1 helps; also use larger dots |
| 3 | The mood picker never names the moods | Three unlabelled faces; no text and no accessible label. "Low / Good / Great" appear only in the calendar legend | Design | Show the name under each face and add labels |
| 4 | The screen is cut off in short windows | `JournalApp.jsx` forces a 700px minimum height and hides the overflow. At 1280×600 the last week, the legend and part of the + are unreachable | Build | Remove the minimum, or let Home scroll |
| 5 | The unselected tab on the entry screen is hard to read | "Speaking" is dark grey on the gradient: 2.0 morning, 1.7 afternoon, 1.5 evening. Mobile already uses light text | Design | Use the light text colour, as mobile does |
| 6 | Dialogs ignore the keyboard | Esc does nothing, and Tab reaches the page behind the check-in dialog. No dialog role | Build | Shared modal with Esc, click outside and focus handling |

## Medium: visible inconsistency

| # | Finding | Evidence | Source | Suggested fix |
|---|---|---|---|---|
| 7 | Hover effects from the design are missing | Lift on the intro arrow, check-in arrow and +, and the highlight on search rows. The transitions were kept, but nothing triggers them | Build | Restore all four |
| 8 | The app icon belongs to another brand | A purple lightning bolt, the starter-kit logo, in the browser tab and installed icons | Build | Design an icon from the app's own palette |
| 9 | The year range reads like dates | "Dec 25 – Dec 26" means Dec 2025 to Dec 2026. The design showed full years | Build | "Dec 2025 – Dec 2026" |
| 10 | Floating items cover the calendar | The day card hides up to several days on the left. The sync pill covers the last Sunday. The + covers Saturday 31 October 2026 | Both | Reserve space, or place the card beside the chosen day |
| 11 | The selected day is barely marked | Tint goes from 16% to 24%, with no ring. The day card also has no date and no close button | Both | Clear ring, a date heading, and a close button |
| 12 | Secondary text on cream is faint | Desktop uses see-through slate: 2.0–3.5:1. Mobile often uses solid greys at 4.5–5.4 | Design | Adopt the mobile greys |
| 13 | Delete and error text is faint | Terracotta on cream, and cream on terracotta: 3.0:1 | Both | A deeper terracotta for text and the delete button; `#A85547` measures 4.8 |
| 14 | Annual view text is tiny | Month names 7–9.5px, counts 6.5–8.5px. The design had 10.5 and 9.5 | Build | Minimum 11 |
| 15 | Titles get sliced in short tiles | With three or more entries in a day, title lines are cut through at 800×760 and vanish at 1280×600 | Build | Show only as many lines as fit |
| 16 | The toast slides in off-centre | `fadeUp` overwrites its centring for 0.3s, then it jumps left | Design | Centre it without `transform` |
| 17 | Overlays leave a strip uncovered as they open | They start 14px down, so the page shows at the top for 0.25s | Design | Fade the overlay and move only the card |

## Low: tidiness

| # | Finding | Evidence | Source |
|---|---|---|---|
| 18 | No shared values | Colours are typed by hand throughout. Cream alone appears 26 times in the desktop files | Build |
| 19 | Too many near-identical sizes | About 19 font sizes, five mood-dot sizes, five radii between 14 and 26, nine shadows, three page margins on Home | Both |
| 20 | Similar buttons differ | Pill labels are 600 in tabs and 700 on Save, Edit and Delete. Disabled is 35% in one place, 40% in another | Both |
| 21 | Snippets stop mid-sentence with no "…" | `entrySnippet` cuts at 90 characters | Design |
| 22 | The background blur behind check-in is missing on desktop | It is in the design, and mobile has it | Build |
| 23 | Speaking mode doesn't explain itself on desktop | A play symbol starts recording, with no hint. Mobile says "Tap the orb and start talking" | Design |
| 24 | Icons are typed characters | ← → ✕ ▶ ❚❚ + depend on the computer's fonts; the search icon is hand-built | Design |
| 25 | Text fields show no focus | Search, title and body remove the outline with no replacement | Design |
| 26 | Leftover starter-kit code | Most of `index.css`, an unused `App.css`, three unused images, Work Sans, the unused `orbListening` animation, and mobile code inside desktop-only components | Build |

## What already works

- The time-of-day backgrounds and mood colours each live in one file and match the design.
- Four fonts with clear jobs, and the paper page is distinctive.
- The cream, slate and espresso family is used consistently.
- The day grid, tabs and modals keep a consistent shape language.
- Desktop legend and calendar colours match exactly.

# Part 2: Mobile

**How it was done:** compared the code with the original mobile design file; ran the app locally with sample entries and a simulated sign-in at 390×665 (a phone with browser bars showing), 390×760, 320×568 and sideways at 844×340; measured contrast at 390×700.
**Not covered:** a real phone, Safari, the on-screen keyboard, the installed app, live recording, and the empty and error screens (code only).

## High

| # | Finding | Evidence | Source | Suggested fix |
|---|---|---|---|---|
| M1 | The bottom of the screen is cut off | Same 700px minimum as finding 4. With 665px visible, the + loses 11px, the intro arrow is clipped, and the last lines of a long day sheet can't be reached. Below about 614px the + disappears, so no entry can be added; confirmed at 320×568 | Build | Remove the minimum height |
| M2 | Mood tiles hardly differ from empty days | At 50% strength they measure 1.0–1.3:1 against empty tiles in the morning and 1.0–1.7 in the afternoon. **Solid colour alone doesn't fix the morning:** solid tiles measure 1.0–2.2 against the background | Design | Solid colour, plus a cream ring, plus the darker background from finding 1 |
| M3 | Text is faint on the gradient | Morning: stat values 2.0–2.2, month name 1.8–2.1. Afternoon: 3.1–3.9 and 3.2–4.1. Evening is mostly fine | Design | Same darkening as finding 1 |
| M4 | Long titles are cut off when reading or editing | The title is one line. A 60-character voice title needs about 760px and has 318. Desktop is affected too: about 1,030 needed, 772 available | Design | Let the title wrap, on both |
| M5 | A phone turned sideways gets the desktop layout | At 844×340 only two weeks show, with no + and no scrolling | Build | Keep the phone layout, and let it scroll |

## Medium

| # | Finding | Evidence | Source | Suggested fix |
|---|---|---|---|---|
| M6 | Some tap targets are small | Monthly/Annual tabs 26px tall, Writing/Speaking 31, Save and Delete 34. The usual aim is 44 | Design | Larger tap area, same look |
| M7 | Accessibility labels in the design were dropped | Mood faces, the check-in close button, and Bold / Italic / Underline | Build | Restore, on both |
| M8 | The design's focus ring was dropped | A 2px cream outline on buttons and fields | Build | Restore; also resolves finding 25 |
| M9 | The day sheet doesn't say which day it is | No date. The handle looks draggable but does nothing | Both | Add a date and close button; make the handle work or remove it |
| M10 | Annual totals differ between devices | Mobile counts 12 months and desktop 13, so entries, streak and most-felt can disagree | Build | 12 on both |
| M11 | The toast covers the Monthly/Annual tabs | It sits over them for 2.6 seconds | Design | Place it lower |
| M12 | Speaking mode shows a Save button that never works | Voice entries save themselves. Desktop has the same button | Build | Hide it, on both |

## Low

| # | Finding | Source |
|---|---|---|
| M13 | The + and the active speaking tab look different from desktop | Both |
| M14 | The connect screen, sync pill and empty state still use see-through grey, not the solid greys used elsewhere on mobile | Build |
| M15 | "Connect Google Drive" and the arrow buttons fall back to Arial. Desktop too | Build |
| M16 | The title hint is darker than designed, so it looks like real text | Build |
| M17 | Stat labels are 9px, and "Most felt" is cut off at 320 wide | Design |
| M18 | The legend shows squares, but the annual view uses circles | Design |
| M19 | Stat values are regular weight on mobile and semi-bold on desktop | Both |
| M20 | The intro arrow is a plain arrow on desktop and sits in a 56px glass circle on mobile (raised by the owner, 2026-12-30) | Both |

## Desktop findings that also apply here

1 and 2 (contrast), 3 (unnamed moods), 4 (minimum height), 6 (dialogs), 8 (app icon), 13 (delete and error colour), 16 and 17 (toast and overlay movement), 18 and 19 (no shared values), 21 (snippets), 24 (typed icons), 25 (focus), 26 (leftover code).

## Where mobile is already better

Desktop should adopt: the readable "Speaking" tab, solid greys on cream, the recording hint, full years in the annual range and search results, the blur behind check-in, real search icons, and larger annual text.

# Fix checklist

Proposed order, covering every finding once. Numbers in brackets are findings above. Tick an item only once it is built and checked. **Each stage ends with:** the checks in DESIGN.md section 10, the owner's look, then deploy.

## Stage 1: Nothing cut off

- [x] Both: remove the 700px minimum height, so the + and last week are always reachable (4, M1)
- [x] Mobile: keep the phone layout when turned sideways, and let it scroll (M5)

Built 2026-12-30 and checked locally at every size in DESIGN.md section 10. Published 2026-12-30. Still to do: the owner's check on a real phone.

Left for finding 15 (stage 5): in short desktop windows a day with several entries shows only its first title, without the "+N more" line.

## Stage 2: One shared source (no visible change)

- [x] Both: move colours, text sizes, spacing, corners and shadows into one file (18)
- [x] Both: remove leftover starter-kit code (26)

Built 2026-12-30. The file is `src/lib/theme.js`. Checked by capturing every screen before and after (472 pictures: six window sizes, three times of day, some in dark mode). No pixel changed. Published 2026-12-30.

Found on the way, left as they were because fixing them is a visible change:
- Stage 3: headings and `code` typed in a journal entry follow the device's dark mode, so they turn near-white on the cream page. They also use a system font, not the journal's.
- Stage 4: spacing that falls between the shared steps, and the annual view's tiny text sizes, are still written in the components.
- Stage 4: on a sideways phone the journal text is 17px but its "Start writing..." hint is 16px.

## Stage 3: Readability

- [ ] Both: mockup of morning, afternoon and evening on desktop and mobile. **Owner approves before anything below is built**
  - [x] Morning colour: "Sunrise" with a deeper top left and amber splash, agreed 2026-12-30 (recipe in `DESIGN.md`)
  - [x] Afternoon colour: "Meadow and Leaf light", agreed 2026-12-30 (recipe in `DESIGN.md`)
  - [x] Evening colour: "Harbour lights", agreed 2026-12-30
  - [ ] "Great" green: brighter, so it stands out on the green afternoon
  - [ ] Mood days and number colour on the mobile calendar
- [x] Both: put Sunrise in the app as the morning background
- [x] Both: put Meadow and Leaf light in the app as the afternoon background
- [x] Both: put Harbour lights in the app as the evening background
- [ ] Desktop: keep the + readable on the afternoon's lime
- [x] Both: add the same grain to afternoon and evening
- [ ] Both: on Sunrise, make the pink "Low" mark stand out more
- [x] Both: darker backgrounds (1, M3)
- ~~Both: stronger text on them, and darker tints behind tabs, stats and annual cards (1, M3)~~ Not doing: the owner is happy with it as it is (2026-12-31)
- [ ] Both: clearer mood marks: desktop dots, and solid outlined tiles with the chosen number colour on mobile (2, M2)
- [ ] Both: solid greys for secondary text on cream (12, M14)
- [ ] Both: deeper terracotta for delete and errors (13)
- [ ] Both: mood names in the picker, plus the missing accessibility labels (3, M7)
- [x] Desktop: readable "Speaking" tab (5)
- [ ] Desktop: larger annual-view text (14)
- [ ] Mobile: lighter title hint, and larger stat labels that fit (M16, M17)

## Stage 4: Shared parts that behave the same

- [ ] Both: the + and the intro arrow look the same on desktop and mobile. **Owner picks the look from a mockup first** (M13, M20)
- [ ] Both: one style each for buttons, tabs and stats, on the agreed size scale (19, 20, M13, M15, M19)
- [ ] Both: pop-ups that close with Esc and keep keyboard focus inside (6)
- [ ] Both: toast and overlays open without jumping or gaps (16, 17)
- [ ] Both: visible keyboard focus (25, M8)
- [ ] Both: long titles wrap (M4)
- [ ] Both: the day's entries show a date and close button; desktop also marks the selected day (11, M9)
- [ ] Both: annual view covers 12 months (M10)
- [ ] Both: hide the unusable Save button in speaking mode (M12)
- [ ] Both: shortened previews end in "…" (21)

## Stage 5: Desktop only

- [ ] Restore the lost hover effects (7)
- [ ] Full years in the annual range (9)
- [ ] Stop the day card, sync pill and + covering the calendar (10)
- [ ] Titles never sliced in short tiles (15)
- [ ] Blur behind check-in, and a recording hint (22, 23)

## Stage 6: Mobile only

- [ ] Larger tap areas (M6)
- [ ] Move the toast off the tabs (M11)
- [ ] Legend shape matches the annual view (M18)
- [ ] Owner checks on a real phone: Safari, on-screen keyboard, installed app

## Stage 7: Identity

- [ ] New app icon. **Owner picks from options** (8)
- [ ] Drawn icons in place of typed symbols (24)
