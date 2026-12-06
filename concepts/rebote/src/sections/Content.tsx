import { Suspense, lazy, useState } from 'react'
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, Camera, Check, Clock, Rotate3d, Gauge, Layers, Repeat, Scale, ShoppingBag, Users } from 'lucide-react'
import { ACCESSORIES, COACHES, COURSES, COURSE_CATS, FEATURES, RACKETS, SHAPE_LABEL, STYLE_LABEL, type Course, type CourseCat, type PlayStyle, type Racket } from '../data'
import { Img, Modal, Photo, RacketArt, Reveal, SectionHead, canWebGL, euro } from '../ui'

const Racket3D = lazy(() => import('../three/Racket3D'))

/* ---------- Courts & Ausstattung ---------- */

export function Courts() {
  // Bento: erste Karte groß, Rest gemischt.
  const layout = ['lg:col-span-4 lg:row-span-2', 'lg:col-span-2', 'lg:col-span-2', 'lg:col-span-3', 'lg:col-span-3']
  return (
    <section id="courts" className="py-24 md:py-32" aria-labelledby="courts-h">
      <div className="wrap">
        <SectionHead id="courts-h" title={<>Gebaut für Padel.<br />Nicht umgebaut.</>} lead="Die Halle wurde für dieses Spiel geplant: Glas, Rasen, Licht und Höhe stimmen mit dem Regelwerk überein. Das merkst du ab dem ersten Ballwechsel." />
        <div className="grid grid-cols-[minmax(0,1fr)] auto-rows-[minmax(260px,auto)] gap-4 md:grid-cols-2 lg:grid-cols-6">
          {FEATURES.map((f, i) => (
            <Reveal key={f.id} delay={i * 0.06} className={`${layout[i]} ${i === 0 ? 'md:col-span-2' : ''}`}>
              <motion.article whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 300, damping: 24 }} className="group relative flex h-full min-h-[260px] flex-col justify-end overflow-hidden rounded-3xl border border-white/10 hover:shadow-glow">
                <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.06]">
                  <Img name={f.img} className="h-full w-full" />
                </div>
                <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(15,23,42,.96)_0%,rgba(15,23,42,.55)_45%,rgba(15,23,42,.1)_100%)]" />
                <div className={`relative p-6 ${i === 0 ? 'md:p-9' : ''}`}>
                  <p className={`display text-lime-400 ${i === 0 ? 'text-6xl md:text-7xl' : 'text-4xl'}`}>{f.stat}</p>
                  <h3 className={`mt-2 font-extrabold ${i === 0 ? 'text-3xl' : 'text-xl'}`}>{f.title}</h3>
                  <p className="mt-2 max-w-[46ch] text-[15px] leading-relaxed text-white/75">{f.text}</p>
                </div>
              </motion.article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- Academy ---------- */

