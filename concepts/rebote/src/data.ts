// Alle Inhalte des fiktiven REBOTE Padel Club an einer Stelle.

export const IMG = (name: string) => `./img/${name}.webp`

export type CourtType = 'indoor' | 'outdoor'

export interface Court {
  id: number
  name: string
  type: CourtType
  note: string
}

export const COURTS: Court[] = [
  { id: 1, name: 'Center Court', type: 'indoor', note: 'Panorama-Glas, Tribüne' },
  { id: 2, name: 'Court 2', type: 'indoor', note: 'Panorama-Glas' },
  { id: 3, name: 'Court 3', type: 'indoor', note: 'Panorama-Glas' },
  { id: 4, name: 'Court 4', type: 'indoor', note: 'Panorama-Glas, Videoanalyse' },
  { id: 5, name: 'Terrasse 5', type: 'outdoor', note: 'Außenplatz, Flutlicht' },
  { id: 6, name: 'Terrasse 6', type: 'outdoor', note: 'Außenplatz, Flutlicht' },
]

/** Preis pro Court und Stunde. Peak: Mo–Fr ab 17 Uhr sowie Wochenende. */
export const HOURLY = {
  indoor: { peak: 48, off: 36 },
  outdoor: { peak: 36, off: 28 },
}
export const RACKET_RENT = 5
export const BALLS_PRICE = 6

export const SLOTS = ['07:00', '08:30', '10:00', '11:30', '13:00', '14:30', '16:00', '17:30', '19:00', '20:30', '22:00']

export const isPeak = (date: Date, slot: string) => {
  const day = date.getDay()
  const hour = parseInt(slot, 10)
  return day === 0 || day === 6 || hour >= 17
}

/** Belegung ist simuliert, aber stabil: gleiche Eingabe ergibt gleiches Ergebnis. */
export const isTaken = (date: Date, slot: string, court: number, minutes: number) => {
  const key = `${date.toDateString()}|${slot}|${court}|${minutes}`
  let h = 2166136261
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619)
  const peak = isPeak(date, slot)
  const r = ((h >>> 0) % 1000) / 1000
  return r < (peak ? 0.62 : 0.3)
}

export const FEATURES = [
  {
    id: 'glas',
    title: 'Panorama-Glas',
    text: '12 mm Sicherheitsglas ohne Pfosten in den Ecken. Der Ball springt sauber zurück, Zuschauer sehen jeden Ballwechsel.',
    stat: '12 mm',
    img: 'glass',
  },
  {
    id: 'rasen',
    title: 'Turnier-Kunstrasen',
    text: 'Texturierter Rasen mit feinem Quarzsand. Gleichmäßiger Absprung, gute Haftung beim Seitwärtsschritt und schonend für die Gelenke.',
    stat: '12 mm Flor',
    img: 'balls',
  },
  {
    id: 'licht',
    title: 'Blendfreies LED-Licht',
    text: 'Indirekt montierte Strahler mit 500 Lux über das ganze Feld. Kein Blick in die Lampe beim Lob, keine Schatten in den Ecken.',
    stat: '500 lx',
    img: 'hero',
  },
  {
    id: 'decke',
    title: 'Zehn Meter Deckenhöhe',
    text: 'Platz für hohe Lobs und Bandejas. Die Halle ist für Padel geplant, nicht nachträglich umgebaut.',
    stat: '10 m',
    img: 'action',
  },
  {
    id: 'aussen',
    title: 'Zwei Außenplätze',
    text: 'Von April bis Oktober unter freiem Himmel, mit Flutlicht bis 23 Uhr und direktem Blick von der Terrasse.',
    stat: '2 Courts',
    img: 'court-outdoor',
  },
]

export type CourseCat = 'anfaenger' | 'einzel' | 'turniere' | 'firmen'

export const COURSE_CATS: { id: CourseCat; label: string }[] = [
  { id: 'anfaenger', label: 'Anfänger-Kurse' },
  { id: 'einzel', label: 'Einzeltraining' },
  { id: 'turniere', label: 'Amerikanos & Turniere' },
  { id: 'firmen', label: 'Firmen-Events' },
]

