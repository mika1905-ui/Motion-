import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Building2, CalendarCheck, Minus, Plus, Sun } from 'lucide-react'
import { BALLS_PRICE, COURTS, HOURLY, RACKET_RENT, SLOTS, isPeak, isTaken, type CourtType } from '../data'
import { CourtTop, Modal, Reveal, SectionHead, euro } from '../ui'

const DAYS = Array.from({ length: 7 }, (_, i) => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() + i)
  return d
})
const dayLabel = (d: Date, i: number) => (i === 0 ? 'Heute' : i === 1 ? 'Morgen' : d.toLocaleDateString('de-DE', { weekday: 'short' }))
const endTime = (slot: string, min: number) => {
  const [h, m] = slot.split(':').map(Number)
  const t = h * 60 + m + min
  return `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
}

function Stepper({ label, hint, value, set, max }: { label: string; hint: string; value: number; set: (n: number) => void; max: number }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="font-semibold">{label}</p>
        <p className="text-sm text-white/55">{hint}</p>
      </div>
      <div className="flex items-center gap-1 rounded-full border border-white/15 p-1">
        <button type="button" className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10 disabled:opacity-30" onClick={() => set(Math.max(0, value - 1))} disabled={value === 0} aria-label={`${label} weniger`}><Minus size={16} /></button>
        <output className="w-7 text-center font-bold tabular-nums" aria-live="polite">{value}</output>
        <button type="button" className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10 disabled:opacity-30" onClick={() => set(Math.min(max, value + 1))} disabled={value === max} aria-label={`${label} mehr`}><Plus size={16} /></button>
      </div>
    </div>
  )
}

function Segmented<T extends string | number>({ value, set, options, label }: { value: T; set: (v: T) => void; options: { v: T; l: React.ReactNode }[]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid auto-cols-fr grid-flow-col rounded-full border border-white/15 p-1">
      {options.map((o) => (
        <button key={String(o.v)} type="button" role="radio" aria-checked={value === o.v} onClick={() => set(o.v)} className={`relative whitespace-nowrap rounded-full px-2.5 py-2.5 text-sm font-bold transition-colors ${value === o.v ? 'text-navy-900' : 'text-white/70 hover:text-white'}`}>
          {value === o.v && <motion.span layoutId={`seg-${label}`} className="absolute inset-0 rounded-full bg-lime-400" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
          <span className="relative inline-flex items-center justify-center gap-1.5">{o.l}</span>
        </button>
      ))}
    </div>
  )
}

export function Booking() {
  const [day, setDay] = useState(0)
  const [slot, setSlot] = useState(() => {
    const now = new Date().getHours() * 60 + new Date().getMinutes()
    return SLOTS.find((s) => parseInt(s, 10) * 60 + parseInt(s.slice(3), 10) > now && parseInt(s, 10) >= 17) ?? SLOTS.find((s) => parseInt(s, 10) * 60 + parseInt(s.slice(3), 10) > now) ?? '19:00'
  })
  const [type, setType] = useState<CourtType>('indoor')
  const [minutes, setMinutes] = useState(90)
  const [court, setCourt] = useState<number | null>(null)
  const [rackets, setRackets] = useState(0)
  const [balls, setBalls] = useState(1)
  const [done, setDone] = useState<string | null>(null)

  const date = DAYS[day]
  const courts = COURTS.filter((c) => c.type === type)
  const slotGone = day === 0 && parseInt(slot, 10) * 60 + parseInt(slot.slice(3), 10) <= new Date().getHours() * 60 + new Date().getMinutes()
  const status = useMemo(() => Object.fromEntries(courts.map((c) => [c.id, slotGone || isTaken(date, slot, c.id, minutes)])), [courts, date, slot, minutes, slotGone])
  const freeCount = courts.filter((c) => !status[c.id]).length
  const chosen = court !== null && !status[court] && courts.some((c) => c.id === court) ? court : null
  const peak = isPeak(date, slot)
  const courtPrice = (HOURLY[type][peak ? 'peak' : 'off'] * minutes) / 60
  const extras = rackets * RACKET_RENT + balls * BALLS_PRICE
  const total = courtPrice + extras
  const pastSlot = (s: string) => day === 0 && parseInt(s, 10) * 60 + parseInt(s.slice(3), 10) <= new Date().getHours() * 60 + new Date().getMinutes()

  const reset = (fn: () => void) => () => {
    fn()
    setCourt(null)
  }

  const book = () => {
    const code = 'RB-' + Math.random().toString(36).slice(2, 7).toUpperCase()
    setDone(code)
  }
  const chosenCourt = COURTS.find((c) => c.id === chosen)

  return (
    <section id="buchen" className="relative py-24 md:py-32" aria-labelledby="buchen-h">
      <div className="wrap">
        <SectionHead id="buchen-h" title={<>Court buchen.<br />In unter einer Minute.</>} lead="Tag, Uhrzeit und Dauer wählen, freien Court antippen, fertig. Der Preis gilt pro Court, ihr teilt ihn zu viert." />

        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          {/* Auswahl */}
          <Reveal className="card p-5 sm:p-7">
            <fieldset>
              <legend className="mb-3 text-sm font-bold text-white/60">Tag</legend>
              <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
                {DAYS.map((d, i) => (
                  <button key={i} type="button" aria-pressed={day === i} onClick={reset(() => setDay(i))} className={`flex min-w-[64px] flex-col items-center rounded-2xl border px-3 py-2.5 transition-colors ${day === i ? 'border-lime-400 bg-lime-400 text-navy-900' : 'border-white/15 text-white/80 hover:border-white/40'}`}>
                    <span className="text-xs font-bold">{dayLabel(d, i)}</span>
                    <span className="display text-xl">{d.getDate()}.</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="mt-6">
              <legend className="mb-3 flex w-full items-center justify-between text-sm font-bold text-white/60">
                <span>Startzeit</span>
                <span className="flex items-center gap-1.5 font-semibold"><span className="h-1.5 w-1.5 rounded-full bg-lime-400" />Peak-Zeit</span>
              </legend>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {SLOTS.map((s) => {
                  const past = pastSlot(s)
                  return (
                    <button key={s} type="button" disabled={past} aria-pressed={slot === s} onClick={reset(() => setSlot(s))} className={`relative rounded-xl border py-2.5 text-sm font-bold tabular-nums transition-colors disabled:cursor-not-allowed disabled:opacity-25 ${slot === s ? 'border-lime-400 bg-lime-400 text-navy-900' : 'border-white/15 text-white/80 hover:border-white/40'}`}>
                      {s}
                      {isPeak(date, s) && <span className={`absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full ${slot === s ? 'bg-navy-900' : 'bg-lime-400'}`} />}
                    </button>
                  )
                })}
              </div>
            </fieldset>

            <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2">
              <div>
                <p className="mb-3 text-sm font-bold text-white/60">Court</p>
                <Segmented label="Court-Art" value={type} set={(v) => { setType(v); setCourt(null) }} options={[{ v: 'indoor', l: <><Building2 size={15} />Halle</> }, { v: 'outdoor', l: <><Sun size={15} />Draußen</> }]} />
              </div>
              <div>
                <p className="mb-3 text-sm font-bold text-white/60">Spieldauer</p>
                <Segmented label="Spieldauer" value={minutes} set={(v) => { setMinutes(v); setCourt(null) }} options={[60, 90, 120].map((m) => ({ v: m, l: `${m} min` }))} />
              </div>
            </div>

            <div className="mt-6 divide-y divide-white/10 border-t border-white/10">
              <Stepper label="Leihschläger" hint={`${RACKET_RENT} € pro Schläger`} value={rackets} set={setRackets} max={4} />
              <Stepper label="Bälle" hint={`${BALLS_PRICE} € pro Dose mit 3 Bällen`} value={balls} set={setBalls} max={3} />
            </div>
          </Reveal>

          {/* Courts und Preis */}
          <Reveal delay={0.08} className="flex flex-col gap-5">
            <div className="card p-5 sm:p-7">
              <div className="mb-4 flex items-baseline justify-between gap-3">
                <p className="font-bold">{date.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}, {slot}–{endTime(slot, minutes)}</p>
                <p className="text-sm text-white/60" aria-live="polite">{freeCount} von {courts.length} frei</p>
              </div>
              <div className={`grid gap-3 ${courts.length > 2 ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'}`}>
                {courts.map((c) => {
                  const taken = status[c.id]
                  const active = chosen === c.id
                  return (
                    <motion.button
                      key={`${c.id}-${slot}-${day}-${minutes}`}
                      type="button"
                      disabled={taken}
                      onClick={() => setCourt(c.id)}
                      aria-pressed={active}
                      aria-label={`${c.name}, ${taken ? 'belegt' : 'frei'}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={taken ? undefined : { y: -3 }}
                      className={`group rounded-2xl border p-3 text-left transition-[border-color,box-shadow,background-color] ${active ? 'border-lime-400 bg-lime-400/10 shadow-glow' : taken ? 'cursor-not-allowed border-white/5 bg-navy-950/40' : 'border-white/10 bg-navy-950/40 hover:border-white/35'}`}
                    >
                      <CourtTop outdoor={c.type === 'outdoor'} active={active} taken={taken} />
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div>
                          <p className={`font-bold ${taken ? 'text-white/40' : ''}`}>{c.name}</p>
                          <p className="text-xs text-white/50">{c.note}</p>
                        </div>
                        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${taken ? 'bg-white/5 text-white/40' : active ? 'bg-lime-400 text-navy-900' : 'bg-lime-400/15 text-lime-200'}`}>
                          {taken ? 'Belegt' : active ? 'Gewählt' : 'Frei'}
                        </span>
                      </div>
                    </motion.button>
                  )
                })}
              </div>
              {slotGone && <p className="mt-4 rounded-xl bg-white/5 p-3 text-sm text-white/75">Diese Startzeit ist heute schon vorbei. Wähl eine spätere Zeit oder einen anderen Tag.</p>}
              {!slotGone && freeCount === 0 && <p className="mt-4 rounded-xl bg-white/5 p-3 text-sm text-white/75">Zu dieser Zeit ist alles belegt. Probier eine andere Startzeit oder die {type === 'indoor' ? 'Außenplätze' : 'Halle'}.</p>}
            </div>

            <div className="card flex flex-col gap-4 p-5 sm:p-7">
              <dl className="grid gap-2 text-[15px]">
                <div className="flex justify-between gap-4"><dt className="text-white/65">Court, {minutes} Min. · {peak ? 'Peak' : 'Off-Peak'}</dt><dd className="tabular-nums">{euro(courtPrice)}</dd></div>
                {rackets > 0 && <div className="flex justify-between gap-4"><dt className="text-white/65">{rackets} × Leihschläger</dt><dd className="tabular-nums">{euro(rackets * RACKET_RENT)}</dd></div>}
                {balls > 0 && <div className="flex justify-between gap-4"><dt className="text-white/65">{balls} × Bälle</dt><dd className="tabular-nums">{euro(balls * BALLS_PRICE)}</dd></div>}
              </dl>
              <div className="flex items-end justify-between gap-4 border-t border-white/10 pt-4">
                <div>
                  <p className="text-sm text-white/60">Gesamt</p>
                  <motion.p key={total} initial={{ opacity: 0.4, y: -4 }} animate={{ opacity: 1, y: 0 }} className="display text-5xl tabular-nums text-lime-400">{euro(total)}</motion.p>
                </div>
                <p className="text-right text-sm text-white/60">zu viert<br /><span className="font-bold text-white">{euro(Math.round((total / 4) * 100) / 100)} p. P.</span></p>
              </div>
              <button type="button" onClick={book} disabled={!chosen} className="btn-lime w-full py-4 text-base disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40">
                <CalendarCheck size={18} />{chosen ? `${chosenCourt?.name} reservieren` : 'Erst einen freien Court wählen'}
              </button>
              <p className="text-center text-xs text-white/45">Kostenlos stornierbar bis 24 Stunden vorher. Demo: Es wird nichts gebucht.</p>
            </div>
          </Reveal>
        </div>
      </div>

      <Modal open={!!done} onClose={() => setDone(null)} title="Buchung bestätigt">
        <AnimatePresence>
          {done && chosenCourt && (
            <div className="text-center">
              <motion.div initial={{ scale: 0.4, rotate: -90, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }} className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-full bg-lime-400 text-navy-900">
                <CalendarCheck size={36} />
              </motion.div>
              <h3 className="display text-4xl">Court ist reserviert.</h3>
              <p className="mt-3 text-white/70">{chosenCourt.name} am {date.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}, {slot}–{endTime(slot, minutes)} Uhr.</p>
              <div className="mt-6 rounded-2xl border border-dashed border-white/20 p-4">
                <p className="text-sm text-white/55">Buchungsnummer</p>
                <p className="display text-3xl tracking-wide text-lime-400">{done}</p>
                <p className="mt-2 text-sm text-white/60">{euro(total)} · zahlbar an der Bar oder in der App{rackets + balls > 0 ? ' · Leihequipment liegt bereit' : ''}</p>
              </div>
              <button className="btn-lime mt-6 w-full" onClick={() => setDone(null)}>Fertig</button>
            </div>
          )}
        </AnimatePresence>
      </Modal>
    </section>
  )
}
