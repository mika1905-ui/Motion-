# Scrollwerk – Instagram-Setup

Alle Bilder liegen in diesem Ordner:
- `profilbild.png` – Profilbild (nur das Zeichen, damit es auch im kleinen Kreis gut lesbar ist)
- `highlights/` – Highlight-Cover (Projekte, Spots, Preise, Ablauf, Chatbot, Über mich, Karriere). Das Cover „Kunden“ nicht verwenden, solange es keine echten Kundenstimmen gibt.
- `stories-karriere/` – 4 Stories für das Highlight „Karriere“ (`python3 make_karriere.py` erzeugt sie neu aus den Stellen auf der Website)
- `posts-fertig/01 … 09` – die ersten 9 Beiträge als **Karussell** (mehrere Bilder + `caption.txt`), **in dieser Reihenfolge posten** (01 zuerst). Dann stehen oben im Profil VÉSTIER, Beschte und VOLTIX.
- `stories/` – fertige Stories für **alle 7 Highlights** (Bilder + Spot-Videos), `python3 make_stories.py` erzeugt sie neu
- `reel-cover.png` – Titelbild für den TikTok-/Reel-Spot
- `vorschau/profil-vorschau.png` – so sieht das Profil am Ende ungefähr aus

---

## 1. Profil einrichten

**Kontotyp:** Einstellungen → Kontotyp und Tools → **Professionelles Konto** → **Unternehmen**
(Dann bekommst du Statistiken, Kontakt-Buttons und kannst Beiträge bewerben.)

**Benutzername** (Verfügbarkeit bitte in der App prüfen, in dieser Reihenfolge):
1. `@scrollwerk`
2. `@scrollwerk.studio`
3. `@scrollwerk.de`
4. `@scrollwerk.bielefeld`

**Name** (wird in der Suche mitgefunden – deshalb die Stichwörter mit rein, max. 64 Zeichen):
```
Scrollwerk | Webdesign für KMU
```

**Kategorie:** `Webdesigner` (Alternative: `Werbeagentur`)

**Bio** (max. 150 Zeichen):
```
💻 Websites, die KMU Anfragen bringen
🏢 Für jede Branche
📍 Bielefeld · deutschlandweit
💸 Festpreis · im Paket günstiger
👇 Gratis-Check
```

Kürzere Alternative:
```
Webdesign aus Bielefeld – Websites, die Anfragen bringen.
📍 Bielefeld · deutschlandweit
👇 Gratis-Check
```

**Link:** `https://scrollwerk.de`


**Kontakt-Buttons:** WhatsApp (+49 162 1921155), E-Mail sobald vorhanden, „Termin buchen“ erst mit Kalender-Link. Adresse nur anzeigen, wenn du Kunden vor Ort empfängst.

**Highlights** (Story posten → als Highlight speichern → Cover = Bild aus `highlights/`):

| Highlight | Cover | Stories (Ordner `stories/…`) | Link-Sticker |
|---|---|---|---|
| Projekte | projekte.png | `projekte/` – VÉSTIER, Beschte, LINDENHOF, AURÈNE, VOLTIX | jeweils Live-Seite des Projekts |
| Spots | spots.png | Scrollwerk-Reel (`spots/final/scrollwerk-reel-1-song.mp4`) + Website-Demos Handy/Tablet/Desktop | → `scrollwerk.de` |
| Preise | preise.png | `preise/` – Preisliste + Branchen-Pakete | Story 2 → `scrollwerk.de/pakete.html` |
| Ablauf | ablauf.png | `ablauf/` – 4 Schritte | → `scrollwerk.de/kontakt.html#termin` |
| Chatbot | chatbot.png | `chatbot/` – Chatbot + „Frag meinen Assistenten“ | Story 2 → Startseite (Chat unten rechts) |
| Über mich | ueber-mich.png | `ueber-mich/` – Foto + Warum | Story 2 → `scrollwerk.de/kontakt.html#termin` |
| Karriere | karriere.png | `karriere/` – 2 Stellen + Bewerbung | Story 4 → `scrollwerk.de/karriere.html` |

Alle Links laufen über deine Domain `scrollwerk.de`.

---

## 2. Die ersten 9 Beiträge – Captions

Die fertigen Captions stehen jeweils in `posts-fertig/<Post>/caption.txt` – einfach kopieren. Reihenfolge: 01 Vorstellung, 02 Preise, 03 Ablauf, 04 AURÈNE, 05 LINDENHOF, 06 Chatbot, 07 VOLTIX, 08 Beschte, 09 VÉSTIER.

## 4. Die ersten 2 Wochen

| Tag | Feed | Story |
|---|---|---|
| 1 | 01, 02, 03 posten | „Neu hier“ + Umfrage |
| 2 | Reel (TikTok-Spot) | Spot teilen + Link-Sticker |
| 4 | 04 AURÈNE | Behind the Scenes vom Shop |
| 6 | 05 LINDENHOF | Bildschirmaufnahme: durch das Haus scrollen |
| 8 | 06 Chatbot | Bildschirmaufnahme Chatbot |
| 10 | 07 VOLTIX | 3D-Dose in Aktion (Bildschirmaufnahme) |
| 12 | 08 Beschte | „So findet dich der Kunde bei Google“ |
| 14 | 09 VÉSTIER | Erstgespräch-Aktion: „3 Plätze zum Startpreis“ |

**Content-Ideen für danach:** Vorher/Nachher von echten Webseiten (mit Erlaubnis), „Website in 60 Sekunden bewerten“, Preis-Mythen, Tipps für Google-Profil, Zeitraffer beim Bauen, Kundenstimmen.

---

## 5. Rechtliches (wichtig in Deutschland)

- **Impressum** muss vom Profil aus mit 2 Klicks erreichbar sein → im Link-Ziel (Portfolio-Footer) ist das Impressum verlinkt. ✅ Es braucht aber noch deine **echten Daten** (Name, Anschrift, E-Mail).
- Keine echten Marken in Konzepten – nur fiktive Marken, klar als Konzept gekennzeichnet.
- Kundenbewertungen nur mit Einverständnis und echt.
- Musik: Nur Sounds aus der App-Bibliothek oder den eigenen Sound aus dem Spot verwenden (der ist selbst erzeugt und lizenzfrei).


## Highlight „Karriere“

1. Die 4 Bilder aus `stories-karriere/` nacheinander als Story posten.
2. Auf **Story 4** einen **Link-Sticker** in den markierten Rahmen setzen: Link zur Karriere-Seite (`scrollwerk.de/karriere.html`), Sticker-Text „Jetzt bewerben“.
3. Optional auf Story 1 eine **Umfrage** („Kennst du jemanden?“ – Ja / Ich bin's) für mehr Reichweite.
4. Alle 4 Stories als Highlight **„Karriere“** speichern, Cover: `highlights/karriere.png`.
5. Neue oder geänderte Stellen? In `portfolio/data.js` (JOBS) ändern, `python3 make_karriere.py` ausführen – Website und Stories sind wieder gleich.

**Story-Text zum Teilen (optional):**
Scrollwerk wächst 🚀 Ich suche Leute für Vertrieb und Foto/Video – freiberuflich, flexibel, perfekt neben dem Studium. Alle Infos im Highlight „Karriere“ 💼