export interface Course {
  id: string
  cat: CourseCat
  title: string
  text: string
  when: string
  level: string
  price: string
  spots: number
  coach: string
}

export const COURSES: Course[] = [
  { id: 'erste-schritte', cat: 'anfaenger', title: 'Erste Schritte', text: 'Regeln, Griff, Vorhand und Rückhand. Nach zwei Terminen spielst du dein erstes Match. Schläger und Bälle sind dabei.', when: 'Sa, 10:00 · 2 × 60 Min.', level: 'Ohne Vorkenntnisse', price: '39 €', spots: 3, coach: 'lea' },
  { id: 'grundkurs', cat: 'anfaenger', title: 'Grundkurs in vier Wochen', text: 'Volley, Lob und das Spiel mit der Glaswand. Kleine Gruppen mit maximal vier Personen pro Court.', when: 'Di, 18:00 · 4 × 90 Min.', level: 'Level 1–2', price: '129 €', spots: 2, coach: 'lea' },
  { id: 'einzel', cat: 'einzel', title: 'Einzeltraining', text: 'Eine Stunde nur für dich: Technik, Taktik oder gezielt an deiner Schwäche arbeiten. Termin nach Absprache.', when: 'Flexibel · 60 Min.', level: 'Alle Level', price: '69 €', spots: 6, coach: 'javier' },
  { id: 'video', cat: 'einzel', title: 'Videoanalyse', text: 'Wir filmen dein Match auf Court 4 und gehen es danach gemeinsam durch. Du bekommst die Clips mit Notizen aufs Handy.', when: 'Flexibel · 90 Min.', level: 'Ab Level 2', price: '89 €', spots: 4, coach: 'thomas' },
  { id: 'amerikano', cat: 'turniere', title: 'Amerikano am Freitag', text: 'Wechselnde Partner, kurze Matches, am Ende eine Rangliste und ein Getränk an der Bar. Ideal, um Leute kennenzulernen.', when: 'Fr, 19:00 · 2,5 Std.', level: 'Level 2–4', price: '19 € p. P.', spots: 5, coach: 'javier' },
  { id: 'mixed', cat: 'turniere', title: 'Mixed Night', text: 'Gemischte Teams, Musik und Flutlicht auf allen sechs Courts. Einmal im Monat.', when: 'Letzter Sa im Monat, 19:30', level: 'Alle Level', price: '22 € p. P.', spots: 8, coach: 'lea' },
  { id: 'team', cat: 'firmen', title: 'Team-Event', text: 'Kurze Einführung, kleines Turnier und danach Essen in der Lounge. Für 8 bis 24 Personen, auch ohne Vorkenntnisse.', when: 'Nach Absprache · 3 Std.', level: 'Ohne Vorkenntnisse', price: 'ab 49 € p. P.', spots: 24, coach: 'thomas' },
  { id: 'firmenturnier', cat: 'firmen', title: 'Firmen-Cup', text: 'Euer eigenes Turnier mit Spielplan, Schiedsrichter und Siegerehrung. Gerne mit eurem Logo auf Shirts und Bällen.', when: 'Nach Absprache · ganzer Tag', level: 'Alle Level', price: 'Auf Anfrage', spots: 48, coach: 'thomas' },
]

export const COACHES: Record<string, { name: string; role: string; bio: string; img: string; langs: string }> = {
  javier: { name: 'Javier Ortega', role: 'Head Coach', bio: 'Spielt Padel, seit er laufen kann, zwölf Jahre davon in Valencia. Trainiert Fortgeschrittene und die Club-Teams.', img: 'coach-1', langs: 'Spanisch, Englisch, Deutsch' },
  lea: { name: 'Lea Hoffmann', role: 'Academy', bio: 'Kam vom Tennis und weiß, was am Anfang schwerfällt. Leitet die Anfängerkurse und die Mixed Night.', img: 'coach-2', langs: 'Deutsch, Englisch' },
  thomas: { name: 'Thomas Wendt', role: 'Technik & Events', bio: 'Ehemaliger Squash-Trainer, heute zuständig für Videoanalyse und Firmen-Events.', img: 'coach-3', langs: 'Deutsch' },
}

