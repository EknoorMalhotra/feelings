# Feelings: design guide

The single reference for how Feelings looks and behaves. **Read this before any visual change; update it in the same change.** If the code and this guide disagree, either the code is a listed exception in [DESIGN_AUDIT.md](DESIGN_AUDIT.md) or one of the two is a bug.

- Written 2026-12-29 from audits of the desktop and mobile versions.
- Desktop design source: `../Feelings_4Sep_UI.html`. Mobile design source: `../Journaling app interface flow – Journal App — Mobile.html`. Where they conflict with this guide, this guide wins.
- **[Proposed]** marks a rule that is recommended but not yet agreed by the owner. Do not build these without a yes. Everything unmarked describes the existing design.

## 1. Character

Quiet, warm, personal. A paper journal lying in changing daylight.

1. **Light sets the mood.** The background follows the time of day. Nothing else competes with it.
2. **Two worlds.** Light text on the gradient; dark text on cream or paper. Never mix them.
3. **Colour means feeling.** Terracotta, amber and olive are reserved for moods. The one exception is terracotta for delete and errors.
4. **Few things, plenty of room.** One main action per screen.

## 2. Colour

Every value in this section and sections 3 and 4 lives in `src/lib/theme.js`. Import it from there; never type a colour, font, size, corner or shadow into a component. If a value is missing, add it to the file with a name and update this guide.

### Surfaces and text

| Name | Value | Use |
|---|---|---|
| Cream | `#FBF5EA` | Cards, modals, menus, pills, active tab, text on dark buttons |
| Paper | `#F7F1E4` + noise texture | Writing page only |
| Sand | `#F3E8D6` | Connect screen, browser theme colour |
| Slate | `#3B4651` | Button labels, active tab label, icons, primary button fill |
| Espresso | `#2C2620` | Titles and body on cream or paper, toast fill |
| Slate mid | `#5E6670` | Secondary text on cream (5.4:1). **[Proposed]** for desktop; mobile already uses it |
| Slate soft | `#6B7178` | Captions on cream (4.5:1). **[Proposed]** for desktop; mobile already uses it |
| Rust | `#B46A4F` | Spinner accent only |

Dark text never sits directly on the gradient. Espresso and slate belong on cream or paper.

### Moods

Values live in `src/lib/theme.js`; use them through `src/lib/moods.js`, which adds the names and icons.

| Mood | Value |
|---|---|
| Low | `#C77B6E` |
| Good | `#D9A02E` |
| Great | `#79934A` |

- Paint moods **solid** in dots, keys and faces. The one exception is the phone's calendar boxes, which are 65%.
- The legend and every view must show the identical value.
- A mood must never be identified by colour alone: pair it with a name, icon or accessible label.
- Mood dots on the gradient carry a cream ring (`0 0 0 1.5px rgba(251,245,234,0.9)`).
- **[Proposed]** Mood tiles on mobile carry that ring too. Solid colour alone isn't enough: in the morning, Good is amber on amber. Today then needs a different mark from its current white ring.

### Time-of-day backgrounds

Values live in `src/lib/theme.js` (`timeOfDay`); `src/lib/timeConfig.js` picks one by the hour.

| Time | Hours | Text colour | Look |
|---|---|---|---|
| Morning, "Sunrise" | before 12:00 | `#FBF1DD` | Orange-red, deep wine red top left, golden amber splash in the middle, peach glow bottom right |
| Afternoon, "Meadow and Leaf light" | 12:00–17:59 | `#FBEAE3` | Forest green, teal at the top, dappled light, lime glow bottom right |
| Evening, "Harbour lights" | 18:00 on | `#EAF1F4` | Deep blue, then aqua, fading to black at the bottom, soft blue-grey glow on the right |

The exact layers are in `theme.js`. Rules that keep them working:

- All three are dark with a soft glow and the same fine grain, tinted to match each background. The glow sits bottom right in the morning and afternoon, and on the right, a third of the way down, in the evening.
- Bright patches stay where there is least text. Pale text can't be read on peach, lime or a brighter yellow, so measure contrast before moving or brightening one.
- Afternoon and evening share some teal. Keep the evening blue at the top and black at the bottom, with no green.
- Judge any change with all three side by side. Too much brightness in one only shows next to the others.
- To see another time of day while running locally, add `?time=morning`, `noon` or `evening` to the address.

