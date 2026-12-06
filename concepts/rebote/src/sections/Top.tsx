import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type Transition } from 'framer-motion'
import { CalendarDays, Menu, X } from 'lucide-react'
import { BallSvg, Img, Logo, canWebGL } from '../ui'
import { COURTS, SLOTS, isTaken } from '../data'

const LINKS = [
  ['Courts', '#courts'],
  ['Buchung', '#buchen'],
  ['Kurse & Events', '#academy'],
  ['Pro-Shop', '#shop'],
  ['Club & Gastro', '#club'],
  ['Kontakt', '#kontakt'],
]

export function Nav() {
  const [open, setOpen] = useState(false)
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 ${solid || open ? 'border-b border-white/10 bg-navy-900/70 backdrop-blur-xl' : 'border-b border-transparent'}`}>
      <nav className="wrap flex h-[72px] items-center justify-between gap-6" aria-label="Hauptnavigation">
        <a href="#top" aria-label="REBOTE Padel Club, zum Seitenanfang"><Logo /></a>
        <ul className="hidden items-center gap-7 text-[15px] font-semibold text-white/75 lg:flex">
          {LINKS.map(([l, h]) => (
            <li key={h}><a className="transition-colors hover:text-white" href={h}>{l}</a></li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <a href="#buchen" className="btn-lime hidden py-2.5 sm:inline-flex"><CalendarDays size={17} />Court buchen</a>
          <button className="grid h-11 w-11 place-items-center rounded-full border border-white/15 lg:hidden" aria-label={open ? 'Menü schließen' : 'Menü öffnen'} aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="wrap overflow-hidden lg:hidden">
            {LINKS.map(([l, h]) => (
              <li key={h}><a onClick={() => setOpen(false)} className="display block border-t border-white/10 py-4 text-2xl" href={h}>{l}</a></li>
            ))}
            <li className="py-5"><a onClick={() => setOpen(false)} href="#buchen" className="btn-lime w-full"><CalendarDays size={17} />Court buchen</a></li>
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  )
}

function useFreeSlot() {
  return useMemo(() => {
    const now = new Date()
    const mins = (s: string) => parseInt(s, 10) * 60 + parseInt(s.slice(3), 10)
    const count = (d: Date, s: string) => COURTS.filter((c) => !isTaken(d, s, c.id, 90)).length
    for (const s of SLOTS) {
      if (mins(s) <= now.getHours() * 60 + now.getMinutes()) continue
      const n = count(now, s)
      if (n > 0) return { day: 'Heute', slot: s, n }
    }
    const tomorrow = new Date(now)
    tomorrow.setDate(now.getDate() + 1)
    for (const s of SLOTS) {
      const n = count(tomorrow, s)
      if (n > 0) return { day: 'Morgen', slot: s, n }
    }
    return null
  }, [])
}

/** Der Ball fliegt ein, springt auf, prallt von der Glaswand ab: das, was Padel ausmacht. */
function ReboundBall() {
  const reduce = useReducedMotion()
  if (reduce) {
    return <BallSvg className="absolute bottom-[14%] right-[22%] h-12 w-12" />
  }
  const times = [0, 0.34, 0.56, 0.74, 1]
  const t: Transition = { duration: 3.4, times, repeat: Infinity, repeatDelay: 0.6, ease: ['easeIn', 'easeOut', 'easeIn', 'easeOut'] }
  const xs = ['-8%', '40%', '71%', '52%', '20%']
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {/* Bezugsrahmen ist um die Ballgröße kleiner: 100 % = Boden bzw. rechter Rand */}
      <motion.div className="absolute bottom-0 left-0 right-12 h-3" animate={{ x: xs, opacity: [0, 0.7, 0.25, 0.7, 0], scaleX: [0.4, 1, 0.5, 1, 0.4] }} transition={t}>
        <span className="block h-2 w-12 rounded-full bg-black/60 blur-[3px]" />
      </motion.div>
      <motion.div className="absolute bottom-12 left-0 right-12 top-0" animate={{ x: xs, y: ['5%', '100%', '45%', '100%', '30%'], opacity: [0, 1, 1, 1, 0] }} transition={t}>
        <motion.span className="block h-12 w-12" animate={{ rotate: [0, 260, 420, 600, 760] }} transition={t}>
          <BallSvg className="h-12 w-12 drop-shadow-[0_10px_24px_rgba(163,230,53,.45)]" />
        </motion.span>
      </motion.div>
    </div>
  )
}

function HeroPhoto() {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '18%'])
  const scale = useTransform(scrollYProgress, [0, 1], [1.06, reduce ? 1.06 : 1.16])

  const free = useFreeSlot()

  const item = {
    hidden: { opacity: 0, y: 26 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.2, 0.7, 0.2, 1] as const } },
  }

  return (
    <section ref={ref} id="top" className="relative flex min-h-[100svh] items-end overflow-hidden pb-20 pt-28 md:items-center md:pb-0">
      <motion.div className="absolute inset-0" style={{ y, scale }}>
        <Img name="hero" eager className="h-full w-full" />
      </motion.div>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(15,23,42,.94)_0%,rgba(15,23,42,.7)_45%,rgba(15,23,42,.25)_100%),linear-gradient(0deg,#0F172A_0%,rgba(15,23,42,0)_40%)]" />

      {/* Ball, der im Foto von der Glaswand abprallt */}
      <div className="absolute bottom-[10%] right-[4%] hidden h-[58%] w-[40%] lg:block">
        <ReboundBall />
      </div>

      <motion.div className="wrap relative" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: reduce ? 0 : 0.12, delayChildren: 0.15 } } }}>
        {free && (
          <motion.p variants={item} className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-navy-900/50 px-3.5 py-1.5 text-sm font-semibold text-white/85 backdrop-blur">
            <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-400 opacity-60 motion-reduce:hidden" /><span className="relative h-2.5 w-2.5 rounded-full bg-lime-400" /></span>
            {free.day} ab {free.slot} Uhr {free.n === 1 ? 'noch 1 Court' : `noch ${free.n} von 6 Courts`} frei
          </motion.p>
        )}
        <motion.h1 variants={item} className="display max-w-[11ch] text-[clamp(56px,8.6vw,128px)] leading-[0.86]">
          Spiel über <span className="text-lime-400">Bande.</span>
        </motion.h1>
        <motion.p variants={item} className="mt-7 max-w-[46ch] text-[18px] leading-relaxed text-white/80">
          Vier Panorama-Courts in der Halle, zwei unter freiem Himmel und eine Bar mit Blick aufs Glas. REBOTE ist der Padel Club in Bielefeld, für die erste Stunde genauso wie fürs Turnier.
        </motion.p>
        <motion.div variants={item} className="mt-9 flex flex-wrap gap-3">
          <a href="#buchen" className="btn-lime px-6 py-3.5 text-base"><CalendarDays size={18} />Jetzt Platz reservieren</a>
          <a href="#academy" className="btn-ghost px-6 py-3.5 text-base">Probetraining</a>
        </motion.div>
      </motion.div>

      <a href="#buchen" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs font-semibold text-white/60 md:flex" aria-label="Weiter zur Buchung">
        <span className="relative h-10 w-[22px] rounded-full border-2 border-white/40">
          <motion.span className="absolute left-1/2 top-1.5 h-2 w-2 -translate-x-1/2 rounded-full bg-lime-400" animate={reduce ? undefined : { y: [0, 14, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }} />
        </span>
      </a>
    </section>
  )
}

const Court3D = lazy(() => import('../three/Court3D'))

function FreePill({ free }: { free: ReturnType<typeof useFreeSlot> }) {
  if (!free) return null
  return (
    <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-navy-900/50 px-3.5 py-1.5 text-sm font-semibold text-white/85 backdrop-blur">
      <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-400 opacity-60" /><span className="relative h-2.5 w-2.5 rounded-full bg-lime-400" /></span>
      {free.day} ab {free.slot} Uhr {free.n === 1 ? 'noch 1 Court' : `noch ${free.n} von 6 Courts`} frei
    </p>
  )
}

const FACTS = [
  ['20 × 10 m', 'Spielfeld, rundum geschlossen'],
  ['6,95 m', 'vom Netz bis zur Aufschlaglinie'],
  ['88 cm', 'Netzhöhe in der Mitte'],
  ['3 + 1 m', 'Glas, darüber Gitter'],
]

/** Startbereich in 3D: Die Kamera fliegt beim Scrollen über den Court bis hinter die Glaswand. */
function Hero3D() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const visible = useInView(ref, { margin: '100px 0px' })
  const free = useFreeSlot()
  const [phase, setPhase] = useState(0)
  useMotionValueEvent(p, 'change', (v) => setPhase(v < 0.3 ? 0 : v < 0.68 ? 1 : 2))

  const o1 = useTransform(p, [0, 0.2, 0.3], [1, 1, 0])
  const y1 = useTransform(p, [0, 0.3], [0, -60])
  const o2 = useTransform(p, [0.3, 0.38, 0.6, 0.68], [0, 1, 1, 0])
  const y2 = useTransform(p, [0.3, 0.38, 0.6, 0.68], [40, 0, 0, -40])
  const o3 = useTransform(p, [0.7, 0.8, 1], [0, 1, 1])
  const y3 = useTransform(p, [0.7, 0.8], [40, 0])
  const shade = useTransform(p, [0, 0.3, 0.38, 0.68, 0.8], [1, 0.4, 0.25, 0.25, 0.9])
  const bar = useTransform(p, [0, 1], ['0%', '100%'])

  const item = {
    hidden: { opacity: 0, y: 26 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.2, 0.7, 0.2, 1] as const } },
  }

  return (
    <section ref={ref} id="top" className="relative h-[260svh]" aria-label="REBOTE Padel Club">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <Suspense fallback={<Img name="hero" eager className="absolute inset-0 h-full w-full" />}>
          <Court3D progress={p} active={visible} />
        </Suspense>
        <motion.div style={{ opacity: shade }} className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(11,18,34,.92)_0%,rgba(11,18,34,.55)_42%,rgba(11,18,34,0)_75%),linear-gradient(0deg,rgba(11,18,34,.9)_0%,rgba(11,18,34,0)_45%)]" />

        {/* Phase 1: Begrüßung */}
        <motion.div style={{ opacity: o1, y: y1 }} aria-hidden={phase !== 0} className={`absolute inset-0 flex items-end pb-20 pt-24 md:items-center md:pb-0 ${phase !== 0 ? 'pointer-events-none' : ''}`}><div className="wrap w-full">
          <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } } }}>
            <motion.div variants={item}><FreePill free={free} /></motion.div>
            <motion.h1 variants={item} className="display max-w-[11ch] text-[clamp(56px,8.6vw,128px)] leading-[0.86]">
              Spiel über <span className="text-lime-400">Bande.</span>
            </motion.h1>
            <motion.p variants={item} className="mt-7 max-w-[44ch] text-[18px] leading-relaxed text-white/80">
              Vier Panorama-Courts in der Halle, zwei unter freiem Himmel und eine Bar mit Blick aufs Glas. REBOTE ist der Padel Club in Bielefeld, für die erste Stunde genauso wie fürs Turnier.
            </motion.p>
            <motion.div variants={item} className="mt-9 flex flex-wrap gap-3">
              <a href="#buchen" tabIndex={phase === 0 ? 0 : -1} className="btn-lime px-6 py-3.5 text-base"><CalendarDays size={18} />Jetzt Platz reservieren</a>
              <a href="#academy" tabIndex={phase === 0 ? 0 : -1} className="btn-ghost px-6 py-3.5 text-base">Probetraining</a>
            </motion.div>
          </motion.div>
        </div></motion.div>

        {/* Phase 2: Der Court von oben */}
        <motion.div style={{ opacity: o2, y: y2 }} aria-hidden={phase !== 1} className="wrap pointer-events-none absolute inset-x-0 bottom-10 md:bottom-14">
          <p className="text-sm font-bold uppercase tracking-[.18em] text-lime-400">Maßstab 1 : 1</p>
          <h2 className="display mt-2 text-[clamp(40px,6vw,84px)] leading-[0.9]">Kein Tennis.<br />Keine Seitenlinien.</h2>
          <dl className="mt-6 grid max-w-3xl grid-cols-2 gap-2 sm:grid-cols-4">
            {FACTS.map(([v, l]) => (
              <div key={v} className="rounded-2xl border border-white/10 bg-navy-950/70 p-3.5 backdrop-blur">
                <dt className="display text-2xl text-lime-400">{v}</dt>
                <dd className="mt-1 text-[13px] leading-snug text-white/70">{l}</dd>
              </div>
            ))}
          </dl>
        </motion.div>

        {/* Phase 3: Hinter dem Glas */}
        <motion.div style={{ opacity: o3, y: y3 }} aria-hidden={phase !== 2} className={`absolute inset-0 flex items-end pb-20 pt-24 md:items-center md:pb-0 ${phase !== 2 ? 'pointer-events-none' : ''}`}><div className="wrap w-full">
          <p className="text-sm font-bold uppercase tracking-[.18em] text-lime-400">Das macht Padel aus</p>
          <h2 className="display mt-2 max-w-[12ch] text-[clamp(48px,7vw,108px)] leading-[0.88]">Die Wand <span className="text-lime-400">spielt mit.</span></h2>
          <p className="mt-6 max-w-[40ch] text-[18px] leading-relaxed text-white/80">Nach dem Aufsprung darf der Ball an die Glaswand. Wer den Abpraller liest, gewinnt den Punkt. Probier es aus.</p>
          <a href="#buchen" tabIndex={phase === 2 ? 0 : -1} className="btn-lime mt-8 px-6 py-3.5 text-base"><CalendarDays size={18} />Court buchen</a>
        </div></motion.div>

        {/* Fortschritt */}
        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/5"><motion.div style={{ width: bar }} className="h-full bg-lime-400" /></div>
        <motion.a href="#buchen" style={{ opacity: o1 }} className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs font-semibold text-white/60 md:flex" aria-label="Weiter zur Buchung">
          <span className="relative h-10 w-[22px] rounded-full border-2 border-white/40">
            <motion.span className="absolute left-1/2 top-1.5 h-2 w-2 -translate-x-1/2 rounded-full bg-lime-400" animate={{ y: [0, 14, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }} />
          </span>
        </motion.a>
      </div>
    </section>
  )
}

export function Hero() {
  const reduce = useReducedMotion()
  const [webgl] = useState(canWebGL)
  return !reduce && webgl ? <Hero3D /> : <HeroPhoto />
}
