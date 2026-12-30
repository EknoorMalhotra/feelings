// The single source for colours, type, spacing, corners and shadows.
// DESIGN.md explains when to use each one. Components import from here and
// never retype a value. (index.html's theme-color can't import this file, so
// keep it in step with color.sand.)

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',')
const tint = (hex) => (opacity) => `rgba(${rgb(hex)},${opacity})`

// ---------------------------------------------------------------- Colour

export const color = {
  // Surfaces
  cream: '#FBF5EA', // cards, modals, pills, active tab, text on dark buttons
  paper: '#F7F1E4', // the writing page only
  sand: '#F3E8D6', // connect screen, browser theme colour

  // Text and controls on cream or paper
  slate: '#3B4651', // labels, icons, primary button
  espresso: '#2C2620', // titles and body, toast fill
  slateMid: '#5E6670', // secondary text
  slateSoft: '#6B7178', // captions
  tileNumber: '#1F1A15', // day number on a mood tile (mobile)

  // Accents
  rust: '#B46A4F', // spinner arc only
  danger: '#C77B6E', // delete buttons and error text

  // Moods: always read these through lib/moods.js
  terracotta: '#C77B6E',
  amber: '#D9A02E',
  olive: '#79934A',
}

// Translucent versions, e.g. slateAt(0.1) for a hairline on cream.
export const slateAt = tint(color.slate)
export const creamAt = tint(color.cream)
export const espressoAt = tint(color.espresso)
export const dangerAt = tint(color.danger)
export const whiteAt = tint('#FFFFFF')
const blackAt = tint('#000000')

export const overlay = {
  modal: slateAt(0.45),
  sheet: 'rgba(20,16,12,0.45)',
}

// Text and background for each time of day. lib/timeConfig.js picks one.
export const timeOfDay = {
  morning: {
    textColor: '#FBF1DD',
    background:
      'radial-gradient(48% 40% at 78% 10%, rgba(255,227,170,0.55), transparent 60%), radial-gradient(40% 34% at 30% 42%, rgba(224,140,150,0.3), transparent 62%), radial-gradient(52% 45% at 12% 68%, rgba(214,90,55,0.32), transparent 60%), radial-gradient(45% 40% at 58% 96%, rgba(110,55,18,0.45), transparent 55%), linear-gradient(160deg, #E8B24A 0%, #C9861F 45%, #7A4212 100%)',
  },
  noon: {
    textColor: '#FBEAE3',
    background:
      'radial-gradient(48% 40% at 76% 8%, rgba(255,200,158,0.5), transparent 60%), radial-gradient(40% 34% at 34% 38%, rgba(255,206,90,0.32), transparent 60%), radial-gradient(52% 45% at 10% 62%, rgba(230,140,70,0.35), transparent 60%), radial-gradient(45% 40% at 60% 96%, rgba(58,14,14,0.5), transparent 55%), linear-gradient(160deg, #D9603D 0%, #A8342A 45%, #4A1210 100%)',
  },
  evening: {
    textColor: '#EAF1F4',
    background:
      'radial-gradient(48% 38% at 76% 8%, rgba(206,236,230,0.4), transparent 60%), radial-gradient(40% 34% at 32% 40%, rgba(60,190,170,0.32), transparent 60%), radial-gradient(52% 45% at 12% 62%, rgba(70,130,140,0.38), transparent 60%), radial-gradient(45% 40% at 58% 96%, rgba(10,20,28,0.55), transparent 55%), linear-gradient(160deg, #3E7A82 0%, #2B4A5E 45%, #10202B 100%)',
  },
}

// Strengths of the time-of-day text colour. Two-digit hex opacity, added to
// the end of textColor: textColor + onGradient.desktop.muted.
export const onGradient = {
  desktop: { strong: 'D1', dayNumber: 'BF', muted: 'B3', faint: '80' },
  mobile: { muted: 'CC', faint: '99' },
  day: { empty: '0F', entry: '29', selected: '3D', emptyLine: '24', entryLine: '47' },
  moodTile: '80', // added to the mood colour (mobile)
}

// ------------------------------------------------------------------ Type

export const font = {
  ui: "'Inter', sans-serif", // all interface text
  display: "'Bodoni Moda', serif", // greeting, app name, card titles
  title: "'Lora', serif", // the writer's title, recording timer
  journal: "'Courier Prime', monospace", // the writer's body text
}

export const size = {
  micro: 9,
  overline: 10,
  caption: 11,
  legend: 11.5,
  small: 12,
  tab: 12.5,
  label: 13,
  body: 14,
  lead: 15,
  input: 16, // smallest size iPhones don't zoom into when tapped
  journal: 17,
  cardTitle: 18,
  stat: 20,
  icon: 22,
  heading: 24,
  large: 26,
  title: 28,
  plus: 30,
  appName: 34,
  greetingShort: 44,
  greetingMobile: 'clamp(44px, 13vw, 60px)',
  greetingDesktop: 'clamp(40px, 11vw, 88px)',
  entryTitleDesktop: 'clamp(26px, 7vw, 38px)',
}

// --------------------------------------------------------- Shape and space

export const radius = {
  pill: 999,
  circle: '50%',
  modal: 26,
  sheet: '24px 24px 0 0',
  emptyState: 22,
  card: 18,
  panel: 16,
  tile: 14,
  control: 10,
  toolbar: 8,
  page: 6,
  swatch: 3,
  grip: 2,
}

// Steps for gaps, margins and padding. In-between values are still written in
// the components; Stage 4 of DESIGN_AUDIT.md brings them onto these steps.
export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 64,
}

export const calendarGap = {
  desktop: 9,
  mobile: 7,
}

// ---------------------------------------------------------------- Shadows

export const shadow = {
  // Raised surfaces
  pill: `0 2px 10px ${slateAt(0.08)}`,
  emptyState: `0 2px 20px ${slateAt(0.06)}`,
  menuDesktop: `0 16px 40px ${slateAt(0.22)}`,
  menuMobile: `0 16px 40px ${blackAt(0.28)}`,
  dayCard: `0 18px 44px ${blackAt(0.24)}`,
  sheet: `0 -18px 44px ${blackAt(0.24)}`,
  toast: `0 14px 32px ${blackAt(0.28)}`,
  plus: `0 12px 30px ${blackAt(0.3)}`,
  page: `0 10px 40px ${slateAt(0.14)}, inset 0 0 0 1px ${slateAt(0.04)}`,
  orb: `0 20px 60px ${slateAt(0.18)}, inset 0 0 44px ${whiteAt(0.25)}`,
  connect: `0 30px 70px ${slateAt(0.14)}`,
  modal: `0 30px 70px ${blackAt(0.28)}`,

  // Rings drawn around marks and tiles
  moodRing: `0 0 0 1.5px ${creamAt(0.9)}`,
  moodRingFaint: `0 0 0 1.5px ${creamAt(0.55)}`,
  moodRingHair: `0 0 0 0.5px ${creamAt(0.9)}`,
  todayTile: `0 0 0 2px ${whiteAt(0.95)}`,
  todayDot: '0 0 0 clamp(1.5px, 0.15vw, 2.5px) rgba(169,80,58,0.4)',
  emptyTile: `inset 0 0 0 1px ${creamAt(0.14)}`,
  emptySwatch: `inset 0 0 0 1px ${creamAt(0.3)}`,
}
