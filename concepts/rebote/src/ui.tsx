import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'
import { IMG, type Shape } from './data'

/** Prüft, ob der Browser WebGL kann (für die 3D-Ansichten). */
export function canWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/** Bild mit ruhigem Platzhalter, solange das Foto noch fehlt oder lädt. */
export function Img({ name, alt = '', className = '', eager = false }: { name: string; alt?: string; className?: string; eager?: boolean }) {
  const [state, setState] = useState<'load' | 'ok' | 'err'>('load')
  return (
    <span className={`relative block overflow-hidden bg-navy-800 ${className}`}>
      {state !== 'ok' && (
        <span aria-hidden className="absolute inset-0 bg-[radial-gradient(120%_80%_at_70%_20%,#22304F_0%,#0F172A_70%)]">
          <CourtLines className="absolute inset-0 h-full w-full opacity-[.13]" />
        </span>
      )}
      {state !== 'err' && (
        <img
          src={IMG(name)}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setState('ok')}
          onError={() => setState('err')}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${state === 'ok' ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </span>
  )
}

/** Produktfoto, das eine Ersatzgrafik ablöst, sobald es geladen ist. Der Elterncontainer braucht position: relative. */
export function Photo({ name, alt = '', fallback, className = '', fit = 'cover' }: { name: string; alt?: string; fallback: ReactNode; className?: string; fit?: 'cover' | 'contain' }) {
  const [state, setState] = useState<'load' | 'ok' | 'err'>('load')
  return (
    <>
      {state !== 'ok' && fallback}
      {state !== 'err' && (
        <img
          src={IMG(name)}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setState('ok')}
          onError={() => setState('err')}
          className={`absolute inset-0 h-full w-full ${fit === 'contain' ? 'object-contain' : 'object-cover'} transition-[opacity,transform] duration-500 ${state === 'ok' ? 'opacity-100' : 'opacity-0'} ${className}`}
        />
      )}
    </>
  )
}

/*
 * Padel-Court nach Regelwerk, Maßstab 10 Einheiten = 1 m:
 * Spielfläche 20 × 10 m (x 10–210, y 10–110), Netz in der Mitte (x 110).
 * Aufschlaglinien 6,95 m vom Netz (x 40,5 und 179,5), Mittellinie vom Netz bis 20 cm über die Aufschlaglinie hinaus.
 * Keine Seiten- oder Grundlinien: Die Wände sind die Begrenzung.
 * Rückwände Glas, Seitenwände an jedem Ende 4 m Glas (2 m + 2 m abgestuft), dazwischen Gitter mit Türöffnungen am Netz.
 */
const SERVICE = [40.5, 179.5]

function CourtGeometry({ line, glass, mesh, net }: { line: string; glass: string; mesh: string; net: string }) {
  return (
    <>
      {/* Linien */}
      <g stroke={line} strokeWidth="1">
        <line x1={SERVICE[0]} y1="10" x2={SERVICE[0]} y2="110" />
        <line x1={SERVICE[1]} y1="10" x2={SERVICE[1]} y2="110" />
        <line x1={SERVICE[0] - 2} y1="60" x2={SERVICE[1] + 2} y2="60" />
      </g>
      {/* Rückwände aus Glas */}
      <g stroke={glass} strokeWidth="3" strokeLinecap="square">
        <line x1="10" y1="10" x2="10" y2="110" />
        <line x1="210" y1="10" x2="210" y2="110" />
        {/* Seitenglas: je 4 m an jedem Ende */}
        <line x1="10" y1="10" x2="50" y2="10" />
        <line x1="10" y1="110" x2="50" y2="110" />
        <line x1="170" y1="10" x2="210" y2="10" />
        <line x1="170" y1="110" x2="210" y2="110" />
      </g>
      {/* Gitter in der Mitte der Längsseiten, Türöffnungen beidseits des Netzes */}
      <g stroke={mesh} strokeWidth="2" strokeDasharray="2 1.6">
        <path d="M50 10H96M104 10H116M124 10H170M50 110H96M104 110H116M124 110H170" />
      </g>
      {/* Netz */}
      <line x1="110" y1="10" x2="110" y2="110" stroke={net} strokeWidth="2.2" />
      <circle cx="110" cy="10" r="2" fill={net} />
      <circle cx="110" cy="110" r="2" fill={net} />
    </>
  )
}

/** Court von oben als dezente Textur. */
export function CourtLines({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 120" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <CourtGeometry line="#fff" glass="#fff" mesh="rgba(255,255,255,.6)" net="#fff" />
    </svg>
  )
}

/** Ein Court von oben für die Buchung. */
export function CourtTop({ outdoor = false, active = false, taken = false }: { outdoor?: boolean; active?: boolean; taken?: boolean }) {
  const turf = taken ? '#26324D' : outdoor ? '#2C64D8' : '#1D4ED8'
  return (
    <svg viewBox="0 0 220 120" className="h-auto w-full" aria-hidden>
      <rect x="10" y="10" width="200" height="100" fill={turf} />
      <CourtGeometry
        line={taken ? 'rgba(255,255,255,.25)' : 'rgba(255,255,255,.9)'}
        glass={active ? '#D9F99D' : taken ? 'rgba(186,230,253,.25)' : 'rgba(186,230,253,.8)'}
        mesh={taken ? 'rgba(15,23,42,.6)' : '#0B1222'}
        net={taken ? 'rgba(255,255,255,.35)' : '#F8FAFC'}
      />
      {active && <circle cx="150" cy="36" r="4" fill="#D9F99D" stroke="#0F172A" strokeWidth=".8" />}
    </svg>
  )
}

export const RACKET_PATH: Record<Shape, string> = {
  diamant: 'M60 8 C88 8 106 34 108 64 C110 92 92 128 60 150 C28 128 10 92 12 64 C14 34 32 8 60 8 Z',
  tropfen: 'M60 8 C92 8 110 40 108 74 C106 104 88 132 60 150 C32 132 14 104 12 74 C10 40 28 8 60 8 Z',
  rund: 'M60 8 C94 8 112 38 112 74 C112 110 92 140 60 150 C28 140 8 110 8 74 C8 38 26 8 60 8 Z',
}

/** Schläger als Grafik, damit keine echten Marken im Bild sind. */
export function RacketArt({ shape, color, accent, className = '' }: { shape: Shape; color: string; accent: string; className?: string }) {
  const holes: [number, number][] = []
  for (let r = 0; r < 7; r++)
    for (let c = 0; c < 6; c++) {
      const x = 28 + c * 13 + (r % 2 ? 6.5 : 0)
      const y = 40 + r * 13
      if (x > 20 && x < 100) holes.push([x, y])
    }
  const id = `clip-${shape}-${color.replace('#', '')}`
  return (
    <svg viewBox="0 0 120 240" className={className} aria-hidden>
      <defs>
        <clipPath id={id}>
          <path d={RACKET_PATH[shape]} />
        </clipPath>
      </defs>
      <path d="M50 146 L54 168 L66 168 L70 146 Z" fill={color} stroke="rgba(0,0,0,.25)" />
      <rect x="51" y="166" width="18" height="66" rx="7" fill="#0B1222" />
      <path d="M51 178h18M51 190h18M51 202h18M51 214h18" stroke="rgba(255,255,255,.12)" strokeWidth="2" />
      <path d={RACKET_PATH[shape]} fill={color} stroke="rgba(0,0,0,.35)" strokeWidth="1.5" />
      <g clipPath={`url(#${id})`}>
        <path d="M-10 120 L130 40" stroke={accent} strokeWidth="9" opacity=".9" />
        <path d="M-10 136 L130 56" stroke={accent} strokeWidth="2" opacity=".6" />
        {holes.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3" fill="rgba(0,0,0,.45)" />
        ))}
      </g>
      <path d={RACKET_PATH[shape]} fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="3" transform="translate(0 -1)" opacity=".5" />
    </svg>
  )
}

