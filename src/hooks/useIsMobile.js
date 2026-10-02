import { useSyncExternalStore } from 'react'

const QUERY = '(max-width: 640px)'

function subscribe(callback) {
  const mql = window.matchMedia(QUERY)
  mql.addEventListener('change', callback)
  return () => mql.removeEventListener('change', callback)
}

// True at phone widths (<= 640px). Most of the UI is styled inline, which
// can't hold media queries, so components branch on this instead.
export default function useIsMobile() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  )
}
