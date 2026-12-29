import useIsMobile from '../hooks/useIsMobile'
import DesktopHome from './DesktopHome'
import MobileHome from './MobileHome'

// Phone widths get the dedicated mobile layout (from the "Journal App —
// Mobile" design); everything wider keeps the full-bleed desktop calendar.
export default function Home(props) {
  const isMobile = useIsMobile()
  return isMobile ? <MobileHome {...props} /> : <DesktopHome {...props} />
}
