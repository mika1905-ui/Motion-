/* Inhalte der Seite: Branchen, Projekte, Preise, Stellen, Team, FAQ.
   Neue Projekte einfach unten in PROJECTS ergänzen – der Branchenfilter
   zeigt leere Branchen automatisch als "Demnächst verfügbar". */

window.BRANCHEN = [
  { id: 'tech', name: 'Tech & Elektronik', icon: '◇', color: '#ff8a3d' },
  { id: 'food', name: 'Food & Getränke', icon: '◉', color: '#FF9F1C' },
  { id: 'lifestyle', name: 'Lifestyle & Konsumgüter', icon: '✦', color: '#4aa8ff' },
  { id: 'gesundheit', name: 'Gesundheit & Praxen', icon: '✚', color: '#3ecfa0' },
  { id: 'immobilien', name: 'Immobilien', icon: '▲', color: '#c9a76b' },
  { id: 'gastro', name: 'Gastronomie & Nightlife', icon: '☾', color: '#ff2d55' },
  { id: 'mode', name: 'Mode & Beauty', icon: '❖', color: '#e8a0c8' },
  { id: 'sport', name: 'Sport & Fitness', icon: '◆', color: '#ffb800' },
  { id: 'handwerk', name: 'Handwerk & Lokales', icon: '■', color: '#9aa0a6' },
];