Text strengths on the gradient: full, muted and faint. Desktop uses `B3` / `80`, mobile the stronger `CC` / `99`. These stay as they are (owner's decision, 2026-12-31). Every home-screen change must be checked in **all three** times of day.

### Tints and lines

- On the gradient: the current `textColor` at low opacity. Empty day `0F`, day with entry `29`, selected day `3D`.
- On cream: slate at low opacity. Hairline 10%, control fill 6%, pressed fill 16%.
- Overlay behind modals: `rgba(59,70,81,0.45)`.

## 3. Type

| Font | Role | Never |
|---|---|---|
| Bodoni Moda | The app's voice: greeting, app name, card titles, empty state | Below 18px |
| Lora | The writer's title, recording timer | Interface labels |
| Courier Prime | The writer's body text | Anywhere else |
| Inter | All interface text | |

**[Proposed] desktop scale**, replacing the 19 or so sizes in use today:

| Size | Use |
|---|---|
| 11 | Overlines, dates, counts. Minimum size anywhere |
| 13 | Labels, buttons, list rows, entry titles in the calendar |
| 15 | Supporting copy, dialog text |
| 17 | Period label, quote, journal body (Courier) |
| 20 | Stat values, card titles |
| 26 | Timer, empty-state heading |
| 34 / 38 / 88 | App name / entry title / greeting |

Weights: 400 text, 500 quiet labels, 600 controls and stats, 700 entry title and today's date. Greeting 400, quote 300. **[Proposed]** all pill buttons use 600 (today some are 700).
Overlines are uppercase Inter 600 with 1.4px letter spacing.

## 4. Shape, space and depth

| Item | Value |
|---|---|
| Pills, tabs, search, toast | 999 |
| Circles (icon buttons, +, moods) | 50% |
| Modals | 26 |
| Floating cards | 18 **[Proposed]** for all: day card 18, search menu 16, empty state 22 today |
| Calendar day, month card | 14 |
| Small controls, menu rows | 10 **[Proposed]**: toolbar is 8 today |
| Writing page | 6, deliberately square like paper |

**[Proposed]** spacing steps: 4, 8, 12, 16, 24, 32, 48, 64. Calendar gaps stay at 9.
**[Proposed]** one page margin on Home: 24, shared by controls, cards, pill and +. Today it is 24, 40 and 56.

Shadows, three levels **[Proposed]** (nine are in use):

| Level | Value | Use |
|---|---|---|
| Low | `0 2px 10px rgba(59,70,81,0.08)` | Sync pill, empty state |
| Mid | `0 16px 40px rgba(59,70,81,0.22)` | Day card, search menu, toast, page |
| High | `0 30px 70px rgba(0,0,0,0.28)` | Modals |

## 5. Components

| Component | Rule |
|---|---|
| Pill button | Cream fill, slate label, 13px, padding 9×22 |
| Primary button | Slate fill, cream label. Used on cream surfaces only |
| Destructive button | Solid only inside the confirm dialog; cream with terracotta label elsewhere |
| Tabs | Translucent track, padding 4. Active is cream with a slate label. Inactive uses the text colour of the surface it sits on: light on gradient, slate on cream. On the cream speaking screen the active tab is slate with a cream label (mobile today; **[Proposed]** for desktop) |
| Round icon button | 1px ring, no fill |
| + button | 62px. Must be fully visible and never cover a calendar day. Desktop: current gradient with a cream ring. Mobile: solid cream with a slate +. **[Proposed]** the mobile style on both |
| Intro arrow | Desktop: plain arrow. Mobile: arrow in a 56px glass circle. Must match on both; **[Proposed]** the mobile style |
| Calendar day (desktop) | Tinted tile, date top left, mood dot top right, up to 3 titles, then "+N more" |
| Calendar day (mobile) | Tile filled with the mood colour at 65%, number in charcoal `#252A2D` |
| Day entries | Desktop: cream card that must not hide the day it describes. Mobile: sheet from the bottom, radius 24 at the top, up to 70% of the screen. **[Proposed]** both show the date and a close button |
| Entry title | **[Proposed]** wraps onto more lines, never cut off. Voice titles run to about 60 characters |
| Modal | Cream, radius 26, over the overlay. Closes with Esc and a click outside **[Proposed]** |
| Toast | Espresso pill, top centre, 2.6 seconds |
| Search | Cream pill with a 320px menu below |

**Mood dot size [Proposed]:** 12 everywhere, except 9 in the toast. Today: 9, 10, 11, 12 and 13.

## 6. States and motion

Every clickable element needs all of these:

| State | Rule |
|---|---|
| Hover | Arrows and +: lift 3px. Menu rows: slate 6% fill. Month cards: tint from 12% to 22%. Tiles and pills **[Proposed]**: one step stronger tint |
| Focus | **[Proposed]** 2px ring, cream on the gradient, slate on cream. Never `outline: none` without a replacement |
| Selected | **[Proposed]** visibly different from "has an entry" and from "today" |
| Disabled | 40% opacity and unclickable **[Proposed]** as one value: 25%, 35% and 40% exist |
| Loading | Slate ring with a rust arc, plus words |

Screens settle upward 14px (`fadeUp`): intro 0.6s, home 0.5s, entry 0.4s, cards 0.3s, modals 0.25s. State changes take 0.15–0.2s.
An element already placed with `transform` must not use `fadeUp`, which overwrites it. Overlays should fade, not move. **[Proposed]** Honour the system's reduced-motion setting.

## 7. Accessibility and words

- Aim for 4.5:1 on text, and 3:1 on large text (24px, or 19px bold), icons and mood marks.
- Icon-only buttons need an accessible label. Dialogs need a dialog role, and focus must stay inside.
- Click targets are at least 30px on desktop. **[Proposed]** at least 44px tall on mobile, counting invisible padding; tabs are 26px today.
- Sentence case and plain words. Use "…", not "...". Shortened text always ends in "…".
- Dates outside the current year show the full year, so a month range can't be read as days.

## 8. Desktop and mobile

Phone layout applies up to 640px wide, and to phones turned sideways (up to 1000px wide and 500px high). Sideways, the header scrolls with the calendar in a centred column up to 520px wide.

Never set a minimum screen height. When a window is too short, content scrolls and the + stays in place. Desktop calendar weeks are at least 72px high, so one title is always readable.

| Shared, always identical | Different on purpose |
|---|---|
| Colours, moods, backgrounds, fonts | Calendar day: titles on desktop, solid mood tile on mobile |
| Button, tab and + styles | Day entries: card on desktop, bottom sheet on mobile |
| Wording, labels, date formats | Search: always open on desktop, behind an icon on mobile |
| What the numbers count, including the length of the annual range | Annual columns: 6 on desktop, 3 on mobile |
| Focus, disabled, loading and error states | Text sizes and spacing, within the scale |

- Screens fit the **visible** height. Never force a minimum height that hides content; scroll instead.
- **[Proposed]** The annual view covers 12 months on both.
- Every button sets its font explicitly. Browsers otherwise fall back to Arial.

## 9. Decisions

**Agreed**
- 2026-12-29: mobile monthly tiles use the solid mood colours ("Option A"). Not built yet. It was only shown on the evening background; see finding M2 for the morning.
- 2026-12-30: morning is "Sunrise", an orange-red with a peach glow. Revised the same day, because it looked too bright next to the afternoon and evening: deeper top left, golden amber splash in the middle. Built.
- 2026-12-30: afternoon is "Meadow and Leaf light", teal and green with dappled light. Built.
- 2026-12-30: evening is "Harbour lights", blue to aqua to black with a blue-grey glow. It replaced "Northern lights" the same day. Built.
- 2026-12-30: only the backgrounds change for now. Text, annual view, + button and the rest follow later, one step at a time, each with the owner's yes.
- 2026-12-31: phone entry days stay muted: mood colour at 65% (was 50%), number in charcoal `#252A2D`. Solid, dot and cream boxes were rejected, which replaces the 2026-12-29 "Option A" choice. Built.
- 2026-12-31: moods keep their original colours everywhere. Blush `#FFB3B8` for Low and sage `#CFE8C0` for Great were tried and rejected, along with the other samples.
- 2026-12-31: the small see-through text on the calendar (day numbers, weekday names, stat headings, "No entry", "+2 more") stays as it is, though some of it is below 4.5:1. The owner finds it fine.
- 2026-12-30: the grain is used at all three times of day. Built.
- 2026-12-29: no near-black numbers on those tiles.

**Open**
- The desktop + and the recording orb repeat the screen background, whose patches are sized for a full screen. They fill something that small: the orb looks brown in the morning and lime in the afternoon, and the + is hard to see in the afternoon.
- Grain on the mood boxes: suggested no; the background's grain already shows through.
- A brighter green for the "Great" mood, which stands out least on the green afternoon. See findings 1 and M3 in the audit.
- Everything marked [Proposed] above.

## 10. Checklist for every visual change

1. Use a value from this guide. If none fits, change the guide first.
2. Check morning, afternoon and evening.
3. Check desktop at 1440×900 and 1280×600. Check mobile at 390×665 (a phone with browser bars showing), 320×568, and sideways at 844×340.
4. Check hover, keyboard focus, selected, disabled, empty and error.
5. If a shared element changes, change it on desktop and mobile together.
6. Update this guide, and mark any audit finding that is now fixed.