export type PlayStyle = 'power' | 'kontrolle' | 'hybrid'
export type Shape = 'diamant' | 'tropfen' | 'rund'

export interface Racket {
  id: string
  name: string
  style: PlayStyle
  shape: Shape
  weight: string
  balance: string
  core: string
  face: string
  price: number
  color: string
  accent: string
  text: string
  rent: boolean
}

export const RACKETS: Racket[] = [
  { id: 'volt', name: 'Volt 26', style: 'power', shape: 'diamant', weight: '365 g', balance: 'Kopflastig', core: 'EVA hart', face: 'Carbon 12K', price: 289, color: '#0F172A', accent: '#A3E635', text: 'Für harte Smashes von der Netzkante. Verzeiht wenig, belohnt saubere Technik.', rent: false },
  { id: 'rayo', name: 'Rayo Pro', style: 'power', shape: 'diamant', weight: '370 g', balance: 'Kopflastig', core: 'EVA Multi-Layer', face: 'Carbon 18K', price: 319, color: '#1E40AF', accent: '#F8FAFC', text: 'Unser schwerster Schläger. Viel Wucht über Kopf, braucht einen kräftigen Arm.', rent: false },
  { id: 'muro', name: 'Muro Control', style: 'kontrolle', shape: 'rund', weight: '355 g', balance: 'Grifflastig', core: 'EVA weich', face: 'Carbon 3K', price: 219, color: '#F8FAFC', accent: '#1D4ED8', text: 'Großer Sweetspot, ruhiges Gefühl im Volley. Für alle, die lieber platzieren als prügeln.', rent: true },
  { id: 'libre', name: 'Libre Lite', style: 'kontrolle', shape: 'rund', weight: '345 g', balance: 'Grifflastig', core: 'Foam', face: 'Glasfaser', price: 129, color: '#D9F99D', accent: '#0F172A', text: 'Leicht und weich. Der Schläger, mit dem bei uns die meisten anfangen.', rent: true },
  { id: 'vidrio', name: 'Vidrio Hybrid', style: 'hybrid', shape: 'tropfen', weight: '360 g', balance: 'Mittig', core: 'EVA mittel', face: 'Carbon 12K', price: 249, color: '#334155', accent: '#A3E635', text: 'Allrounder für Spieler, die sich nicht festlegen wollen. Genug Druck, genug Gefühl.', rent: true },
  { id: 'bandeja', name: 'Bandeja 2.0', style: 'hybrid', shape: 'tropfen', weight: '358 g', balance: 'Mittig', core: 'EVA mittel', face: 'Carbon 3K', price: 199, color: '#84CC16', accent: '#0F172A', text: 'Benannt nach dem Schlag, für den er gebaut ist: kontrollierte Überkopfbälle aus der Defensive.', rent: false },
]

export const STYLE_LABEL: Record<PlayStyle, string> = { power: 'Power', kontrolle: 'Kontrolle', hybrid: 'Hybrid' }
export const SHAPE_LABEL: Record<Shape, string> = { diamant: 'Diamant', tropfen: 'Tropfen', rund: 'Rund' }

export const ACCESSORIES = [
  { id: 'baelle', name: 'Padelbälle', detail: 'Dose mit 3 Druckbällen', price: '6,90 €' },
  { id: 'grip', name: 'Overgrip', detail: '3er-Pack, rutschfest', price: '9,90 €' },
  { id: 'shirt', name: 'Club-Shirt', detail: 'Funktionsstoff, Navy', price: '39 €' },
  { id: 'bag', name: 'Racket-Bag', detail: 'Für 2 Schläger, mit Thermofach', price: '69 €' },
]

export const CLUB = [
  { id: 'lounge', title: 'Sportsbar', text: 'Kaffee am Morgen, Bowls am Mittag, Bier nach dem Match. Durch das große Fenster siehst du direkt auf Court 1 bis 4.', img: 'lounge' },
  { id: 'terrace', title: 'Terrasse', text: 'Sonne bis zum Abend und die Außenplätze im Blick. Im Sommer mit Grill am Wochenende.', img: 'terrace' },
  { id: 'spa', title: 'Umkleiden & Sauna', text: 'Großzügige Duschen, Schließfächer und eine kleine Sauna für die Beine nach dem Turnier.', img: 'spa' },
]