window.PROJECTS = [
  { id: 'vestier', brief: 'Ein Makler im Luxussegment soll so hochwertig wirken wie seine Objekte – und vertrauliche Off-Market-Angebote nur gezielt zeigen.', why: ["Viel Weißraum und große Fotos statt Textblöcke – das Objekt steht im Mittelpunkt.", "Der Off-Market-Bereich ist bewusst gesperrt: Exklusivität wird zum Grund für die Anfrage.", "Das Anfrageformular bietet drei klare Wege: kaufen, verkaufen, Off-Market."], kind: 'web', branche: 'immobilien', title: 'VÉSTIER', sub: 'Private Estates · Luxus-Immobilien', color: '#b89b6a', featured: true,
    live: 'projekte/vestier/', images: ['img/vestier-1.webp', 'img/vestier-2.webp', 'img/vestier-3.webp'], mobile: 'img/vestier-mobile.webp',
    text: 'Edle Makler-Website im Apple-Stil: Hero mit Parallax, Objekt des Monats mit Scroll-Zoom, filterbarer Bestand mit Exposé-Ansicht, verschlüsseltes Off-Market-Portfolio, Team, Karriere, FAQ und Anfrageformular mit Kaufen/Verkaufen/Off-Market.',
    tags: ['Immobilien', 'Scroll-Animation', 'Objektfilter', 'Exposé-Ansicht'], note: 'Konzeptprojekt mit fiktiver Marke.' },
  { id: 'lindenhof', brief: 'Ein Neubau, den es noch nicht gibt, soll sich wie eine Besichtigung anfühlen – damit Interessenten früh anfragen.', why: ["Eine Scroll-Story vom Haus bis zur Dachterrasse ersetzt die klassische Bildergalerie.", "Wohnungsliste mit Filter und Markierung im Gebäudebild: Man sieht sofort, wo die Wohnung liegt.", "Die Exposé-Anfrage sitzt direkt an jeder Wohnung – kein langes Kontaktformular."], kind: 'web', branche: 'immobilien', title: 'LINDENHOF', sub: 'Neubau-Projekt · Wohnen am Johannisberg', color: '#9a7446', featured: true,
    live: 'projekte/lindenhof/', images: ['img/lindenhof-1.webp', 'img/lindenhof-2.webp', 'img/lindenhof-3.webp'], mobile: 'img/lindenhof-mobile.webp',
    text: 'Vermarktungsseite für ein Neubau-Projekt: Beim Scrollen geht man vom Haus über Lage und Fassade durch Wohnzimmer, Küche, Schlafzimmer und Bad bis auf die Dachterrasse – jedes Bild zoomt langsam und blendet weich ins nächste. Dazu Wohnungsliste mit Filter, Markierung im Gebäudebild und Exposé-Anfrage.',
    tags: ['Konzept', 'Scroll-Story', 'Wohnungsfilter', 'Exposé-Anfrage'], note: 'Konzeptprojekt mit fiktivem Bauvorhaben. Visualisierungen KI-generiert.' },
  { id: 'beschte', brief: 'Ein Elektro-Meisterbetrieb soll schneller Aufträge und Bewerbungen bekommen – ohne dass jemand lange suchen muss.', why: ["Notdienst und Telefonnummer stehen ganz oben, weil Handwerkskunden oft in Eile sind.", "Bewerbung in zwei Minuten ohne Anschreiben – das senkt die Hürde für Fachkräfte.", "Der Chat-Assistent nimmt Anfragen Schritt für Schritt auf, auch nach Feierabend."], kind: 'web', branche: 'handwerk', title: 'Elektrotechnik Beschte', sub: 'Elektro-Meisterbetrieb · Website & Chatbot', color: '#FFC93C', featured: true,
    live: 'projekte/beschte/', images: ['img/beschte-1.webp', 'img/beschte-2.webp', 'img/beschte-3.webp'], mobile: 'img/beschte-mobile.webp',
    text: 'Website-Konzept für einen Elektro-Meisterbetrieb: 24/7-Notdienst prominent, neun Leistungsbereiche von Photovoltaik bis Wallbox, Karriere mit Stellen und 2-Minuten-Bewerbung, FAQ, Anfrageformular und Chat-Assistent „Volti“, der Anfragen Schritt für Schritt aufnimmt.',
    tags: ['Konzept', 'Handwerk', 'Chatbot', 'Karriere & Bewerbung'], note: 'Konzeptprojekt – nicht im Auftrag eines Betriebs entstanden. Kontaktdaten sind Platzhalter.' },
  { id: 'lamome', brief: 'Ein Strandrestaurant soll schon online nach Sonne, Meer und Reservierung aussehen – auch für internationale Gäste.', why: ["Ein Tagesverlauf zum Wischen zeigt Mittag, Sonnenuntergang und Abend.", "Die komplette Karte mit Kategorie-Leiste – Gäste finden schnell, was sie suchen.", "Französisch und Englisch auf Knopfdruck für Gäste aus dem Ausland."], kind: 'web', branche: 'gastro', title: 'La Môme Plage', sub: 'Strandrestaurant · Cannes, La Croisette', color: '#d4633e', featured: true,
    live: 'projekte/la-mome-plage/', images: ['img/lamome-1.webp', 'img/lamome-2.webp', 'img/lamome-3.webp'], mobile: 'img/lamome-mobile.webp',
    text: 'Website-Konzept für ein Strandrestaurant an der Croisette: Golden-Hour-Look in Creme und Terrakotta, Tagesverlauf zum Wischen, die komplette Saisonkarte mit Kategorie-Leiste, Midô-Sushi, Reservierungsanfrage und Französisch/Englisch auf Knopfdruck.',
    tags: ['Konzept', 'Gastronomie', 'Zweisprachig', 'Reservierung'], note: 'Unbeauftragtes Konzept (Spec-Arbeit) – keine Verbindung zu La Môme Plage. Name, Marke und Fotos gehören ihren Inhabern.' },
  { id: 'speisekarte', brief: 'Eine Speisekarte, die sich ohne Neudruck ändern lässt und Gästen am Tisch sofort hilft.', why: ["Handy zuerst: große Tippflächen und Kategorien zum Wischen.", "Vegan-, Vegetarisch- und Allergen-Filter ersparen Rückfragen beim Service.", "„Jetzt geöffnet“ und Zweisprachigkeit für Laufkundschaft und Touristen."], kind: 'web', branche: 'gastro', title: 'Café Weidenhof', sub: 'Digitale Speisekarte mit QR-Code', color: '#b4532a',
    live: 'projekte/speisekarte/', images: ['img/speisekarte-1.webp', 'img/speisekarte-3.webp', 'img/speisekarte-2.webp'], mobile: 'img/speisekarte-mobile.webp',
    text: 'QR-Code auf den Tisch, Gäste scannen – fertig. Kategorien zum Wischen, Suche, Vegan- und Vegetarisch-Filter, Allergene, „Jetzt geöffnet“ nach Uhrzeit und Deutsch/Englisch auf Knopfdruck. Preise ändern ohne Neudruck.',
    tags: ['QR-Code', 'Mobil zuerst', 'Zweisprachig'], note: 'Demo mit fiktivem Café.' },
  { id: 'redbull', brief: 'Zeigen, wie eine 3D-Produktseite ein bekanntes Produkt erlebbar macht – als freie Spec-Arbeit.', why: ["Die Dose reagiert aufs Scrollen: drehen, öffnen, Tropfen – das Produkt erzählt die Geschichte.", "Der Sortenwechsel ändert Farbe und Stimmung der ganzen Seite.", "Der 24er-Tray füllt sich Dose für Dose – Mengen werden greifbar."], kind: 'web', branche: 'food', title: 'Red Bull', sub: '3D-Produktseite · Spec-Arbeit', color: '#3d6bff', featured: true,
    live: 'projekte/redbull/', images: ['img/redbull-3.webp', 'img/redbull-2.webp', 'img/redbull-1.webp'], mobile: 'img/redbull-mobile.webp',
    text: 'Eine Dose, die man anfassen will: originale Slim-Can-Form in 3D, neun Sorten von Original über Zero bis zu den sieben Editions. Die Dose dreht sich beim Scrollen, öffnet die Lasche und versprüht Tropfen – und ein 24er Tray füllt sich Dose für Dose, in jeder Sorte.',
    tags: ['Three.js', '3D-Tray', 'Markenwechsel'], note: 'Unbeauftragte Spec-Arbeit, keine Verbindung zu Red Bull. Marken und Produktabbildungen gehören der Red Bull GmbH.' },
  { id: 'katerkit', brief: 'Ein augenzwinkerndes Produkt braucht einen Shop mit eigener Persönlichkeit – und einfache Bestellwege.', why: ["Eine eigene Marke mit Humor statt eines austauschbaren Shop-Templates.", "Der Hochzeits-Konfigurator berechnet Menge und Rabatt automatisch.", "Ein Produktvergleich hilft bei der Entscheidung zwischen den Kits."], kind: 'web', branche: 'lifestyle', title: 'Kater Kit', sub: 'Online-Shop · Hangover-Kits', color: '#D7FF3D', featured: true,
    live: 'projekte/kater-kit/', images: ['img/katerkit-1.webp', 'img/katerkit-2.webp', 'img/katerkit-3.webp'], mobile: 'img/katerkit-mobile.webp',
    text: 'Frecher Shop für „den Morgen danach“: Kategorien-Filter, Warenkorb, Hochzeits-Konfigurator mit Gästeanzahl und Mengenrabatt, Produktvergleich, eigenes Logo und Markenauftritt. Produktfotos im einheitlichen Studio-Look.',
    tags: ['Online-Shop', 'Warenkorb', 'Konfigurator', 'Branding'], note: 'Konzeptprojekt mit fiktiver Marke.' },
  { id: 'aurene', brief: 'Parfum lässt sich online nicht riechen – also muss die Seite die Stimmung transportieren.', why: ["Jeder Duft hat eine eigene Bildwelt und Farbe, die beim Wechsel weich überblendet.", "Kopf-, Herz- und Basisnote als Foto-Story erklären den Duft ohne Fachsprache.", "Duftfinder und Discovery-Set senken die Hürde für den ersten Kauf."], kind: 'web', branche: 'mode', title: 'AURÈNE', sub: 'Maison de Parfum · Online-Shop', color: '#c8a46a', featured: true,
    live: 'projekte/aurene/', images: ['img/aurene-1.webp', 'img/aurene-2.webp', 'img/aurene-3.webp'], mobile: 'img/aurene-mobile.webp',
    text: 'Luxuriöser Parfum-Shop im Kampagnen-Look: Jeder Duft hat sein eigenes Bild, das beim Wechsel weich überblendet. Beim Scrollen wandern Kopf-, Herz- und Basisnote als Foto-Story vorbei, dazu Duftfinder, Discovery-Set, Geschenkservice und Warenkorb.',
    tags: ['Online-Shop', 'Foto-Story', 'Duftfinder', 'Scroll-Animation'], note: 'Konzeptprojekt mit fiktiver Marke. Kampagnenbilder KI-generiert.' },
  { id: 'scrollwerk', brief: 'Ein eigener Clip, der in den ersten zwei Sekunden hängen bleibt und zeigt, was eine moderne Website ausmacht.', why: ["Der Hook zeigt ein Problem, das jeder kennt: die nicht angepasste Seite am Handy.", "Schnitte exakt auf den Beat, Texte in der sicheren Zone von TikTok und Reels.", "Das Ende führt zu einem klaren nächsten Schritt: dem Gratis-Check."], kind: 'spot', branche: 'tech', title: 'Scrollwerk', sub: 'Eigenwerbung für TikTok & Reels', format: '9:16 · 18 s',
    video: 'video/scrollwerk-reel.mp4?v=2', poster: 'img/spots/scrollwerk-reel.webp', color: '#6A3BFF',
    text: 'Der eigene Werbeclip für TikTok und Reels: Hook mit einer typischen, nicht angepassten Makler-Seite, dann der Wechsel zum modernen Neubau-Auftritt, Zahlen im Vergleich und der Aufruf zum Gratis-Check – jeder Schnitt auf den Beat.',
    tags: ['Hook in 2 s', 'Screen-Recording', 'Beat-Schnitt', 'Hochformat'], note: 'Eigenes Projekt – Werbung für Scrollwerk selbst.' },
  { id: 'schwarzstich', brief: 'Ein Tattoo-Studio soll online genauso eigen wirken wie seine Arbeiten – und Anfragen mit Ideen bekommen.', why: ["Blackletter-Branding und eine dunkle Farbwelt passen zur Szene statt zum Standard-Look.", "Das Stil-Band von Fineline bis Japanese zeigt die Bandbreite auf einen Blick.", "Terminanfrage mit Ideen-Upload: Das Studio bekommt direkt alle Infos."], kind: 'web', branche: 'mode', title: 'Schwarzstich', sub: 'Tattoo-Studio · Website', color: '#e0261b', featured: true,
    live: 'projekte/schwarzstich/', images: ['img/schwarzstich-1.webp', 'img/schwarzstich-2.webp', 'img/schwarzstich-3.webp'], mobile: 'img/schwarzstich-mobile.webp',
    text: 'Düstere, kraftvolle Website für ein Tattoo-Atelier: Blackletter-Branding, laufendes Stil-Band (Fineline bis Japanese), Bereiche für Stile, Arbeiten und Team sowie ein direkter Weg zur Terminanfrage mit Ideen-Upload.',
    tags: ['Branding', 'Galerie', 'Terminanfrage', 'Responsive'], note: 'Konzeptprojekt mit fiktiver Marke.' },
  { id: 'lumyx', brief: 'Ein Software-Produkt für Arztpraxen muss Vertrauen schaffen und den Nutzen sofort zeigen.', why: ["Ruhige, klinisch saubere Gestaltung statt Tech-Effekten – passend für Praxen.", "Eine funktionierende Telefon-Demo: Man hört, was das Produkt macht.", "Der Ersparnis-Rechner übersetzt Funktionen in Zeit und Geld."], kind: 'web', branche: 'gesundheit', title: 'Lumyx', sub: 'SaaS-Website · KI-Praxistelefon', color: '#3ecfa0', light: true, featured: true,
    live: 'projekte/lumyx/', images: ['img/lumyx-1.webp', 'img/lumyx-2.webp', 'img/lumyx-3.webp'], mobile: 'img/lumyx-mobile.webp',
    text: 'Ruhig, klinisch sauber, vertrauenswürdig: dezentes 3D-Linienband, funktionierende Telefon-Demo mit Sprachausgabe, Praxis-Dashboard, Ersparnis-Rechner und Preis-Umschalter.',
    tags: ['Interaktive Demo', 'Preisrechner', 'B2B'], note: 'Konzeptprojekt mit fiktiver Marke.' },
  { id: 'assistent', brief: 'Besucher sollen Antworten bekommen, ohne zu suchen – und direkt auf der passenden Seite landen.', why: ["Antworten aus den echten Inhalten der Website, mit Preisen und Links.", "Vorschlags-Chips für die häufigsten Fragen – niemand muss tippen.", "Läuft im Browser ohne Datenweitergabe und ohne laufende Kosten."], kind: 'bot', branche: 'tech', title: 'Website-Assistent', sub: 'FAQ-Chatbot · Live auf dieser Seite', color: '#6A3BFF', featured: true,
    live: '#chat', images: ['img/chatbot-v3-1.webp', 'img/chatbot-v3-2.webp'], mobile: 'img/chatbot-v3-mobile.webp', ring: 'img/chatbot-v3-panel.webp',
    text: 'Der Chat unten rechts: kennt alle Leistungen, Preise, Projekte und Abläufe dieser Website, gibt Schritt-für-Schritt-Anleitungen und leitet Besucher direkt zur richtigen Seite oder ins Formular. Läuft komplett im Browser – ohne laufende Kosten. So etwas baue ich auch für deine Website.',
    tags: ['FAQ-Chatbot', 'Navigation', 'Anleitungen', 'Datenschutzfreundlich'], note: 'Eigenes Projekt – direkt hier live testen.' },
  { id: 'kryo', brief: 'Ein Produkt aus dem Plastikregal soll so hochwertig wirken wie ein Tech-Launch.', why: ["Eine 3D-Dose, die sich öffnet – das Produkt wird zum Erlebnis.", "Jede Sorte hat eine eigene Farbe und Stärke-Skala für die schnelle Orientierung.", "Die Altersabfrage steht vor dem Shop, weil das Produkt erst ab 18 ist."], kind: 'web', branche: 'lifestyle', title: 'KRYO', sub: '3D-Shop · Nicotine Pouches', color: '#4aa8ff',
    live: 'projekte/kryo/', images: ['img/kryo-1.webp', 'img/kryo-2.webp', 'img/kryo-3.webp'], mobile: 'img/kryo-mobile.webp',
    text: 'Apple-Look für ein Produkt aus dem Plastikregal: Der Deckel hebt sich, 20 Pouches fliegen heraus, jede Sorte hat eigene Farbe. Dazu Stärke-Skala, Bundles, Warenkorb und Altersabfrage.',
    tags: ['Three.js', 'Warenkorb', '18+-Gate'], note: 'Konzeptprojekt mit fiktiver Marke.' },
];