/** Gelber Padelball mit Naht. */
export function BallSvg({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <circle cx="20" cy="20" r="18" fill="#D9F99D" />
      <circle cx="20" cy="20" r="18" fill="url(#ballshade)" />
      <path d="M5 14c8 4 22 4 30 0M5 26c8-4 22-4 30 0" stroke="#F8FAFC" strokeWidth="2.2" fill="none" strokeLinecap="round" opacity=".9" />
      <defs>
        <radialGradient id="ballshade" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#F7FEE7" stopOpacity=".9" />
          <stop offset=".55" stopColor="#A3E635" stopOpacity=".2" />
          <stop offset="1" stopColor="#4D7C0F" stopOpacity=".8" />
        </radialGradient>
      </defs>
    </svg>
  )
}

/** Sanftes Einblenden beim Scrollen, einmalig. */
export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.6, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function SectionHead({ id, title, lead, children }: { id?: string; title: ReactNode; lead?: ReactNode; children?: ReactNode }) {
  return (
    <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-14">
      <div>
        <h2 id={id} className="h2">{title}</h2>
        {lead && <p className="lead">{lead}</p>}
      </div>
      {children}
    </Reveal>
  )
}

/** Dialog mit Fokusfalle light: Escape schließt, Fokus springt hinein und zurück. */
export function Modal({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  // aktuelle Schließen-Funktion merken, damit der Effekt nur beim Öffnen und Schließen läuft
  const close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close.current()
    // Zurück-Taste bzw. Wischgeste am Handy schließt das Fenster, statt die Seite zu verlassen
    history.pushState({ rbModal: true }, '')
    const onPop = () => close.current()
    window.addEventListener('popstate', onPop)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    const t = setTimeout(() => ref.current?.querySelector<HTMLElement>('input,button,select,textarea')?.focus(), 60)
    return () => {
      clearTimeout(t)
      window.removeEventListener('popstate', onPop)
      if (history.state?.rbModal) history.back()
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      prev?.focus({ preventScroll: true })
    }
  }, [open])
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-navy-950/75 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={`relative max-h-[92vh] w-full overflow-y-auto overscroll-contain rounded-t-3xl border border-white/10 bg-navy-900 p-6 shadow-2xl sm:rounded-3xl sm:p-8 ${wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'}`}
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          >
            <button onClick={onClose} aria-label="Schließen" className="absolute right-4 top-4 z-20 grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-navy-950/80 text-white shadow-lg backdrop-blur hover:bg-navy-800">
              <X size={20} />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <BallSvg className="h-7 w-7" />
      <span className="display text-[22px] leading-none">REBOTE</span>
    </span>
  )
}

export const InstagramIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
  </svg>
)

export const euro = (n: number) => n.toLocaleString('de-DE', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €'