export const MATCHES = [
  { id: 'm1', day: 'Heute', time: '19:00', court: 'Court 3', level: '2,5–3,0', players: ['JO', 'KM', 'SF'], need: 1 },
  { id: 'm2', day: 'Heute', time: '20:30', court: 'Terrasse 5', level: '1,5–2,0', players: ['AL', 'TB'], need: 2 },
  { id: 'm3', day: 'Morgen', time: '07:00', court: 'Center Court', level: '3,5–4,0', players: ['RV', 'NP', 'MH'], need: 1 },
  { id: 'm4', day: 'Morgen', time: '18:30', court: 'Court 2', level: '2,0–2,5', players: ['CK'], need: 3 },
]

export const FAQ = [
  { q: 'Ich habe noch nie Padel gespielt. Wie fange ich an?', a: 'Am einfachsten mit „Erste Schritte“: zwei Termine à 60 Minuten, Schläger und Bälle sind dabei. Wer schon Tennis oder Squash spielt, kann auch direkt einen Court buchen und Leihschläger dazunehmen.' },
  { q: 'Wie viele Personen spielen auf einem Court?', a: 'Padel wird fast immer im Doppel gespielt, also zu viert. Der Preis gilt pro Court, ihr teilt ihn untereinander. Bei 48 € pro Stunde sind das 12 € pro Person.' },
  { q: 'Was sind die wichtigsten Regeln?', a: 'Aufschlag von unten, der Ball muss zuerst im Feld aufspringen und darf danach die Glaswand berühren. Gezählt wird wie beim Tennis. Den Rest erklären wir dir in fünf Minuten am Court.' },
  { q: 'Kann ich Schläger und Bälle leihen?', a: 'Ja. Ein Leihschläger kostet 5 €, eine Dose Bälle 6 €. Beides kannst du direkt bei der Buchung dazuwählen und an der Bar abholen.' },
  { q: 'Bis wann kann ich kostenlos stornieren?', a: 'Bis 24 Stunden vor Spielbeginn kostenlos in der App oder per Mail. Danach berechnen wir den vollen Preis, außer jemand übernimmt euren Court.' },
  { q: 'Welche Schuhe brauche ich?', a: 'Am besten Padel- oder Sandplatzschuhe mit Fischgrät-Sohle. Hallenschuhe gehen auch, Laufschuhe rutschen auf dem Sand.' },
]

export const PLANS = [
  {
    id: 'play',
    name: 'Pay & Play',
    text: 'Ohne Bindung buchen und spielen.',
    price: { peak: 48, off: 36 },
    unit: '€ pro Court · Stunde',
    perks: ['Buchung 7 Tage im Voraus', 'Leihschläger 5 €', 'Duschen und Umkleiden inklusive'],
    cta: 'Court buchen',
    highlight: false,
  },
  {
    id: 'ten',
    name: '10er-Karte',
    text: 'Zehn Court-Stunden zum Teilen. Ein Jahr gültig.',
    price: { peak: 430, off: 320 },
    unit: '€ für 10 Stunden',
    perks: ['Rund 10 % günstiger als einzeln', 'Mit Freunden teilbar', 'Eine Leihschläger-Stunde gratis'],
    cta: '10er-Karte kaufen',
    highlight: false,
  },
  {
    id: 'club',
    name: 'Club-Mitgliedschaft',
    text: 'Für alle, die mehrmals pro Woche auf dem Court stehen.',
    price: { peak: 36, off: 27 },
    unit: '€ pro Court · Stunde',
    fee: '59 € im Monat',
    perks: ['Courts 25 % günstiger', 'Buchung 14 Tage im Voraus', 'Amerikanos am Freitag inklusive', 'Eigener Spind und Handtuchservice'],
    cta: 'Mitglied werden',
    highlight: true,
  },
]

export const HOURS = [
  ['Montag – Freitag', '07:00 – 24:00'],
  ['Samstag, Sonntag', '08:00 – 23:00'],
  ['Feiertage', '09:00 – 22:00'],
]