window.PRICES = {
  spots: { label: 'Video & Spots', items: [
    { name: 'Social Spot', price: 249, unit: '', text: 'Ein kurzer Clip für TikTok, Reels oder Anzeigen – mit Hingucker am Anfang, Text und eigenem Sound.', list: ['10–20 Sekunden', '9:16', '2 Korrekturrunden'] },
    { name: 'Produkt-Spot', price: 449, unit: '', badge: 'Beliebt', text: 'Dein Produkt groß in Szene gesetzt: freigestellt, gut ausgeleuchtet, mit Kamerafahrt.', list: ['Bis 20 Sekunden', '9:16 + 16:9', 'Freisteller & Retusche', '2 Korrekturrunden'] },
    { name: 'Erklärvideo', price: 690, unit: '', text: 'Animiertes Video, das dein Angebot in 60 Sekunden verständlich macht – für Website, Social Media und Präsentationen.', list: ['Bis 60 Sekunden', 'Skript & Storyboard', 'Animation & Sound', 'Sprecher optional'] },
    { name: 'Produktvideo', price: 890, unit: '', text: 'Dein Produkt in 3D oder im Studio-Look: drehen, zoomen, Details zeigen – für Shop, Ads und Messe.', list: ['20–40 Sekunden', '3D oder Foto-Studio', 'Quer- und Hochformat', '2 Korrekturrunden'] },
    { name: 'Reel-Abo', price: 690, unit: '/ Monat', text: 'Vier neue Clips pro Monat, einer pro Woche, alle im gleichen Stil. Passt gut zu Gastro, Clubs und lokalen Läden.', list: ['4 Spots pro Monat', 'Planung inklusive', 'Monatlich kündbar'] },
    { name: 'Kampagne', price: 990, unit: '', text: 'Fünf zusammengehörige Clips für eine Eröffnung, einen Launch oder eine Aktion.', list: ['5 Spots', 'Alle Formate', 'Untertitel', 'Thumbnail-Set'] },
  ]},
  web: { label: 'Webseiten', items: [
    { name: 'Onepager', price: 690, unit: '', text: 'Eine einzige, gut aufgebaute Seite mit allem, was Kunden wissen müssen – perfekt für den Start.', list: ['1 Seite, mehrere Bereiche', 'Kontaktformular', 'Für Handy & Desktop', 'Hosting-Setup'] },
    { name: 'Website', price: 1290, unit: '', badge: 'Beliebt', text: 'Firmen-Website mit mehreren Unterseiten, individuell programmiert und schnell geladen.', list: ['Bis 5 Seiten', 'Handy, Tablet & Desktop', 'Kontaktformular', 'SEO-Basics', 'Impressum & Datenschutz eingebunden'] },
    { name: '3D-Website', price: 1990, unit: '', text: 'Markenseite mit 3D-Szene, die sich beim Scrollen bewegt – für Produkte, die auffallen sollen.', list: ['Bis 5 Bereiche', '3D-Szene', 'Kontaktformular', 'SEO-Basics'] },
    { name: 'Online-Shop', price: 2490, unit: '', text: 'Shop mit sicherer Zahlung (Karte, PayPal, Apple Pay) über Stripe oder Shopify.', list: ['Produktseiten', 'Warenkorb & Checkout', 'Rechtstexte-Einbindung', 'Einweisung'] },
  ]},
  marke: { label: 'Logo & Branding', items: [
    { name: 'Logo', price: 290, unit: '', text: 'Ein eigenständiges Logo, das klein und groß funktioniert – auf Schild, Website und Instagram.', list: ['3 Entwürfe', '2 Korrekturrunden', 'Hell- & Dunkel-Version', 'SVG, PNG, PDF'] },
    { name: 'Branding-Paket', price: 690, unit: '', badge: 'Beliebt', text: 'Logo, Farben, Schriften und Vorlagen als Gesamtpaket – für einen einheitlichen Auftritt.', list: ['Logo + Bildzeichen', 'Farben & Schriften', 'Visitenkarte & Briefpapier', 'Brand-Guide als PDF'] },
    { name: 'Social-Media-Kit', price: 190, unit: '', text: 'Profilbild, Highlight-Cover und Post-Vorlagen im eigenen Look – startklar für Instagram & TikTok.', list: ['Profilbild & Bio-Text', '7 Highlight-Cover', '9 Post-Vorlagen', 'Reel-Cover'] },
  ]},
  social: { label: 'Social Media', items: [
    { name: 'Social Starter', price: 390, unit: '/ Monat', text: 'Feste Beiträge und Reels jeden Monat – ich plane, gestalte und poste, du gibst frei.', list: ['8 Beiträge / Monat', '2 Reels / Monat', 'Redaktionsplan', 'Texte & Hashtags'] },
    { name: 'Social Pro', price: 790, unit: '/ Monat', badge: 'Empfohlen', text: 'Rundum-Betreuung für Instagram und TikTok, inklusive Stories, Antworten auf Kommentare und Auswertung.', list: ['12 Beiträge / Monat', '4 Reels / Monat', 'Stories & Kommentare', 'Monatliche Auswertung'] },
    { name: 'Profil-Setup', price: 149, unit: '', text: 'Einmalig: Profil einrichten oder aufräumen – Bio, Highlights, Link und Kontakt-Buttons.', list: ['Profil & Bio', 'Highlights', 'Link & Buttons', 'Posting-Plan für 2 Wochen'] },
  ]},
  chatbots: { label: 'Chatbots & Tools', items: [
    { name: 'FAQ-Chatbot', price: 390, unit: '', badge: 'Einstieg', text: 'Ein Assistent für deine Website, der Fragen zu Leistungen, Preisen und Öffnungszeiten beantwortet und Besucher weiterleitet.', list: ['Bis 50 Fragen & Antworten', 'In deinem Design', 'Leitet zu Seiten & Formular', 'Keine laufenden Kosten'] },
    { name: 'KI-Chatbot', price: 890, unit: '', text: 'Antwortet frei in ganzen Sätzen auf Basis deiner Inhalte – rund um die Uhr.', list: ['Trainiert auf deine Inhalte', 'Anfragen per E-Mail weiterleiten', 'Datenschutz-Hinweis', 'KI-Kosten nach Nutzung (meist wenige €/Monat)'] },
    { name: 'Digitale Speisekarte', price: 290, unit: '', text: 'Speisekarte fürs Handy mit QR-Code für jeden Tisch – Preise ändern ohne Neudruck, auf Wunsch zweisprachig.', list: ['QR-Aufsteller druckfertig', 'Vegan-/Allergen-Filter', 'Deutsch & Englisch', '3 Monate Änderungen inklusive'] },
    { name: 'Chatbot-Betreuung', price: 29, unit: '/ Monat', text: 'Antworten aktuell halten, neue Fragen ergänzen, Auswertung, welche Fragen gestellt werden.', list: ['Monatliche Anpassungen', 'Neue Fragen ergänzen', 'Monatlich kündbar'] },
  ]},
  pakete: { label: 'Pakete', items: [
    { name: 'Starter', price: 890, unit: '', text: 'Für den Start: Onepager und ein passender Spot.', list: ['Onepager', '1 Social Spot', 'Einheitlicher Look'] },
    { name: 'Business', price: 1990, unit: '', badge: 'Empfohlen', text: 'Website, Chatbot und drei Spots – der komplette Auftritt für lokale Betriebe.', list: ['Website (bis 5 Seiten)', 'FAQ-Chatbot', '3 Social Spots', 'Alle Social-Formate'] },
    { name: 'Launch', price: 3490, unit: '', text: 'Für einen großen Start: 3D-Website oder Shop, fünf Clips und drei Monate Betreuung.', list: ['3D-Website oder Shop', '5 Spots', 'FAQ-Chatbot', '3 Monate Betreuung Plus'] },
  ]},
  betreuung: { label: 'Betreuung', items: [
    { name: 'Basic', price: 29, unit: '/ Monat', text: 'Deine Seite bleibt sicher, schnell und erreichbar.', list: ['Hosting & Domain-Verwaltung', 'Updates & Backups', 'Erreichbarkeits-Check'] },
    { name: 'Plus', price: 69, unit: '/ Monat', badge: 'Beliebt', text: 'Wie Basic – plus kleine Änderungen jeden Monat.', list: ['Alles aus Basic', '1 Stunde Änderungen', 'Chatbot-Pflege inklusive'] },
    { name: 'Content', price: 249, unit: '/ Monat', text: 'Betreuung deiner Website plus ein neuer Clip pro Monat.', list: ['Alles aus Plus', '1 Social Spot / Monat', 'Priorisierte Antwort'] },
  ]},
};
/* Katalog zum Dazunehmen – mit „+“ landet ein Punkt in der Anfrage. */
window.CATALOG = [
  { group: 'Für Spots', items: [
    { name: 'Untertitel / Captions', price: '29 €', text: 'Eingebrannte Untertitel im Look des Spots.', why: 'Ein Großteil schaut Reels ohne Ton – ohne Text geht die Botschaft verloren.' },
    { name: 'Zusätzliches Format', price: '39 €', text: '1:1, 4:5 oder 16:9 zusätzlich zum Hochformat.', why: 'Jede Plattform hat ihr Format. Passend zugeschnitten wirkt es nativ.' },
    { name: 'Thumbnail-Set', price: '49 €', text: 'Drei Vorschaubilder für YouTube, Reels-Cover und Ads.', why: 'Das Vorschaubild entscheidet, ob überhaupt geklickt wird.' },
    { name: 'Lizenzierte Musik', price: 'nach Aufwand', text: 'Bekannter Stil, sauber lizenziert für Werbung.', why: 'Nicht lizenzierte Musik kann Ads sperren oder Abmahnungen auslösen.' },
  ]},
  { group: 'Für Webseiten', items: [
    { name: 'Chatbot für deine Website', price: 'ab 290 €', text: 'Ein Assistent, der Besucherfragen beantwortet und zur Anfrage führt – wie hier unten rechts.', why: 'Viele Besucher fragen lieber kurz, als eine Seite zu durchsuchen – auch nachts.' },
    { name: 'Terminbuchung einbinden', price: '79 €', text: 'Kunden buchen direkt freie Termine auf deiner Seite.', why: 'Weniger Hin-und-her per Telefon, mehr Termine auch abends und am Wochenende.' },
    { name: 'WhatsApp-Button', price: '29 €', text: 'Ein Tipp, und Kunden schreiben dir direkt auf WhatsApp.', why: 'Für viele Kunden ist WhatsApp die bequemste Art, Kontakt aufzunehmen.' },
    { name: 'Google-Unternehmensprofil', price: '99 €', text: 'Einrichten oder überarbeiten, mit Fotos und Öffnungszeiten.', why: 'Bei „in der Nähe“-Suchen ist das Profil oft wichtiger als die Website.' },
    { name: 'SEO-Grundpaket', price: 'ab 199 €', text: 'Titel, Beschreibungen, Struktur und Ladezeit optimiert.', why: 'Damit deine Seite bei Google auch auftaucht, wenn jemand nach dir sucht.' },
    { name: 'Barrierefreiheits-Check', price: 'ab 249 €', text: 'Kontraste, Tastaturbedienung, Alternativtexte geprüft und verbessert.', why: 'Für viele Online-Shops gilt seit Juni 2025 das Barrierefreiheitsstärkungsgesetz.' },
    { name: 'Mehrsprachigkeit', price: 'ab 290 €', text: 'Deine Seite zusätzlich auf Englisch oder einer weiteren Sprache.', why: 'Touristen, internationale Kunden und Fachkräfte erreichen.' },
    { name: 'Rechtstexte einbinden', price: '49 €', text: 'Impressum, Datenschutz & AGB von einem Rechtstexte-Anbieter, sauber eingebunden.', why: 'Fehlende Pflichtangaben gehören zu den häufigsten Abmahngründen.' },
  ]},
  { group: 'Service', items: [
    { name: 'Express in 48 Stunden', price: '+ 30 %', text: 'Dein Projekt rückt in der Planung nach vorne.', why: 'Für Aktionen, Events und kurzfristige Launches.' },
    { name: 'Zusätzliche Korrekturrunde', price: '49 €', text: 'Eine weitere Feedbackschleife nach den inklusiven Runden.', why: 'Wenn mehrere Leute mitentscheiden.' },
    { name: 'Zusätzliche Arbeit', price: 'nach Absprache', text: 'Alles außerhalb des Angebots – vorher abgesprochen und fair nach Aufwand berechnet.', why: 'Transparent statt Pauschale: Du zahlst nur, was wirklich anfällt.' },
    { name: 'Texte & Copywriting', price: 'ab 99 €', text: 'Überschriften und Texte, die klar sagen, was du anbietest.', why: 'Besucher lesen nur kurz – jedes Wort muss sitzen.' },
  ]},
];

