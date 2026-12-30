import { useSyncExternalStore } from 'react'

// Phones held upright, plus phones turned sideways (short, and never wider
// than about 1000px, so tablets and normal laptop windows stay on desktop).
const SHORT = '(max-height: 500px)'
const MOBILE = `(max-width: 640px), (max-width: 1000px) and ${SHORT}`

function useMediaQuery(query) {
  return useSyncExternalStore(
    (callback) => {
      const mql = window.matchMedia(query)
      mql.addEventListener('change', callback)
      return () => mql.removeEventListener('change', callback)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

// True when the phone layout applies. Most of the UI is styled inline, which
// can't hold media queries, so components branch on this instead.
export default function useIsMobile() {
  return useMediaQuery(MOBILE)
}

// True when there's too little height for fixed headers and roomy spacing
// (a phone turned sideways).
export function useIsShort() {
  return useMediaQuery(SHORT)
}
