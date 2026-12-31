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
  tileNumber: '#252A2D', // day number on a mood tile (mobile)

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

// ------------------------------------------- Backgrounds by time of day

// Building blocks. Each returns one layer of a CSS background.
const glow = (size, at, c) => `radial-gradient(${size} at ${at}, ${c}, transparent 100%)`

const svgLayer = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`

// A soft, tilted patch of light. rx and ry are its radii in a 200-wide box.
const lightPatch = ({ hex, strength, tilt, rx, ry, position, size: box }) => {
  const stops = [[0, 1], [0.45, 0.72], [0.75, 0.25], [1, 0]]
    .map(([offset, fade]) => `<stop offset='${offset}' stop-color='${hex}' stop-opacity='${strength * fade}'/>`)
    .join('')
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><defs><radialGradient id='g'>${stops}</radialGradient></defs><ellipse cx='100' cy='100' rx='${rx}' ry='${ry}' transform='rotate(${tilt} 100 100)' fill='url(#g)'/></svg>`
  return `${svgLayer(svg)} ${position} / ${box} ${box} no-repeat`
}

// Fine film grain, repeated over the whole background. The tint is a dark
// shade of the background's own colour, as red, green, blue from 0 to 1.
const grain = (r, g, b) =>
  svgLayer(
    `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  0.9 0 0 0 -0.36'/></filter><rect width='220' height='220' filter='url(#n)'/></svg>`,
  )

const FOREST = 'linear-gradient(200deg, #1F4A38 0%, #1E4029 50%, #1A3420 100%)'

// Text and background for each time of day. lib/timeConfig.js picks one.
// Layers run top to bottom. Bright patches sit where there is least text, so
// check contrast before moving or brightening one.
export const timeOfDay = {
  // "Sunrise"
  morning: {
    textColor: '#FBF1DD',
    background: [
      grain(0.25, 0.03, 0),
      glow('42% 24%', '100% 104%', 'rgba(252,200,120,0.95)'),
      glow('72% 42%', '94% 102%', 'rgba(245,108,12,0.5)'),
      lightPatch({ hex: '#9E5E02', strength: 0.84, tilt: -20, rx: 62, ry: 98, position: '56% 56%', size: '92vmin' }),
      lightPatch({ hex: '#A8620A', strength: 0.45, tilt: 25, rx: 55, ry: 98, position: '80% -30vmin', size: '80vmin' }),
      glow('62% 58%', '0% 0%', 'rgba(70,8,22,0.95)'),
      'linear-gradient(200deg, #9A1405 0%, #A42608 50%, #A02C08 100%)',
    ].join(', '),
  },
  // "Meadow and Leaf light"
  noon: {
    textColor: '#FBEAE3',
    background: [
      grain(0.02, 0.1, 0.05),
      lightPatch({ hex: '#C3CF55', strength: 0.95, tilt: 35, rx: 98, ry: 60, position: 'right -30vmin bottom -44vmin', size: '95vmin' }),
      lightPatch({ hex: '#9DAF3E', strength: 0.5, tilt: 20, rx: 98, ry: 55, position: 'right 18vmin bottom -58vmin', size: '95vmin' }),
      lightPatch({ hex: '#7FA84A', strength: 0.42, tilt: 32, rx: 60, ry: 98, position: 'left -38vmin top 22%', size: '90vmin' }),
      lightPatch({ hex: '#8C9A34', strength: 0.4, tilt: -20, rx: 60, ry: 95, position: '58% 62%', size: '80vmin' }),
      glow('70% 50%', '82% 0%', 'rgba(14,92,110,0.95)'),
      glow('45% 45%', '0% 100%', 'rgba(16,88,78,0.7)'),
      FOREST,
    ].join(', '),
  },
  // "Harbour lights"
  evening: {
    textColor: '#EAF1F4',
    background: [
      grain(0.01, 0.04, 0.08),
      glow('58% 34%', '96% 34%', 'rgba(142,184,200,0.62)'),
      glow('80% 34%', '62% 54%', 'rgba(36,126,136,0.7)'),
      glow('60% 40%', '12% 34%', 'rgba(28,84,138,0.75)'),
      glow('46% 26%', '0% 0%', 'rgba(8,26,40,0.95)'),
      'linear-gradient(180deg, #0C2436 0%, #123A5C 24%, #155062 52%, #0D3438 72%, #041414 88%, #010505 100%)',
    ].join(', '),
  },
}

// Strengths of the time-of-day text colour. Two-digit hex opacity, added to
// the end of textColor: textColor + onGradient.desktop.muted.
export const onGradient = {
  desktop: { strong: 'D1', dayNumber: 'BF', muted: 'B3', faint: '80' },
  mobile: { muted: 'CC', faint: '99' },
  day: { empty: '0F', entry: '29', selected: '3D', emptyLine: '24', entryLine: '47' },
  moodTile: 'A6', // added to the mood colour (mobile)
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