/* Offene Stellen. Leer lassen = "Aktuell keine offenen Stellen" + Initiativbewerbung.
   Beispiel zum Kopieren:
   { title: 'Freelance Motion Designer (m/w/d)', type: 'Freelance · Remote', hours: 'projektbasiert',
     text: 'Du animierst Spots für Kunden aus ...', tasks: ['...'], profile: ['...'], perks: ['...'] }, */
window.JOBS = [
  { title: 'Vertrieb & Kundenakquise (m/w/d)', type: 'Freiberuflich · auf Provision', hours: 'Flexibel, ab 5 Std./Woche',
    text: 'Du kennst Betriebe, deren Website nicht zeigt, wie gut sie sind? Du bringst den Kontakt, ich baue das Projekt. Für jeden Auftrag, der über dich zustande kommt, bekommst du Provision – ideal neben dem Studium.',
    tasks: ['Lokale Betriebe finden, die eine neue Website, Spots oder Social Media brauchen', 'Erstkontakt aufnehmen – persönlich, telefonisch oder per Nachricht', 'Erstgespräche vereinbaren und beim Kunden dranbleiben', 'Feedback aus dem Markt an mich zurückgeben'],
    profile: ['Spaß am Reden mit Menschen und keine Angst vor einem Nein', 'Zuverlässig und selbstständig', 'Idealerweise Studium in BWL, Marketing oder Ähnlichem', 'Gewerbe oder freiberufliche Tätigkeit (melde ich gern mit dir zusammen durch)'],
    perks: ['10 % Provision vom Auftragswert jedes vermittelten Projekts', 'Fertige Unterlagen: Preise, Pakete, Referenzen, Gesprächsleitfaden', 'Freie Zeiteinteilung, komplett neben Studium oder Job', 'Erfahrung, die sich im Lebenslauf gut macht'] },
  { title: 'Videograf / Fotograf (m/w/d)', type: 'Freiberuflich · pro Einsatz', hours: 'Projektweise in OWL',
    text: 'Für Restaurants, Handwerker, Praxen und Makler brauche ich echte Aufnahmen vor Ort. Du drehst und fotografierst, ich mache daraus Websites, Reels und Spots. Bezahlt wird pro Einsatz – Umfang und Honorar stehen vorher fest.',
    tasks: ['Foto- und Video-Shootings bei Kunden vor Ort (Food, Team, Räume, Objekte, Arbeit in Aktion)', 'Hochformat-Material für Reels und TikTok aufnehmen', 'Rohmaterial sauber benennen und zügig übergeben', 'Optional: Vorschnitt oder Bildauswahl'],
    profile: ['Eigene Kamera oder ein aktuelles Smartphone mit Gimbal', 'Gutes Auge für Licht und Bildaufbau', 'Portfolio oder Instagram mit eigenen Aufnahmen', 'Mobil in Bielefeld und Umgebung'],
    perks: ['Honorar pro Einsatz, vorab fest vereinbart', 'Abwechslungsreiche Locations von Strandbar bis Baustelle', 'Deine Aufnahmen landen in professionellen Spots – mit Credit', 'Kurze Wege, direkte Absprachen, kein Agentur-Overhead'] },
  { title: 'Social-Media-Freelancer (m/w/d)', type: 'Freiberuflich · pro Kunde', hours: 'Ca. 3–6 Std. pro Kunde/Monat',
    text: 'Du lebst Instagram und TikTok? Dann betreu die Kanäle meiner Social-Media-Kunden: planen, posten, Stories, Community. Konzept, Look und Vorlagen kommen von mir – du sorgst dafür, dass es jeden Tag läuft.',
    tasks: ['Beiträge und Reels nach Redaktionsplan veröffentlichen', 'Stories begleiten und auf Kommentare und Nachrichten antworten', 'Trends und Sounds im Blick behalten und Ideen einbringen', 'Kurzer Monatsbericht: Was lief gut, was nicht?'],
    profile: ['Sicher in Instagram, TikTok und CapCut oder einem ähnlichen Tool', 'Gefühl für Sprache und die passende Ansprache je Marke', 'Zuverlässig – Posts gehen pünktlich raus', 'Freiberufliche Tätigkeit oder Bereitschaft, sie anzumelden'],
    perks: ['Feste Pauschale pro betreutem Kunde und Monat', 'Fertige Vorlagen im Look jedes Kunden', 'Remote und flexibel, Abstimmung per Chat', 'Mehr Kunden, mehr Stunden – du wächst mit'] },
];

