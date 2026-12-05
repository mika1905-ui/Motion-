import { MotionConfig } from 'framer-motion'
import { Hero, Nav } from './sections/Top'
import { Booking } from './sections/Booking'
import { Academy, Courts, Shop } from './sections/Content'
import { Club, ConceptPill, Faq, Footer, Pricing } from './sections/More'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <a href="#buchen" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-full focus:bg-lime-400 focus:px-4 focus:py-2 focus:font-bold focus:text-navy-900">Direkt zur Buchung</a>
      <Nav />
      <main>
        <Hero />
        <Booking />
        <Courts />
        <Academy />
        <Shop />
        <Club />
        <Pricing />
        <Faq />
      </main>
      <Footer />
      <ConceptPill />
    </MotionConfig>
  )
}