export function Academy() {
  const [cat, setCat] = useState<CourseCat>('anfaenger')
  const [pick, setPick] = useState<Course | null>(null)
  const [sent, setSent] = useState(false)
  const close = () => {
    setPick(null)
    setTimeout(() => setSent(false), 300)
  }
  return (
    <section id="academy" className="relative border-y border-white/10 bg-navy-950 py-24 md:py-32" aria-labelledby="academy-h">
      <div className="wrap">
        <SectionHead id="academy-h" title={<>Academy, Amerikanos<br />und Firmen-Events.</>} lead="Vom ersten Aufschlag bis zum Club-Turnier. Alle Kurse finden in kleinen Gruppen statt, die Schläger stellen wir.">
        </SectionHead>

        <LayoutGroup>
          <div role="tablist" aria-label="Angebote" className="-mx-1 mb-8 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
            {COURSE_CATS.map((c) => (
              <button key={c.id} role="tab" aria-selected={cat === c.id} aria-controls="kurse" onClick={() => setCat(c.id)} className={`relative shrink-0 rounded-full px-5 py-2.5 text-[15px] font-bold transition-colors ${cat === c.id ? 'text-navy-900' : 'text-white/70 hover:text-white'}`}>
                {cat === c.id && <motion.span layoutId="tab" className="absolute inset-0 rounded-full bg-lime-400" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
                <span className="relative">{c.label}</span>
              </button>
            ))}
          </div>
        </LayoutGroup>

        <div id="kurse" role="tabpanel" className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
          <AnimatePresence mode="popLayout" initial={false}>
            {COURSES.filter((c) => c.cat === cat).map((c, i) => {
              const coach = COACHES[c.coach]
              return (
                <motion.article layout key={c.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.06 } }} exit={{ opacity: 0, y: -10 }} whileHover={{ y: -4 }} className="card flex flex-col p-6 transition-shadow hover:shadow-glow sm:p-7">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="display text-3xl leading-none">{c.title}</h3>
                    <p className="display shrink-0 text-2xl text-lime-400">{c.price}</p>
                  </div>
                  <p className="mt-3 text-[15px] leading-relaxed text-white/70">{c.text}</p>
                  <ul className="mt-5 grid gap-2 text-sm text-white/80">
                    <li className="flex items-center gap-2"><Clock size={16} className="text-lime-400" />{c.when}</li>
                    <li className="flex items-center gap-2"><Gauge size={16} className="text-lime-400" />{c.level}</li>
                    <li className="flex items-center gap-2"><Users size={16} className="text-lime-400" />{c.spots <= 5 ? `Noch ${c.spots} Plätze frei` : `Bis ${c.spots} Personen`}</li>
                  </ul>
                  <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-5">
                    <div className="flex items-center gap-3">
                      <Img name={coach.img} className="h-11 w-11 rounded-full" />
                      <div className="text-sm leading-tight"><p className="font-bold">{coach.name}</p><p className="text-white/55">{coach.role}</p></div>
                    </div>
                    <button className="btn-lime py-2.5" onClick={() => setPick(c)}>{c.cat === 'firmen' ? 'Anfragen' : 'Anmelden'}</button>
                  </div>
                </motion.article>
              )
            })}
          </AnimatePresence>
        </div>

        <div className="mt-16 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-3">
          {Object.values(COACHES).map((t, i) => (
            <Reveal key={t.name} delay={i * 0.07}>
              <article className="flex gap-4">
                <Img name={t.img} alt={`Porträt ${t.name}`} className="h-24 w-24 shrink-0 rounded-2xl" />
                <div>
                  <h3 className="font-extrabold">{t.name}</h3>
                  <p className="text-sm font-semibold text-lime-400">{t.role}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/65">{t.bio}</p>
                  <p className="mt-1 text-xs text-white/45">Spricht {t.langs}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>

      <Modal open={!!pick} onClose={close} title={pick ? `Anmeldung ${pick.title}` : 'Anmeldung'}>
        {pick && (
          <AnimatePresence mode="wait">
            {!sent ? (
              <motion.form key="f" exit={{ opacity: 0, x: -20 }} onSubmit={(e) => { e.preventDefault(); setSent(true) }} className="grid gap-4">
                <div>
                  <p className="text-sm font-semibold text-lime-400">{pick.cat === 'firmen' ? 'Anfrage' : 'Anmeldung'}</p>
                  <h3 className="display mt-1 pr-10 text-4xl leading-none">{pick.title}</h3>
                  <p className="mt-2 text-sm text-white/60">{pick.when} · {pick.price} · mit {COACHES[pick.coach].name}</p>
                </div>
                <label className="grid gap-1.5 text-sm font-semibold">Name<input required name="name" autoComplete="name" className="field" placeholder="Vor- und Nachname" /></label>
                <label className="grid gap-1.5 text-sm font-semibold">E-Mail<input required type="email" name="email" autoComplete="email" spellCheck={false} className="field" placeholder="du@beispiel.de" /></label>
                {pick.cat === 'firmen' ? (
                  <label className="grid gap-1.5 text-sm font-semibold">Anzahl Personen<input required type="number" min={8} max={60} name="personen" inputMode="numeric" className="field" placeholder="z. B. 16" /></label>
                ) : (
                  <label className="grid gap-1.5 text-sm font-semibold">Dein Level
                    <select name="level" className="field" defaultValue="0">
                      <option value="0">Noch nie gespielt</option>
                      <option value="1">Ein paar Mal gespielt (Level 1–2)</option>
                      <option value="2">Regelmäßig (Level 2–3)</option>
                      <option value="3">Turniererfahrung (Level 3+)</option>
                    </select>
                  </label>
                )}
                <button className="btn-lime mt-2 w-full py-3.5">{pick.cat === 'firmen' ? 'Anfrage senden' : 'Verbindlich anmelden'}</button>
                <p className="text-center text-xs text-white/45">Demo: Es werden keine Daten gesendet.</p>
              </motion.form>
            ) : (
              <motion.div key="ok" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="py-6 text-center">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 15 }} className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full bg-lime-400 text-navy-900"><Check size={30} /></motion.div>
                <h3 className="display text-4xl">{pick.cat === 'firmen' ? 'Anfrage ist da.' : 'Du bist dabei.'}</h3>
                <p className="mx-auto mt-3 max-w-[34ch] text-white/70">{pick.cat === 'firmen' ? `${COACHES[pick.coach].name} meldet sich innerhalb eines Werktags mit einem Vorschlag.` : `Die Bestätigung für „${pick.title}“ kommt per Mail. Schläger liegen am Court bereit.`}</p>
                <button className="btn-lime mt-6" onClick={close}>Fertig</button>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </Modal>
    </section>
  )
}

/* ---------- Pro-Shop ---------- */

const STYLE_HINT: Record<PlayStyle, string> = {
  power: 'Kopflastig, harter Kern. Viel Druck über Kopf.',
  kontrolle: 'Grifflastig, weicher Kern. Großer Sweetspot.',
  hybrid: 'Ausgewogen. Für alle, die beides wollen.',
}

export function Shop() {
  const [style, setStyle] = useState<PlayStyle | 'alle'>('alle')
  const [view, setView] = useState<Racket | null>(null)
  const reduce = useReducedMotion()
  const [can3d] = useState(canWebGL)
  const [mode, setMode] = useState<'3d' | 'foto'>('3d')
  const show3d = can3d && mode === '3d'
  const [reserved, setReserved] = useState<string[]>([])
  const list = RACKETS.filter((r) => style === 'alle' || r.style === style)
  return (
    <section id="shop" className="py-24 md:py-32" aria-labelledby="shop-h">
      <div className="wrap">
        <SectionHead id="shop-h" title={<>Pro-Shop.<br />Erst testen, dann kaufen.</>} lead="Jeder Schläger aus dem Shop liegt als Testschläger an der Bar. Spiel eine Stunde damit, und wenn er passt, rechnen wir die Testgebühr an.">
          <div role="radiogroup" aria-label="Spielertyp" className="flex flex-wrap gap-2">
            {(['alle', 'power', 'kontrolle', 'hybrid'] as const).map((s) => (
              <button key={s} role="radio" aria-checked={style === s} onClick={() => setStyle(s)} className={`chip ${style === s ? 'chip-on' : 'chip-off'}`}>
                {s === 'alle' ? 'Alle' : STYLE_LABEL[s]}
              </button>
            ))}
          </div>
        </SectionHead>
        {style !== 'alle' && <p className="-mt-6 mb-8 text-white/60">{STYLE_HINT[style]}</p>}

        <motion.div layout className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {list.map((r) => (
              <motion.button
                layout
                key={r.id}
                type="button"
                onClick={() => setView(r)}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                whileHover={{ y: -5 }}
                className="card group overflow-hidden text-left transition-shadow hover:shadow-glow"
                aria-label={`${r.name} ansehen`}
              >
                <div className="relative grid aspect-[3/4] place-items-center overflow-hidden bg-[radial-gradient(70%_70%_at_50%_40%,#22304F_0%,#0F172A_100%)]">
                  <Photo
                    name={`racket-${r.id}`}
                    alt={`Padelschläger ${r.name}`}
                    className="group-hover:scale-[1.05]"
                    fallback={
                      <motion.div className="h-[88%]" whileHover={{ rotate: -8, scale: 1.04 }} transition={{ type: 'spring', stiffness: 200, damping: 14 }}>
                        <RacketArt shape={r.shape} color={r.color} accent={r.accent} className="h-full w-auto drop-shadow-[0_24px_30px_rgba(0,0,0,.5)]" />
                      </motion.div>
                    }
                  />
                  {r.rent && <span className="absolute left-3 top-3 rounded-full bg-white/10 px-2.5 py-1 text-xs font-bold backdrop-blur">Auch zum Leihen</span>}
                </div>
                <div className="flex items-end justify-between gap-3 p-4 sm:p-5">
                  <div>
                    <p className="text-xs font-semibold text-white/55">{SHAPE_LABEL[r.shape]} · {STYLE_LABEL[r.style]}</p>
                    <h3 className="display mt-1 text-2xl leading-none sm:text-3xl">{r.name}</h3>
                  </div>
                  <p className="shrink-0 font-extrabold tabular-nums text-lime-400">{euro(r.price)}</p>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>

        <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
          {ACCESSORIES.map((a, i) => (
            <Reveal key={a.id} delay={i * 0.05}>
              <div className="card group flex h-full flex-col p-3 sm:p-4">
                <div className="relative grid aspect-[3/4] place-items-center overflow-hidden rounded-xl bg-[radial-gradient(70%_70%_at_50%_40%,#22304F_0%,#0F172A_100%)]">
                  <Photo name={`acc-${a.id}`} alt={a.name} className="group-hover:scale-[1.05]" fallback={<ShoppingBag size={28} className="text-lime-400" />} />
                </div>
                <p className="mt-4 font-extrabold">{a.name}</p>
                <p className="text-sm text-white/55">{a.detail}</p>
                <p className="mt-auto pt-2 font-bold tabular-nums">{a.price}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      <Modal open={!!view} onClose={() => setView(null)} title={view ? view.name : 'Schläger'} wide>
        {view && (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-6 sm:grid-cols-[minmax(0,.8fr)_minmax(0,1fr)] sm:items-center">
            <div className="relative grid h-80 place-items-center overflow-hidden rounded-2xl bg-[radial-gradient(70%_70%_at_50%_40%,#22304F_0%,#0B1222_100%)] sm:h-[420px]">
              {show3d ? (
                <Suspense fallback={<RacketArt shape={view.shape} color={view.color} accent={view.accent} className="h-[80%] w-auto opacity-60" />}>
                  <Racket3D key={view.id} shape={view.shape} color={view.color} accent={view.accent} />
                </Suspense>
              ) : (
                <Photo
                  name={`racket-${view.id}`}
                  alt={`Padelschläger ${view.name}`}
                  fit="contain"
                  fallback={
                    <motion.div initial={{ rotate: -20, y: 20, opacity: 0 }} animate={{ rotate: -6, y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 14 }} className="h-[86%]">
                      <RacketArt shape={view.shape} color={view.color} accent={view.accent} className="h-full w-auto drop-shadow-[0_30px_40px_rgba(0,0,0,.6)]" />
                    </motion.div>
                  }
                />
              )}
              {can3d && (
                <div className="absolute left-3 top-3 flex rounded-full border border-white/10 bg-navy-950/70 p-1 text-xs font-semibold backdrop-blur" role="group" aria-label="Ansicht">
                  {([['3d', '3D', Rotate3d], ['foto', 'Foto', Camera]] as const).map(([m, l, Icon]) => (
                    <button key={m} onClick={() => setMode(m)} aria-pressed={mode === m} className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors ${mode === m ? 'bg-lime-400 text-navy-950' : 'text-white/70 hover:text-white'}`}>
                      <Icon size={14} />{l}
                    </button>
                  ))}
                </div>
              )}
              {show3d && (
                <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-navy-950/60 px-3 py-1 text-xs text-white/60 backdrop-blur">
                  {reduce ? 'Ziehen zum Drehen' : 'Ziehen zum Drehen · dreht sich von allein'}
                </p>
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-lime-400">REBOTE · {STYLE_LABEL[view.style]}</p>
              <h3 className="display mt-1 text-5xl leading-none">{view.name}</h3>
              <p className="mt-3 text-white/70">{view.text}</p>
              <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                {[
                  [Layers, 'Form', SHAPE_LABEL[view.shape]],
                  [Scale, 'Gewicht', view.weight],
                  [Gauge, 'Balance', view.balance],
                  [Repeat, 'Kern', view.core],
                  [Layers, 'Oberfläche', view.face],
                  [Check, 'Leihen', view.rent ? 'Ja, 5 € pro Stunde' : 'Nur als Testschläger'],
                ].map(([Icon, k, v]) => {
                  const I = Icon as typeof Layers
                  return (
                    <div key={k as string} className="rounded-xl bg-white/5 p-3">
                      <dt className="flex items-center gap-1.5 text-white/55"><I size={14} />{k as string}</dt>
                      <dd className="mt-0.5 font-bold">{v as string}</dd>
                    </div>
                  )
                })}
              </dl>
              <div className="mt-6 flex items-center justify-between gap-4">
                <p className="display text-4xl text-lime-400">{euro(view.price)}</p>
                <button className="btn-lime" onClick={() => setReserved((x) => (x.includes(view.id) ? x : [...x, view.id]))} disabled={reserved.includes(view.id)}>
                  {reserved.includes(view.id) ? <><Check size={17} />An der Bar reserviert</> : 'Zum Testen reservieren'}
                </button>
              </div>
              <button onClick={() => setView(null)} className="btn-ghost mt-3 w-full"><ArrowLeft size={17} />Zurück zum Shop</button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  )
}