/* Team. Foto: Datei in img/team/ ablegen und Pfad eintragen. */
window.TEAM = [
  { name: 'Mika Wittenborn', role: 'Gründer · Konzept, Motion & Web', photo: 'img/team/mika.png', text: 'BWL-Student an der FHM Bielefeld und Gründer von Scrollwerk. Plant, gestaltet und baut jedes Projekt selbst – vom ersten Gespräch bis zum Start.' },
];

/* Kundenstimmen, die auf der Website erscheinen.
   Nur echte Bewertungen von echten Kunden eintragen – mit deren schriftlicher Zustimmung.
   Erfundene oder gekaufte Bewertungen sind in Deutschland verboten (UWG, Anhang Nr. 23b/23c). */
window.TESTIMONIALS = [];   // Scrollwerk ist ein Konzeptprojekt – hier erscheinen nur echte, freigegebene Stimmen
window.TESTIMONIALS_NOTE = '';

window.FAQ = [
  { cat: 'Allgemein', q: 'Wo sitzt du – und arbeitest du nur lokal?', a: 'Ich sitze in Bielefeld, arbeite aber für Betriebe in ganz Deutschland. Abgestimmt wird per Video, Telefon oder WhatsApp – du musst dafür nirgendwo hinfahren. In Bielefeld und Umgebung komme ich auf Wunsch auch vorbei.' },
  { cat: 'Allgemein', q: 'Wie schnell meldest du dich?', a: 'Innerhalb von 24 Stunden an Werktagen – meistens deutlich schneller.' },
  { cat: 'Allgemein', q: 'Was brauchst du von mir?', a: 'Logo, Produktfotos (wenn vorhanden), deine wichtigste Botschaft und ein, zwei Beispiele, die dir gefallen. Den Rest erarbeiten wir gemeinsam.' },
  { cat: 'Werbespots', q: 'Wie lange dauert ein Werbespot?', a: 'Meist 3–5 Werktage nach dem Briefing. Express in 48 Stunden ist gegen 30 % Aufpreis möglich.' },
  { cat: 'Werbespots', q: 'Brauche ich professionelle Fotos?', a: 'Nein. Ich kann vorhandene Produktfotos freistellen, retuschieren und im Studio-Look inszenieren.' },
  { cat: 'Werbespots', q: 'In welchen Formaten bekomme ich den Spot?', a: 'Standard ist 9:16 für TikTok, Reels und Shorts. 16:9, 1:1 und 4:5 sind optional.' },
  { cat: 'Webseiten', q: 'Wie lange dauert eine Website?', a: 'Ein Onepager etwa 1 Woche, eine Website mit mehreren Seiten 1–2 Wochen, eine 3D-Website 2–4 Wochen, ein Shop 3–5 Wochen.' },
  { cat: 'Webseiten', q: 'Muss es eine 3D-Website sein?', a: 'Nein. Die meisten Betriebe brauchen eine klassische, schnelle Website – die gibt es ab 690 €. 3D ist ein Extra für Marken, die besonders auffallen wollen.' },
  { cat: 'Webseiten', q: 'Kann ich Inhalte später selbst ändern?', a: 'Ja, auf Wunsch baue ich ein einfaches Pflegesystem ein oder übernehme Änderungen im Betreuungspaket (ab 29 € im Monat).' },
  { cat: 'Webseiten', q: 'Kümmerst du dich um Hosting und Domain?', a: 'Ja, ich richte alles ein und erkläre dir, was wo liegt.' },
  { cat: 'Chatbots', q: 'Was kann ein Chatbot auf meiner Website?', a: 'Er beantwortet typische Fragen zu Leistungen, Preisen, Öffnungszeiten oder Terminen – rund um die Uhr – und leitet Besucher zur passenden Seite oder ins Kontaktformular. Den Chat unten rechts auf dieser Seite kannst du direkt ausprobieren.' },
  { cat: 'Chatbots', q: 'Was ist der Unterschied zwischen FAQ- und KI-Chatbot?', a: 'Der FAQ-Chatbot (ab 390 €) antwortet mit festgelegten Antworten und hat keine laufenden Kosten. Der KI-Chatbot (ab 890 €) formuliert frei auf Basis deiner Inhalte; dafür fallen kleine KI-Kosten je nach Nutzung an, meist wenige Euro im Monat.' },
  { cat: 'Chatbots', q: 'Ist ein Chatbot datenschutzkonform?', a: 'Der FAQ-Chatbot läuft komplett im Browser und sendet keine Daten nach außen. Beim KI-Chatbot gibt es einen Datenschutz-Hinweis und einen Anbieter mit Auftragsverarbeitungsvertrag.' },
  { cat: 'Preise & Zahlung', q: 'Wie läuft die Bezahlung?', a: '50 % bei Auftrag, 50 % bei Abnahme. Abos und Betreuung monatlich im Voraus.' },
  { cat: 'Preise & Zahlung', q: 'Sind die Preise Festpreise?', a: 'Die Preise auf der Seite sind Startpreise. Nach dem Gespräch bekommst du einen festen Preis für genau dein Projekt – und der ändert sich nicht, solange der Umfang gleich bleibt.' },
  { cat: 'Preise & Zahlung', q: 'Wie kommen die Preise zustande?', a: 'Jeder Startpreis basiert auf realistischem Aufwand. Du arbeitest direkt mit mir – ohne Abstimmungsschleifen über mehrere Ebenen. Nach dem Gespräch bekommst du einen Festpreis, der gilt.' },
  { cat: 'Rechtliches', q: 'Wem gehören die Rechte am Ende?', a: 'Nach vollständiger Bezahlung darfst du Spots und Website zeitlich unbegrenzt für deine Marke nutzen. Musik und Bilder sind lizenziert oder selbst erstellt.' },
  { cat: 'Rechtliches', q: 'Schreibst du auch Impressum und Datenschutzerklärung?', a: 'Nein, Rechtstexte schreibe ich nicht. Ich binde aber Texte von Anbietern wie eRecht24 oder IT-Recht-Kanzlei sauber ein (49 €).' },
  { cat: 'Branding & Social Media', q: 'Was bekomme ich beim Logo genau?', a: 'Drei Entwürfe, zwei Korrekturrunden und am Ende alle Dateien: SVG, PNG und PDF, jeweils in Hell- und Dunkel-Version – fertig für Schild, Website, Instagram und Druck. Die Nutzungsrechte gehen vollständig an dich.' },
  { cat: 'Branding & Social Media', q: 'Was ist der Unterschied zwischen Logo und Branding-Paket?', a: 'Das Logo ist das Zeichen. Das Branding-Paket legt zusätzlich Farben, Schriften, Visitenkarte, Briefpapier und Social-Media-Vorlagen fest und fasst alles in einem Brand-Guide zusammen – damit dein Auftritt überall gleich aussieht.' },
  { cat: 'Branding & Social Media', q: 'Postest du auch für mich?', a: 'Ja. Ich plane die Beiträge, gestalte sie, schreibe die Texte und veröffentliche sie. Du siehst vorher alles und gibst frei. Monatlich kündbar.' },
  { cat: 'Branding & Social Media', q: 'Wie funktioniert die digitale Speisekarte?', a: 'Du bekommst eine Speisekarte fürs Handy und druckfertige QR-Aufsteller für die Tische. Gäste scannen und sehen die Karte – mit Suche, Vegan-Filter, Allergenen und auf Wunsch auf Englisch. Preise ändern sich ohne Neudruck.' },
  { cat: 'Werbespots', q: 'Was ist ein Erklärvideo?', a: 'Ein kurzes animiertes Video (meist bis 60 Sekunden), das dein Angebot einfach erklärt – ideal für die Startseite, Social Media oder Präsentationen. Skript, Storyboard, Animation und Sound kommen von mir, ein Sprecher ist optional.' },
];

