import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown, Clock, Mail, MapPin, Phone, Plus, Send, UserPlus } from 'lucide-react'
import { CLUB, FAQ, HOURS, MATCHES, PLANS } from '../data'
import { Img, InstagramIcon, Logo, Reveal, SectionHead } from '../ui'

/* ---------- Club, Gastro & Community ---------- */

const LEVELS = [
  { id: 'all', label: 'Alle', test: () => true },
  { id: 'low', label: 'Einsteiger', test: (l: string) => parseFloat(l.replace(',', '.')) < 2.5 },
  { id: 'mid', label: 'Mittel', test: (l: string) => { const v = parseFloat(l.replace(',', '.')); return v >= 2 && v < 3.5 } },
  { id: 'high', label: 'Stark', test: (l: string) => parseFloat(l.replace(',', '.')) >= 3.5 },
]

export function Club() {
  const [level, setLevel] = useState('all')
  const [joined, setJoined] = useState<string[]>([])
  const test = LEVELS.find((l) => l.id === level)!.test
  const list = MATCHES.filter((m) => test(m.level))
  return (
    <section id="club" className="border-y border-white/10 bg-navy-950 py-24 md:py-32" aria-labelledby="club-h">
      <div className="wrap">
        <SectionHead id="club-h" title={<>Nach dem Match<br />bleibt man.</>} lead="Die Bar schaut direkt auf die Courts, die Terrasse auf die Außenplätze. Und wer keine drei Mitspieler hat, findet sie hier." />

        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-3">
          {CLUB.map((c, i) => (
            <Reveal key={c.id} delay={i * 0.07}>
              <motion.article whileHover={{ y: -4 }} className="group h-full overflow-hidden rounded-3xl border border-white/10 bg-navy-800/60">
                <div className="overflow-hidden"><Img name={c.img} className="aspect-[4/3] w-full transition-transform duration-700 group-hover:scale-[1.05]" /></div>
                <div className="p-6">
                  <h3 className="text-xl font-extrabold">{c.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-white/70">{c.text}</p>
                </div>
              </motion.article>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-6">
          <div className="card grid grid-cols-[minmax(0,1fr)] gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
            <div>
              <h3 className="display text-4xl leading-none">Spielpartner finden</h3>
              <p className="mt-3 text-white/70">Offene Matches von Mitgliedern. Tipp auf „Mitspielen“, der Rest der Runde bekommt eine Nachricht und der Platz ist deiner.</p>
              <div role="radiogroup" aria-label="Level" className="mt-6 flex flex-wrap gap-2">
                {LEVELS.map((l) => (
                  <button key={l.id} role="radio" aria-checked={level === l.id} onClick={() => setLevel(l.id)} className={`chip ${level === l.id ? 'chip-on' : 'chip-off'}`}>{l.label}</button>
                ))}
              </div>
            </div>
            <ul className="grid gap-3" aria-live="polite">
              <AnimatePresence mode="popLayout" initial={false}>
                {list.map((m) => {
                  const on = joined.includes(m.id)
                  const open = m.need - (on ? 1 : 0)
                  return (
                    <motion.li layout key={m.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4 transition-colors ${on ? 'border-lime-400/60 bg-lime-400/5' : 'border-white/10 bg-navy-950/50'}`}>
                      <div className="flex items-center gap-4">
                        <div className="text-center">
                          <p className="text-xs font-semibold text-white/55">{m.day}</p>
                          <p className="display text-2xl tabular-nums">{m.time}</p>
                        </div>
                        <div>
                          <p className="font-bold">{m.court}</p>
                          <p className="text-sm text-white/55">Level {m.level} · {open === 0 ? 'Runde komplett' : `${open} ${open === 1 ? 'Platz' : 'Plätze'} frei`}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex -space-x-2" aria-hidden>
                          {m.players.map((p) => <span key={p} className="grid h-9 w-9 place-items-center rounded-full border-2 border-navy-950 bg-navy-600 text-xs font-bold">{p}</span>)}
                          {on && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="grid h-9 w-9 place-items-center rounded-full border-2 border-navy-950 bg-lime-400 text-xs font-bold text-navy-900">Du</motion.span>}
                          {Array.from({ length: open }).map((_, i) => <span key={i} className="grid h-9 w-9 place-items-center rounded-full border-2 border-dashed border-white/25 text-white/40"><Plus size={14} /></span>)}
                        </div>
                        <button onClick={() => setJoined((j) => (on ? j.filter((x) => x !== m.id) : [...j, m.id]))} className={on ? 'btn-ghost py-2 text-sm' : 'btn-lime py-2 text-sm'} aria-pressed={on}>
                          {on ? <><Check size={16} />Dabei</> : <><UserPlus size={16} />Mitspielen</>}
                        </button>
                      </div>
                    </motion.li>
                  )
                })}
              </AnimatePresence>
              {list.length === 0 && <li className="rounded-2xl border border-dashed border-white/15 p-5 text-white/65">Gerade kein offenes Match in diesem Level. Leg selbst eins an, wenn du einen Court buchst.</li>}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ---------- Preise & Mitgliedschaften ---------- */

export function Pricing() {
  const [peak, setPeak] = useState(true)
  return (
    <section id="preise" className="py-24 md:py-32" aria-labelledby="preise-h">
      <div className="wrap">
        <SectionHead id="preise-h" title={<>Preise, die man<br />zu viert teilt.</>} lead="Peak ist werktags ab 17 Uhr und am ganzen Wochenende. Wer tagsüber spielen kann, zahlt deutlich weniger.">
          <div role="radiogroup" aria-label="Tageszeit" className="relative inline-grid grid-cols-2 rounded-full border border-white/15 p-1">
            {[true, false].map((v) => (
              <button key={String(v)} role="radio" aria-checked={peak === v} onClick={() => setPeak(v)} className={`relative rounded-full px-5 py-2.5 text-sm font-bold ${peak === v ? 'text-navy-900' : 'text-white/70'}`}>
                {peak === v && <motion.span layoutId="peak" className="absolute inset-0 rounded-full bg-lime-400" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
                <span className="relative">{v ? 'Peak' : 'Off-Peak'}</span>
              </button>
            ))}
          </div>
        </SectionHead>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-3">
          {PLANS.map((p, i) => {
            const price = p.price[peak ? 'peak' : 'off']
            return (
              <Reveal key={p.id} delay={i * 0.07}>
                <motion.article whileHover={{ y: -5 }} className={`relative flex h-full flex-col rounded-3xl border p-7 ${p.highlight ? 'border-lime-400 bg-lime-400 text-navy-900' : 'border-white/10 bg-navy-800/60'}`}>
                  <h3 className="text-xl font-extrabold">{p.name}</h3>
                  <p className={`mt-1 text-[15px] ${p.highlight ? 'text-navy-900/75' : 'text-white/65'}`}>{p.text}</p>
                  <div className="mt-7 flex items-baseline gap-2">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span key={price} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.2 }} className="display text-6xl tabular-nums">{price}</motion.span>
                    </AnimatePresence>
                    <span className={`text-sm font-semibold ${p.highlight ? 'text-navy-900/70' : 'text-white/60'}`}>{p.unit}</span>
                  </div>
                  {'fee' in p && p.fee && <p className="mt-1 text-sm font-bold">zzgl. {p.fee}, monatlich kündbar</p>}
                  <ul className="mt-6 grid gap-2.5 text-[15px]">
                    {p.perks.map((k) => (
                      <li key={k} className="flex gap-2.5"><Check size={18} className={`mt-0.5 shrink-0 ${p.highlight ? 'text-navy-900' : 'text-lime-400'}`} />{k}</li>
                    ))}
                  </ul>
                  <a href={p.id === 'play' ? '#buchen' : '#kontakt'} className={`btn mt-8 w-full py-3.5 ${p.highlight ? 'bg-navy-900 text-white hover:bg-navy-800' : 'bg-white/10 text-white hover:bg-white/15'}`}>{p.cta}</a>
                </motion.article>
              </Reveal>
            )
          })}
        </div>
        <p className="mt-6 text-sm text-white/50">Preise pro Court und Stunde in der Halle, Außenplätze 12 € günstiger. Alle Preise inkl. MwSt.</p>
      </div>
    </section>
  )
}

/* ---------- FAQ ---------- */

export function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <section id="faq" className="py-24 md:py-32" aria-labelledby="faq-h">
      <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
        <div className="lg:sticky lg:top-28 lg:self-start"><SectionHead id="faq-h" title={<>Gut zu<br />wissen.</>} lead="Die Fragen, die wir an der Bar am häufigsten hören." /></div>
        <div className="divide-y divide-white/10 border-y border-white/10">
          {FAQ.map((f, i) => {
            const on = open === i
            return (
              <div key={f.q}>
                <h3>
                  <button className="flex w-full items-center justify-between gap-6 py-5 text-left text-lg font-bold" aria-expanded={on} aria-controls={`faq-${i}`} onClick={() => setOpen(on ? null : i)}>
                    {f.q}
                    <motion.span animate={{ rotate: on ? 180 : 0 }} className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${on ? 'bg-lime-400 text-navy-900' : 'bg-white/5'}`}><ChevronDown size={18} /></motion.span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div id={`faq-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28, ease: [0.2, 0.7, 0.2, 1] }} className="overflow-hidden">
                      <p className="max-w-[62ch] pb-6 leading-relaxed text-white/70">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ---------- Footer ---------- */

function MapArt() {
  return (
    <svg viewBox="0 0 400 240" className="h-full w-full" aria-hidden>
      <rect width="400" height="240" fill="#17213A" />
      <g stroke="#22304F" strokeWidth="14" fill="none" strokeLinecap="round">
        <path d="M-10 70 C80 60 160 90 260 70 S380 40 420 50" />
        <path d="M120 -10 C130 80 110 160 140 260" />
        <path d="M300 -10 C280 70 320 150 300 260" />
      </g>
      <g stroke="#1B2742" strokeWidth="6" fill="none">
        <path d="M-10 170 C100 160 200 190 420 160" />
        <path d="M200 -10 L215 260" />
      </g>
      <path d="M40 190 h60 v40 h-60z M250 120 h40 v30 h-40z" fill="#1E3A2F" opacity=".7" />
      {/* Clubgelände: sechs Courts im Seitenverhältnis 2:1 */}
      <g transform="translate(160 100)">
        <rect x="-6" y="-6" width="98" height="44" rx="4" fill="#0B1222" />
        {[0, 1, 2].map((c) => [0, 1].map((r) => <rect key={`${c}${r}`} x={c * 30} y={r * 18} width="26" height="13" fill={r ? '#2C64D8' : '#1D4ED8'} />))}
      </g>
      <g transform="translate(204 92)">
        <circle r="22" fill="#A3E635" opacity=".18">
          <animate attributeName="r" values="12;26;12" dur="2.4s" repeatCount="indefinite" />
          <animate attributeName="opacity" values=".35;0;.35" dur="2.4s" repeatCount="indefinite" />
        </circle>
        <path d="M0 6 C-10 -6 -12 -12 -12 -18 a12 12 0 0 1 24 0 c0 6 -2 12 -12 24z" fill="#A3E635" stroke="#0F172A" strokeWidth="2" transform="translate(0 -8)" />
        <circle cy="-26" r="4.5" fill="#0F172A" />
      </g>
    </svg>
  )
}

export function Footer() {
  const [mail, setMail] = useState('')
  const [ok, setOk] = useState(false)
  return (
    <footer id="kontakt" className="border-t border-white/10 bg-navy-950 pt-20" aria-labelledby="kontakt-h">
      <div className="wrap">
        <Reveal className="mb-16 flex flex-wrap items-end justify-between gap-6">
          <h2 id="kontakt-h" className="h2">Wir sehen uns<br />am <span className="text-lime-400">Glas.</span></h2>
          <a href="#buchen" className="btn-lime px-7 py-4 text-base">Court buchen</a>
        </Reveal>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo />
            <p className="mt-4 text-[15px] leading-relaxed text-white/60">Padel Club mit vier Hallen- und zwei Außencourts, Academy, Pro-Shop und Lounge.</p>
            <div className="mt-5 flex gap-2">
              <a href="#kontakt" aria-label="Instagram" className="grid h-11 w-11 place-items-center rounded-full border border-white/15 hover:border-lime-400 hover:text-lime-400"><InstagramIcon /></a>
              <a href="#kontakt" aria-label="E-Mail" className="grid h-11 w-11 place-items-center rounded-full border border-white/15 hover:border-lime-400 hover:text-lime-400"><Mail size={18} /></a>
            </div>
          </div>
          <div>
            <h3 className="flex items-center gap-2 font-extrabold"><Clock size={17} className="text-lime-400" />Öffnungszeiten</h3>
            <dl className="mt-4 grid gap-2 text-[15px]">
              {HOURS.map(([d, h]) => (
                <div key={d} className="flex justify-between gap-4 border-b border-white/5 pb-2"><dt className="text-white/60">{d}</dt><dd className="tabular-nums">{h}</dd></div>
              ))}
            </dl>
            <p className="mt-3 text-sm text-white/45">Außenplätze April bis Oktober</p>
          </div>
          <div>
            <h3 className="flex items-center gap-2 font-extrabold"><MapPin size={17} className="text-lime-400" />So findest du uns</h3>
            <div className="mt-4 overflow-hidden rounded-2xl border border-white/10"><MapArt /></div>
            <p className="mt-3 text-[15px] text-white/70">Glaswerkstraße 12, 33602 Bielefeld<br />80 Parkplätze, Bus 26 bis „Sportpark“</p>
            <p className="mt-2 flex items-center gap-2 text-[15px] text-white/70"><Phone size={15} />0521 000 000</p>
          </div>
          <div>
            <h3 className="font-extrabold">Newsletter</h3>
            <p className="mt-2 text-[15px] text-white/60">Neue Turniere und freie Kursplätze, einmal im Monat.</p>
            <AnimatePresence mode="wait" initial={false}>
              {ok ? (
                <motion.p key="ok" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex items-center gap-2 rounded-xl bg-lime-400/10 p-3 text-[15px] text-lime-200" role="status"><Check size={17} />Eingetragen. Die erste Mail kommt Anfang des Monats.</motion.p>
              ) : (
                <motion.form key="f" exit={{ opacity: 0 }} className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (mail.includes('@')) setOk(true) }}>
                  <label className="sr-only" htmlFor="nl">E-Mail-Adresse</label>
                  <input id="nl" type="email" required autoComplete="email" spellCheck={false} value={mail} onChange={(e) => setMail(e.target.value)} placeholder="du@beispiel.de" className="field min-w-0" />
                  <button className="btn-lime shrink-0 px-4" aria-label="Newsletter abonnieren"><Send size={17} /></button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 py-8 text-sm text-white/45">
          <p>© 2026 REBOTE Padel Club. Fiktiver Club, alle Angaben sind Beispiele.</p>
          <p>Konzept und Umsetzung: <a className="font-semibold text-white/70 underline-offset-4 hover:underline" href="../../index.html">Scrollwerk</a></p>
        </div>
      </div>
    </footer>
  )
}

export function ConceptPill() {
  return (
    <div className="fixed bottom-3 left-3 z-40 rounded-full bg-navy-950/85 px-3 py-1.5 text-xs font-semibold text-white/75 backdrop-blur" title="Unbeauftragtes Konzept von Scrollwerk – kein echter Club">
      <a href="../../index.html" className="underline underline-offset-2">Scrollwerk</a>-Konzept · fiktiver Club
    </div>
  )
}