/* ══════ Branchen-Pakete (pakete.html) ══════
   base = Paketpreis, worth = Summe der Einzelpreise, choices = eine Option wählen, extras = beliebig dazunehmen.
   unit: '' = einmalig, 'monat' = monatlich. */
window.BUNDLES = [
  { id: 'gastro', branche: 'gastro', name: 'Gastro', icon: '☾', color: '#d4633e', title: 'Volle Tische', fits: 'Restaurants, Cafés, Bars, Beach Clubs', ref: 'lamome',
    tagline: 'Gäste finden dich, sehen die Karte und reservieren – vom Handy aus, in Sekunden.', base: 1090, worth: 1319, weeks: '2–3',
    incl: ['Website mit Karte, Öffnungszeiten & Anfahrt', 'Digitale Speisekarte mit QR-Aufstellern', 'Reservierungsanfrage per Formular', 'Google-Unternehmensprofil eingerichtet', 'Social-Media-Kit (Profilbild, Highlights, Vorlagen)'],
    choices: [{ label: 'Umfang', opts: [['Onepager', 0, 'Alles auf einer Seite'], ['Mehrseitig', 390, 'Eigene Seiten für Karte, Events, Galerie']] }],
    extras: [['Zweisprachig (DE/EN)', 190, '', 'Für Touristen und Gäste aus dem Ausland'], ['Buchungssystem einbinden', 149, '', 'z. B. OpenTable, Zenchef, Resmio'], ['Social Spot', 249, '', 'Ein Reel für Instagram & TikTok'],
      ['FAQ-Chatbot', 390, '', 'Beantwortet Fragen zu Tischen, Allergenen, Events'], ['Logo-Refresh', 290, '', 'Neues oder aufgefrischtes Logo'], ['Reel-Abo', 690, 'monat', '4 Reels pro Monat im gleichen Look'], ['Betreuung Plus', 69, 'monat', 'Karte & Zeiten ändere ich für dich']] },
  { id: 'handwerk', branche: 'handwerk', name: 'Handwerk', icon: '■', color: '#e8762a', title: 'Mehr Aufträge', fits: 'Elektro, Sanitär, Dach, Maler, Tischler', ref: 'beschte',
    tagline: 'Kunden rufen direkt an, schicken Fotos vom Problem – und Bewerber finden dich auch.', base: 1490, worth: 1829, weeks: '3–4',
    incl: ['Website bis 5 Seiten mit allen Leistungen', 'Notdienst-Bereich mit Anruf-Button', 'Anfrageformular mit Foto-Upload', 'FAQ-Chatbot, der Anfragen aufnimmt', 'Google-Unternehmensprofil eingerichtet'],
    choices: [{ label: 'Chatbot', opts: [['FAQ-Chatbot', 0, 'Feste Antworten, sicher und günstig'], ['KI-Chatbot', 500, 'Antwortet frei auf Basis deiner Inhalte']] }],
    extras: [['Karriere-Seite + 2-Min-Bewerbung', 290, '', 'Stellen & Bewerbung ohne Anschreiben'], ['Recruiting-Spot', 249, '', 'Reel, das Azubis und Gesellen anspricht'], ['Logo & Fahrzeug-Look', 290, '', 'Logo plus Vorlage für die Beschriftung'],
      ['Erklärvideo', 690, '', 'Zeigt z. B. PV oder Wärmepumpe in 60 Sekunden'], ['Betreuung Plus', 69, 'monat', 'Updates, Backups, 1 Std. Änderungen'], ['Social Starter', 390, 'monat', '8 Beiträge + 2 Reels pro Monat']] },
  { id: 'praxis', branche: 'gesundheit', name: 'Praxis', icon: '✚', color: '#2bb38a', title: 'Volle Termine', fits: 'Arzt- & Zahnarztpraxen, Physio, Therapie', ref: 'lumyx',
    tagline: 'Patienten finden alle Infos, buchen online – und das Telefon klingelt seltener.', base: 1390, worth: 1588, weeks: '3–4',
    incl: ['Website mit Leistungen, Team & Sprechzeiten', 'Online-Terminbuchung eingebunden', 'Gut lesbar & barrierearm gestaltet', 'Anfahrt, Parken, Barrierefreiheit', 'Google-Unternehmensprofil eingerichtet'],
    choices: [{ label: 'Umfang', opts: [['Bis 5 Seiten', 0, 'Für die meisten Praxen genug'], ['Bis 10 Seiten', 490, 'Für große Praxen und MVZ']] }],
    extras: [['Mehrsprachig (DE/EN)', 190, '', 'Weitere Sprachen auf Anfrage'], ['FAQ-Chatbot', 390, '', 'Beantwortet Fragen zu Rezepten, Zeiten, Kassen'], ['Karriere-Seite für MFA', 290, '', 'Stellen & schnelle Bewerbung'],
      ['Erklärvideo', 690, '', 'Behandlung oder Ablauf einfach erklärt'], ['Betreuung Plus', 69, 'monat', 'Urlaubszeiten & Änderungen inklusive']] },
  { id: 'beauty', branche: 'mode', name: 'Beauty & Tattoo', icon: '❖', color: '#e05a9a', title: 'Ausgebucht', fits: 'Friseure, Kosmetik, Nails, Tattoo-Studios', ref: 'schwarzstich',
    tagline: 'Deine Arbeiten wirken, Kunden buchen direkt – und Instagram sieht endlich nach dir aus.', base: 990, worth: 1178, weeks: '2–3',
    incl: ['Website mit Galerie deiner Arbeiten', 'Online-Buchung eingebunden', 'Preisliste & Team', 'Social-Media-Kit (Profilbild, Highlights, Vorlagen)', 'Instagram-Profil eingerichtet'],
    choices: [{ label: 'Look', opts: [['Logo bleibt', 0, 'Wir arbeiten mit deinem Logo'], ['Neues Logo', 290, 'Eigenes Logo inklusive'], ['Komplettes Branding', 690, 'Logo, Farben, Schriften, Visitenkarte']] }],
    extras: [['Social Spot', 249, '', 'Ein Reel deiner Arbeiten'], ['Gutschein-Seite', 190, '', 'Gutscheine online anfragen'], ['FAQ-Chatbot', 390, '', 'Fragen zu Preisen, Pflege, Terminen'],
      ['Social Starter', 390, 'monat', '8 Beiträge + 2 Reels pro Monat'], ['Betreuung Basic', 29, 'monat', 'Hosting, Updates, Backups']] },
  { id: 'immobilien', branche: 'immobilien', name: 'Immobilien', icon: '▲', color: '#b89b6a', title: 'Mehr Mandate', fits: 'Makler, Hausverwaltungen, Bauträger', ref: 'vestier',
    tagline: 'Objekte, die man sehen will – und Eigentümer, die dir ihr Haus anvertrauen.', base: 1690, worth: 1929, weeks: '3–5',
    incl: ['Website im Premium-Look', 'Objektliste mit Filter & Exposé-Ansicht', 'Eigentümer-Formular „Immobilie verkaufen“', 'Anfrage je Objekt', 'Google-Unternehmensprofil eingerichtet'],
    choices: [{ label: 'Effekte', opts: [['Klassisch', 0, 'Schnell und elegant'], ['Scroll-Animationen', 490, 'Parallax & Zoom wie bei VÉSTIER']] }],
    extras: [['Off-Market-Bereich', 390, '', 'Geschützte Objekte nur auf Anfrage'], ['Objekt-Video', 249, '', 'Reel pro Immobilie'], ['FAQ-Chatbot', 390, '', 'Qualifiziert Anfragen rund um die Uhr'],
      ['Branding-Paket', 690, '', 'Logo, Farben, Schriften, Vorlagen'], ['Betreuung Plus', 69, 'monat', 'Objekte einpflegen inklusive']] },
  { id: 'shop', branche: 'lifestyle', name: 'Shop & Marke', icon: '◉', color: '#6A3BFF', title: 'Mehr Verkäufe', fits: 'Marken, Start-ups, Manufakturen', ref: 'aurene',
    tagline: 'Ein Shop, der nach Marke aussieht – mit Spot, der die Leute hinbringt.', base: 2690, worth: 3129, weeks: '4–6',
    incl: ['Online-Shop mit Karte, PayPal & Apple Pay', 'Produktseiten & Warenkorb', 'Produkt-Spot im Studio-Look', 'Social-Media-Kit', 'Einweisung in die Shop-Verwaltung'],
    choices: [{ label: 'Shop-System', opts: [['Stripe', 0, 'Schlank, ohne Monatsgebühr'], ['Shopify', 0, 'Mehr Funktionen, Shopify-Abo nötig']] }],
    extras: [['3D-Produktansicht', 690, '', 'Produkt zum Drehen wie bei AURÈNE'], ['Produktvideo', 890, '', '20–40 Sek., quer & hoch'], ['Launch-Kampagne', 990, '', '5 Spots aus einem Guss'],
      ['Branding-Paket', 690, '', 'Logo, Farben, Schriften, Vorlagen'], ['Social Pro', 790, 'monat', 'Volle Betreuung Instagram & TikTok'], ['Betreuung Plus', 69, 'monat', 'Updates & neue Produkte einpflegen']] },
];
