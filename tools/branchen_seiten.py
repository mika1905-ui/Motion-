"""Erzeugt die Landingpages „Webdesign für KMU“ und je Branche (portfolio/webdesign-*.html)
und trägt die englischen Texte in portfolio/i18n-en.js ein (Block zwischen den BRANCHEN-Markern).

Aufruf:  python3 tools/branchen_seiten.py
Inhalte ändern: unten in SEITEN / KMU. Preise und Paket-Inhalte kommen aus portfolio/data.js (BUNDLES)."""
import json, os, re, subprocess, html

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'portfolio')
V = re.search(r'styles\.css\?v=(\w+)', open(os.path.join(ROOT, 'index.html')).read()).group(1)
DATA = json.loads(subprocess.check_output(['node', '-e', "global.window={};require(process.argv[1]);console.log(JSON.stringify({b:window.BUNDLES,p:window.PROJECTS,pr:window.PRICES}))", os.path.join(ROOT, 'data.js')]))
BUNDLES = {b['id']: b for b in DATA['b']}
PROJ = {p['id']: p for p in DATA['p']}
PAKETE = {i['name']: i for i in DATA['pr']['pakete']['items']}
EN = {}
FITS_EN = {'Restaurants, Cafés, Bars, Beach Clubs': 'Restaurants, cafés, bars, beach clubs', 'Elektro, Sanitär, Dach, Maler, Tischler': 'Electricians, plumbers, roofers, painters, carpenters',
           'Arzt- & Zahnarztpraxen, Physio, Therapie': 'Medical & dental practices, physio, therapy', 'Friseure, Kosmetik, Nails, Tattoo-Studios': 'Hair salons, beauty, nails, tattoo studios',
           'Makler, Hausverwaltungen, Bauträger': 'Estate agents, property managers, developers', 'Marken, Start-ups, Manufakturen': 'Brands, start-ups, makers'}


def eur(n): return f"{n:,.0f}".replace(',', '.') + ' €'


def t(de, en):
    """Merkt sich das Paar für das englische Wörterbuch und gibt den deutschen HTML-Text zurück."""
    key = de if '<' in de else html.unescape(de)
    val = en if '<' in de else html.unescape(en)
    EN[re.sub(r'\s+', ' ', key).strip()] = re.sub(r'\s+', ' ', val).strip()
    return de


def img(pid, n=0, alt=''):
    src = PROJ[pid]['images'][n]; b = src[:-5]
    ss = f' srcset="{b}-960.webp 960w, {b}-1440.webp 1440w, {src} 2880w" sizes="(max-width: 900px) 92vw, 46vw"' if os.path.exists(os.path.join(ROOT, b + '-960.webp')) else ''
    first = f'{b}-960.webp' if ss else src
    try:
        from PIL import Image
        w, h = Image.open(os.path.join(ROOT, first)).size; wh = f' width="{w}" height="{h}"'
    except Exception:
        wh = ''
    return f'<img src="{first}" {ss.strip()}{wh} alt="{alt}" loading="lazy" decoding="async">' if ss else f'<img src="{src}"{wh} alt="{alt}" loading="lazy" decoding="async">'


# ───────────────────────── Branchen ─────────────────────────
SEITEN = [
 dict(slug='handwerk', bundle='handwerk', kontakt='Handwerk & Lokales', ref='beschte', nav=('Handwerk', 'Trades'),
  title=('Website für Handwerker – Webdesign für Handwerksbetriebe | Scrollwerk', 'Websites for tradespeople – web design for trade businesses | Scrollwerk'),
  desc=('Websites für Handwerksbetriebe: Notdienst-Button, Anfrage mit Foto, Bewerbung in 2 Minuten. Aus Bielefeld für ganz Deutschland – Festpreis ab 1.490 €.',
        'Websites for trade businesses: emergency button, enquiries with photos, applications in 2 minutes. From Bielefeld for all of Germany – fixed price from €1,490.'),
  kicker=('Webdesign für Handwerksbetriebe', 'Web design for trade businesses'),
  h1=('Mehr Aufträge.<br>Weniger Telefon-Pingpong.', 'More jobs.<br>Less phone ping-pong.'),
  lead=('Deine Kunden suchen am Handy – oft im Notfall, oft nach Feierabend. Eine Website für Handwerker muss in Sekunden zeigen, was du machst, wo du arbeitest und wie man dich erreicht. Und nebenbei neue Leute für dein Team finden.',
        'Your customers search on their phones – often in an emergency, often after hours. A website for tradespeople has to show in seconds what you do, where you work and how to reach you. And find new people for your team along the way.'),
  probs=[('Anrufe während der Arbeit', 'Calls while you’re working', 'Du stehst auf der Leiter, das Handy klingelt – und die Hälfte der Anrufe sind Fragen, die eine gute Website längst beantwortet hätte.', 'You’re up a ladder, the phone rings – and half the calls are questions a good website would have answered long ago.'),
         ('Kunden finden dich nicht', 'Customers can’t find you', 'Wer „Elektriker in der Nähe“ sucht, landet bei Portalen und der Konkurrenz. Ohne eigene Seite und Google-Profil bist du kaum sichtbar.', 'Anyone searching for “electrician near me” ends up on portals and with competitors. Without your own site and Google profile you’re barely visible.'),
         ('Fachkräfte fehlen', 'Skilled workers are scarce', 'Gute Leute bewerben sich nicht mit Anschreiben und Lebenslauf. Wenn die Bewerbung kompliziert ist, bewerben sie sich woanders.', 'Good people don’t apply with cover letters and CVs. If applying is complicated, they apply elsewhere.')],
  must_h2=('Was eine Handwerker-Website können muss.', 'What a website for tradespeople needs to do.'),
  must=[('<b>Notdienst ganz oben</b> – Anruf-Button, der am Handy direkt wählt.', '<b>Emergency service at the top</b> – a call button that dials straight away on mobile.'),
        ('<b>Anfrage mit Foto</b> – Kunden schicken ein Bild vom Schaden, du kannst vorab einschätzen.', '<b>Enquiry with photo</b> – customers send a picture of the problem so you can assess it in advance.'),
        ('<b>Leistungen und Einsatzgebiet</b> – klar gegliedert, damit Google dich für die richtigen Suchen findet.', '<b>Services and service area</b> – clearly structured so Google finds you for the right searches.'),
        ('<b>Bewerbung in 2 Minuten</b> – ohne Anschreiben, direkt vom Handy.', '<b>Apply in 2 minutes</b> – no cover letter, straight from the phone.'),
        ('<b>Chat-Assistent</b> – nimmt Anfragen auch nach Feierabend auf.', '<b>Chat assistant</b> – takes enquiries even after hours.'),
        ('<b>Google-Unternehmensprofil</b> – eingerichtet, damit du in der Karte auftauchst.', '<b>Google Business Profile</b> – set up so you show up on the map.')],
  ex=('So könnte das aussehen: das Konzept für einen Elektro-Meisterbetrieb mit Notdienst, Bewerbung und Chat-Assistent.', 'This is what it could look like: the concept for a master electrician’s business with emergency service, applications and chat assistant.'),
  faq=[('Ich bin bei MyHammer &amp; Co. – brauche ich trotzdem eine eigene Website?', 'I’m on trade portals – do I still need my own website?', 'Portale bringen Aufträge, aber du zahlst pro Kontakt und stehst direkt neben der Konkurrenz. Die eigene Website gehört dir: Kunden, die dich dort finden, fragen nur bei dir an – ohne Gebühr.', 'Portals bring jobs, but you pay per contact and sit right next to competitors. Your own website belongs to you: customers who find you there only enquire with you – with no fee.'),
       ('Wer schreibt die Texte?', 'Who writes the copy?', 'Du erzählst im Gespräch, was du machst – ich mache daraus klare Texte. Du musst nichts vorbereiten außer ein paar Fotos von Team und Arbeit; die kann man zur Not auch mit dem Handy machen.', 'You tell me in our call what you do – I turn it into clear copy. You don’t need to prepare anything except a few photos of your team and work; a phone is fine if necessary.'),
       ('Kann ich Stellenanzeigen selbst ändern?', 'Can I edit job ads myself?', 'Ja – auf Wunsch baue ich ein einfaches Pflegesystem ein. Oder du schickst mir die Änderung per WhatsApp, im Betreuungspaket ist das inklusive.', 'Yes – if you like, I add a simple editing system. Or you send me the change via WhatsApp; it’s included in the maintenance package.'),
       ('Arbeitest du auch für Betriebe außerhalb von Bielefeld?', 'Do you also work for businesses outside Bielefeld?', 'Ja, deutschlandweit. Abgestimmt wird per Video, Telefon oder WhatsApp – du musst nirgendwo hinfahren.', 'Yes, all over Germany. We coordinate via video, phone or WhatsApp – you don’t have to travel anywhere.')]),

 dict(slug='gastronomie', bundle='gastro', kontakt='Gastronomie & Nightlife', ref='speisekarte', nav=('Gastronomie', 'Restaurants'),
  title=('Website für Restaurants & Cafés – Webdesign für Gastronomie | Scrollwerk', 'Websites for restaurants & cafés – web design for hospitality | Scrollwerk'),
  desc=('Websites für Restaurants, Cafés und Bars: Speisekarte fürs Handy, QR-Code, Reservierung, Google-Profil. Deutschlandweit – Festpreis ab 1.090 €.',
        'Websites for restaurants, cafés and bars: mobile menu, QR code, reservations, Google profile. Germany-wide – fixed price from €1,090.'),
  kicker=('Webdesign für Gastronomie', 'Web design for hospitality'),
  h1=('Volle Tische<br>statt leerer Klicks.', 'Full tables<br>instead of empty clicks.'),
  lead=('Gäste entscheiden in Sekunden – meistens am Handy, oft auf dem Weg. Sie wollen die Karte sehen, wissen, ob offen ist, und einen Tisch haben. Eine Gastro-Website muss genau das schnell liefern und Appetit machen.',
        'Guests decide in seconds – usually on their phones, often on the way. They want to see the menu, know if you’re open and get a table. A restaurant website has to deliver exactly that, fast – and make people hungry.'),
  probs=[('Karte als PDF', 'Menu as a PDF', 'Am Handy muss man zoomen und scrollen – viele Gäste geben auf, bevor sie die Hauptgerichte gesehen haben.', 'On a phone you have to zoom and scroll – many guests give up before they’ve even seen the mains.'),
         ('Reservieren nur per Telefon', 'Reservations by phone only', 'Im Service klingelt das Telefon im ungünstigsten Moment. Wer abends planen will, erreicht niemanden.', 'The phone rings at the worst moment during service. Anyone planning in the evening can’t reach you.'),
         ('Instagram sieht besser aus als die Website', 'Instagram looks better than the website', 'Die Bilder auf Social Media machen Lust – die Website wirkt dagegen alt. Der Bruch kostet Vertrauen.', 'The pictures on social media are tempting – by comparison the website looks old. That gap costs trust.')],
  must_h2=('Was eine Gastro-Website können muss.', 'What a restaurant website needs to do.'),
  must=[('<b>Speisekarte fürs Handy</b> – mit Kategorien, Filtern für vegan und Allergene.', '<b>Menu built for mobile</b> – with categories and filters for vegan and allergens.'),
        ('<b>QR-Code am Tisch</b> – Preise ändern ohne Neudruck.', '<b>QR code on the table</b> – change prices without reprinting.'),
        ('<b>Reservierung online</b> – als Anfrage oder über dein Buchungssystem.', '<b>Online reservations</b> – as a request or via your booking system.'),
        ('<b>Öffnungszeiten und Anfahrt</b> – sofort sichtbar, mit „Jetzt geöffnet“.', '<b>Opening hours and directions</b> – visible immediately, with “open now”.'),
        ('<b>Zweisprachig</b> – für Touristen und internationale Gäste.', '<b>Bilingual</b> – for tourists and international guests.'),
        ('<b>Google-Unternehmensprofil</b> – damit du bei „Restaurant in der Nähe“ auftauchst.', '<b>Google Business Profile</b> – so you appear for “restaurants near me”.')],
  ex=('So könnte das aussehen: die digitale Speisekarte für ein Café – mit QR-Code, Filtern für vegan und Allergene und zwei Sprachen.', 'This is what it could look like: the digital menu for a café – with QR code, filters for vegan and allergens and two languages.'),
  faq=[('Kann ich die Speisekarte selbst ändern?', 'Can I change the menu myself?', 'Ja. Entweder über ein einfaches Pflegesystem oder du schickst mir die Änderung – im Betreuungspaket Plus ist das inklusive. Preise ändern ohne neue Karten drucken.', 'Yes. Either via a simple editing system, or you send me the change – it’s included in the Plus maintenance package. Change prices without printing new menus.'),
       ('Funktioniert das mit meinem Reservierungssystem?', 'Does it work with my reservation system?', 'Ja, gängige Systeme wie OpenTable, Zenchef oder Resmio lassen sich einbinden. Ohne System gibt es ein Anfrageformular, das direkt bei dir ankommt.', 'Yes, common systems like OpenTable, Zenchef or Resmio can be integrated. Without a system there’s a request form that goes straight to you.'),
       ('Brauche ich eine ganze Website oder reicht die digitale Karte?', 'Do I need a whole website or is the digital menu enough?', 'Die digitale Speisekarte mit QR-Code gehört zum Gastro-Paket – zusammen mit Website, Reservierung und Google-Profil. So finden dich neue Gäste über Google und sehen direkt die Karte.', 'The digital menu with QR code is part of the hospitality package – together with the website, reservations and Google profile. That way new guests find you on Google and see the menu straight away.'),
       ('Macht ihr auch Fotos?', 'Do you also take photos?', 'Für Shootings vor Ort arbeite ich mit Fotografen zusammen. Oft reichen aber auch gute vorhandene Bilder – die bereite ich für die Website auf.', 'For on-site shoots I work with photographers. Often good existing pictures from Instagram are enough, though – I prepare them for the website.')]),

 dict(slug='arztpraxis', bundle='praxis', kontakt='Gesundheit & Praxen', ref='lumyx', nav=('Praxen', 'Practices'),
  title=('Website für Arztpraxen & Therapie – Webdesign für Praxen | Scrollwerk', 'Websites for medical & therapy practices – web design for practices | Scrollwerk'),
  desc=('Websites für Arzt- und Zahnarztpraxen, Physio und Therapie: Online-Termine, gut lesbar, barrierearm. Deutschlandweit – Festpreis ab 1.390 €.',
        'Websites for medical and dental practices, physio and therapy: online appointments, easy to read, accessible. Germany-wide – fixed price from €1,390.'),
  kicker=('Webdesign für Praxen', 'Web design for practices'),
  h1=('Volle Termine.<br>Ruhigeres Telefon.', 'Full appointments.<br>A quieter phone.'),
  lead=('Patienten suchen Sprechzeiten, Leistungen und einen Termin – und das Praxisteam soll nicht den ganzen Tag dieselben Fragen am Telefon beantworten. Eine Praxis-Website muss Vertrauen schaffen, gut lesbar sein und Arbeit abnehmen.',
        'Patients look for opening hours, services and an appointment – and the practice team shouldn’t spend all day answering the same questions on the phone. A practice website has to build trust, be easy to read and take work off your hands.'),
  probs=[('Das Telefon steht nicht still', 'The phone never stops', 'Rezepte, Überweisungen, Urlaubszeiten: Viele Anrufe drehen sich um Infos, die online stehen könnten.', 'Prescriptions, referrals, holiday closures: many calls are about information that could be online.'),
         ('Schwer lesbar, schwer zu bedienen', 'Hard to read, hard to use', 'Kleine Schrift, versteckte Sprechzeiten – gerade ältere Patienten finden nicht, was sie suchen.', 'Small text, hidden opening hours – older patients in particular can’t find what they’re looking for.'),
         ('MFA dringend gesucht', 'Medical assistants urgently needed', 'Stellenanzeigen auf Portalen sind teuer. Die eigene Website kann Bewerbungen einsammeln – wenn es dort eine einfache Möglichkeit gibt.', 'Job ads on portals are expensive. Your own website can collect applications – if it offers a simple way to apply.')],
  must_h2=('Was eine Praxis-Website können muss.', 'What a practice website needs to do.'),
  must=[('<b>Sprechzeiten und Kontakt sofort sichtbar</b> – inklusive Urlaubs- und Vertretungshinweis.', '<b>Opening hours and contact visible immediately</b> – including holiday and cover notices.'),
        ('<b>Online-Terminbuchung</b> – über dein bestehendes System eingebunden.', '<b>Online appointment booking</b> – integrated via your existing system.'),
        ('<b>Gut lesbar und barrierearm</b> – große Schrift, starke Kontraste, per Tastatur bedienbar.', '<b>Easy to read and accessible</b> – large text, strong contrast, usable by keyboard.'),
        ('<b>Leistungen verständlich erklärt</b> – ohne Fachchinesisch.', '<b>Services explained clearly</b> – without jargon.'),
        ('<b>Anfahrt, Parken, Barrierefreiheit</b> – alles, was Patienten vor dem Besuch wissen wollen.', '<b>Directions, parking, accessibility</b> – everything patients want to know before visiting.'),
        ('<b>Karriere-Seite für MFA</b> – mit schneller Bewerbung.', '<b>Careers page for medical assistants</b> – with a quick application.')],
  ex=('Zur Orientierung: das Konzept für eine Praxis-Software – ruhig, klinisch sauber und vertrauenswürdig. In diesem Stil entstehen auch Praxis-Websites.', 'For reference: the concept for practice software – calm, clinically clean and trustworthy. Practice websites are built in this style too.'),
  faq=[('Was ist mit Datenschutz bei Online-Terminen?', 'What about data protection for online appointments?', 'Ich binde etablierte Terminsysteme ein, die für Praxen gemacht sind, und ergänze die Datenschutzerklärung entsprechend. Gesundheitsdaten laufen über diese Anbieter, nicht über die Website selbst.', 'I integrate established appointment systems made for practices and update the privacy policy accordingly. Health data goes through these providers, not through the website itself.'),
       ('Gibt es Regeln für Praxis-Websites?', 'Are there rules for practice websites?', 'Ja – zum Beispiel das Heilmittelwerbegesetz und die Berufsordnung. Ich formuliere sachlich und ohne Heilversprechen; die inhaltliche Freigabe liegt bei dir.', 'Yes – for example the German advertising law for medicines and professional codes of conduct. I write factually and without promises of cure; final approval of the content is yours.'),
       ('Kann die Website mehrsprachig sein?', 'Can the website be multilingual?', 'Ja, Englisch kostet ab 190 € im Paket. Weitere Sprachen auf Anfrage.', 'Yes, English costs from €190 in the package. Other languages on request.'),
       ('Wie lange dauert es?', 'How long does it take?', 'Meist 3–4 Wochen vom Gespräch bis zum Start – abhängig davon, wie schnell Texte und Fotos freigegeben sind.', 'Usually 3–4 weeks from the call to launch – depending on how quickly copy and photos are approved.')]),

 dict(slug='immobilien', bundle='immobilien', kontakt='Immobilien', ref='vestier', ref2='lindenhof', nav=('Immobilien', 'Real estate'),
  title=('Website für Immobilienmakler & Bauträger – Webdesign Immobilien | Scrollwerk', 'Websites for estate agents & developers – real estate web design | Scrollwerk'),
  desc=('Websites für Makler, Hausverwaltungen und Bauträger: Objektliste, Exposé-Anfrage, Eigentümer-Formular, Premium-Look. Deutschlandweit – ab 1.690 €.',
        'Websites for estate agents, property managers and developers: listings, exposé requests, owner form, premium look. Germany-wide – from €1,690.'),
  kicker=('Webdesign für Immobilien', 'Web design for real estate'),
  h1=('Objekte, die man sehen will.<br>Eigentümer, die anrufen.', 'Properties people want to see.<br>Owners who call.'),
  lead=('Im Immobiliengeschäft entscheidet der erste Eindruck – bei Käufern genauso wie bei Eigentümern, die einen Makler suchen. Eine Immobilien-Website muss hochwertig wirken, Objekte groß zeigen und aus Interesse eine Anfrage machen.',
        'In real estate the first impression decides – for buyers as much as for owners looking for an agent. A real estate website has to look high-end, show properties big and turn interest into an enquiry.'),
  probs=[('Austauschbar neben den Portalen', 'Interchangeable next to the portals', 'Wenn die eigene Seite aussieht wie ein Portal-Eintrag, gibt es keinen Grund, direkt bei dir anzufragen.', 'If your own site looks like a portal listing, there’s no reason to enquire with you directly.'),
         ('Eigentümer finden dich nicht', 'Owners can’t find you', 'Mandate entstehen über Vertrauen. Ohne Referenzen, Ablauf und einfaches Bewertungs-Formular rufen Eigentümer die Konkurrenz an.', 'Mandates come from trust. Without references, a clear process and a simple valuation form, owners call competitors.'),
         ('Neubau ohne Bilder', 'New build without pictures', 'Bei Projekten, die es noch nicht gibt, fehlt das Gefühl für Lage und Räume – und Interessenten warten ab.', 'With projects that don’t exist yet, there’s no feel for location and rooms – and prospects wait and see.')],
  must_h2=('Was eine Immobilien-Website können muss.', 'What a real estate website needs to do.'),
  must=[('<b>Premium-Look</b> – viel Weißraum, große Bilder, ruhige Typografie.', '<b>Premium look</b> – plenty of white space, big images, calm typography.'),
        ('<b>Objektliste mit Filter</b> – und Exposé-Anfrage direkt am Objekt.', '<b>Listings with filters</b> – and exposé requests right at each property.'),
        ('<b>Eigentümer-Formular</b> – „Immobilie verkaufen“ in wenigen Schritten.', '<b>Owner form</b> – “sell your property” in a few steps.'),
        ('<b>Off-Market-Bereich</b> – vertrauliche Objekte nur auf Anfrage.', '<b>Off-market area</b> – confidential properties on request only.'),
        ('<b>Neubau-Projekte zum Durchscrollen</b> – vom Haus bis zur Wohnung.', '<b>New-build projects to scroll through</b> – from the building to the apartment.'),
        ('<b>Google-Unternehmensprofil</b> – damit Eigentümer dich lokal finden.', '<b>Google Business Profile</b> – so owners find you locally.')],
  ex=('So könnte das aussehen: das Konzept für einen Luxus-Makler mit Off-Market-Bereich. Dazu passt das Neubau-Konzept LINDENHOF.', 'This is what it could look like: the concept for a luxury agent with an off-market area. The LINDENHOF new-build concept goes with it.'),
  faq=[('Kann ich Objekte selbst einpflegen?', 'Can I add properties myself?', 'Ja – über ein einfaches Pflegesystem. Oder du schickst mir die Daten, im Betreuungspaket Plus ist das inklusive.', 'Yes – via a simple editing system. Or you send me the details; it’s included in the Plus maintenance package.'),
       ('Lässt sich mein Makler-Programm anbinden?', 'Can my real estate software be connected?', 'Viele Programme wie onOffice oder FlowFact bieten Schnittstellen oder Einbindungen. Ob und wie das bei dir geht, kläre ich vor dem Angebot.', 'Many programs like onOffice or FlowFact offer interfaces or embeds. I’ll check whether and how that works for you before the quote.'),
       ('Machst du auch Objekt-Videos?', 'Do you also make property videos?', 'Ja – kurze Reels pro Objekt ab 249 €, ideal für Instagram und die Objektseite.', 'Yes – short reels per property from €249, ideal for Instagram and the listing page.'),
       ('Funktioniert das auch für ein einzelnes Neubau-Projekt?', 'Does it work for a single new-build project?', 'Ja, dafür eignet sich eine eigene Projektseite mit Wohnungsliste und Exposé-Anfrage – wie beim Konzept LINDENHOF.', 'Yes, a dedicated project page with an apartment list and exposé requests works well for that – like the LINDENHOF concept.')]),

 dict(slug='beauty-tattoo', bundle='beauty', kontakt='Mode & Beauty', ref='schwarzstich', nav=('Beauty & Tattoo', 'Beauty & tattoo'),
  title=('Website für Friseure, Kosmetik & Tattoo-Studios | Scrollwerk', 'Websites for hair salons, beauty & tattoo studios | Scrollwerk'),
  desc=('Websites für Friseure, Kosmetik, Nails und Tattoo-Studios: Galerie deiner Arbeiten, Online-Buchung, eigener Look. Deutschlandweit – Festpreis ab 990 €.',
        'Websites for hair salons, beauty, nails and tattoo studios: a gallery of your work, online booking, your own look. Germany-wide – fixed price from €990.'),
  kicker=('Webdesign für Beauty &amp; Tattoo', 'Web design for beauty &amp; tattoo'),
  h1=('Deine Arbeit wirkt.<br>Dein Kalender ist voll.', 'Your work stands out.<br>Your calendar is full.'),
  lead=('In deiner Branche kaufen Kunden mit den Augen. Sie wollen deine Arbeiten sehen, deinen Stil spüren und direkt einen Termin buchen. Eine Website für Studios muss so gut aussehen wie das, was du jeden Tag machst.',
        'In your industry customers buy with their eyes. They want to see your work, feel your style and book an appointment straight away. A studio website has to look as good as what you do every day.'),
  probs=[('Alles läuft über Instagram-DMs', 'Everything runs through Instagram DMs', 'Terminanfragen, Preise, Rückfragen – alles im Chat. Das kostet jeden Tag Zeit und vieles geht unter.', 'Appointment requests, prices, questions – all in chat. It costs time every day and a lot gets lost.'),
         ('Der Look passt nicht', 'The look doesn’t fit', 'Ein Baukasten-Template sieht aus wie bei allen anderen. Dein Stil geht darin verloren.', 'A website-builder template looks like everyone else’s. Your style gets lost in it.'),
         ('Neue Kunden finden dich nicht', 'New customers can’t find you', 'Wer „Kosmetikstudio in der Nähe“ sucht, braucht eine Seite und ein Google-Profil – Instagram allein reicht dafür nicht.', 'Anyone searching for “beauty salon near me” needs a site and a Google profile – Instagram alone isn’t enough.')],
  must_h2=('Was eine Studio-Website können muss.', 'What a studio website needs to do.'),
  must=[('<b>Galerie deiner Arbeiten</b> – groß, schnell, nach Stil sortiert.', '<b>Gallery of your work</b> – big, fast, sorted by style.'),
        ('<b>Online-Buchung</b> – über dein Buchungssystem oder als Anfrage mit Ideen-Upload.', '<b>Online booking</b> – via your booking system or as a request with idea upload.'),
        ('<b>Preise und Team</b> – transparent, damit weniger Rückfragen kommen.', '<b>Prices and team</b> – transparent, so fewer questions come in.'),
        ('<b>Eigener Look</b> – passend zu deiner Marke, auf Wunsch mit neuem Logo.', '<b>Your own look</b> – matching your brand, with a new logo if you like.'),
        ('<b>Instagram-Kit</b> – Profilbild, Highlights und Vorlagen im gleichen Stil.', '<b>Instagram kit</b> – profile picture, highlights and templates in the same style.'),
        ('<b>Gutscheine</b> – online anfragen, ideal vor Feiertagen.', '<b>Gift vouchers</b> – request online, ideal before holidays.')],
  ex=('So könnte das aussehen: das Konzept für ein Tattoo-Studio mit eigener Bildwelt, Stil-Übersicht und Terminanfrage mit Ideen-Upload.', 'This is what it could look like: the concept for a tattoo studio with its own imagery, style overview and appointment requests with idea upload.'),
  faq=[('Funktioniert das mit meinem Buchungstool?', 'Does it work with my booking tool?', 'Ja, gängige Tools wie Treatwell, Shore oder Planity lassen sich einbinden. Ohne Tool gibt es eine Terminanfrage, die direkt bei dir ankommt.', 'Yes, common tools like Treatwell, Shore or Planity can be integrated. Without a tool there’s an appointment request that goes straight to you.'),
       ('Brauche ich ein neues Logo?', 'Do I need a new logo?', 'Nicht unbedingt. Im Paket kannst du wählen: Logo bleibt, neues Logo oder komplettes Branding.', 'Not necessarily. In the package you can choose: keep your logo, a new logo or full branding.'),
       ('Kann ich die Galerie selbst erweitern?', 'Can I add to the gallery myself?', 'Ja – neue Bilder lassen sich einfach ergänzen. Oder du schickst sie mir, im Betreuungspaket ist das inklusive.', 'Yes – new pictures are easy to add. Or you send them to me; it’s included in the maintenance package.'),
       ('Machst du auch Clips für mein Studio?', 'Do you also make clips for my studio?', 'Ja – Werbeclips gibt es ab 249 €, zum Beispiel mit deinen Arbeiten für Website und Instagram.', 'Yes – ad clips start at €249, for example featuring your work for the website and Instagram.')]),

 dict(slug='online-shop', bundle='shop', kontakt='Lifestyle & Konsumgüter', ref='aurene', ref2='katerkit', nav=('Online-Shop', 'Online shop'),
  title=('Online-Shop erstellen lassen – Shops für Marken & Manufakturen | Scrollwerk', 'Get an online shop built – shops for brands & makers | Scrollwerk'),
  desc=('Online-Shop erstellen lassen: Shop mit Karte, PayPal & Apple Pay, Produktseiten, Produkt-Spot. Für Marken und Manufakturen deutschlandweit – ab 2.690 €.',
        'Get an online shop built: shop with card, PayPal & Apple Pay, product pages, product spot. For brands and makers across Germany – from €2,690.'),
  kicker=('Online-Shop erstellen lassen', 'Get an online shop built'),
  h1=('Ein Shop, der nach Marke aussieht.<br>Und verkauft.', 'A shop that looks like a brand.<br>And sells.'),
  lead=('Ein Online-Shop muss mehr können als Produkte zeigen. Er muss deine Marke spürbar machen, Vertrauen schaffen und den Kauf so einfach machen, dass niemand abbricht. Dazu gehört auch, Leute überhaupt erst in den Shop zu bringen.',
        'An online shop has to do more than show products. It has to make your brand tangible, build trust and make buying so easy that nobody drops out. That includes bringing people to the shop in the first place.'),
  probs=[('Shop sieht aus wie jeder andere', 'The shop looks like all the others', 'Standard-Themes machen Marken austauschbar. Wer nicht auffällt, konkurriert nur noch über den Preis.', 'Standard themes make brands interchangeable. If you don’t stand out, you only compete on price.'),
         ('Abbrüche an der Kasse', 'Drop-offs at checkout', 'Umständlicher Checkout, fehlende Zahlungsarten, kein Vertrauen – und der Warenkorb bleibt liegen.', 'A clumsy checkout, missing payment methods, no trust – and the cart gets abandoned.'),
         ('Keiner kommt in den Shop', 'Nobody comes to the shop', 'Ohne Inhalte für Instagram und TikTok bleibt auch der schönste Shop leer.', 'Without content for Instagram and TikTok even the most beautiful shop stays empty.')],
  must_h2=('Was ein guter Online-Shop können muss.', 'What a good online shop needs to do.'),
  must=[('<b>Zahlung mit Karte, PayPal und Apple Pay</b> – über Stripe oder Shopify.', '<b>Payment by card, PayPal and Apple Pay</b> – via Stripe or Shopify.'),
        ('<b>Produktseiten, die verkaufen</b> – große Bilder, klare Vorteile, Varianten.', '<b>Product pages that sell</b> – big images, clear benefits, variants.'),
        ('<b>Schneller Checkout</b> – wenige Schritte, auch am Handy.', '<b>Fast checkout</b> – few steps, on mobile too.'),
        ('<b>Rechtstexte eingebunden</b> – Impressum, Datenschutz, AGB und Widerruf.', '<b>Legal texts integrated</b> – legal notice, privacy policy, terms and right of withdrawal.'),
        ('<b>Produkt-Spot</b> – ein Clip für Instagram und TikTok, der Leute in den Shop bringt.', '<b>Product spot</b> – a clip for Instagram and TikTok that brings people to the shop.'),
        ('<b>Einweisung</b> – damit du Produkte und Bestellungen selbst verwaltest.', '<b>Onboarding</b> – so you can manage products and orders yourself.')],
  ex=('So könnte das aussehen: das Konzept für eine Parfum-Marke mit Duft-Finder und Discovery-Set. Dazu passt der Shop-Konzept Kater Kit mit eigenem Konfigurator.', 'This is what it could look like: the concept for a perfume brand with a scent finder and discovery set. The Kater Kit shop concept with its own configurator goes with it.'),
  faq=[('Stripe oder Shopify – was ist besser?', 'Stripe or Shopify – which is better?', 'Stripe ist schlank und ohne Monatsgebühr, gut für kleinere Sortimente. Shopify hat mehr Funktionen für Lager, Versand und Marketing, kostet aber ein Abo. Ich empfehle dir im Gespräch, was passt.', 'Stripe is lean with no monthly fee, good for smaller ranges. Shopify has more features for stock, shipping and marketing but costs a subscription. I’ll recommend what fits in our call.'),
       ('Kümmerst du dich um die Rechtstexte?', 'Do you take care of the legal texts?', 'Ich binde sie technisch sauber ein. Die Texte selbst kommen am besten von einem Rechtstexte-Dienst, der sie bei Gesetzesänderungen aktualisiert.', 'I integrate them properly. The texts themselves are best sourced from a legal text service that updates them when laws change.'),
       ('Kann ich bestehende Produkte übernehmen?', 'Can I bring over existing products?', 'Ja – aus einer Tabelle oder deinem alten Shop. Wie aufwendig das ist, kläre ich vor dem Angebot.', 'Yes – from a spreadsheet or your old shop. I’ll clarify how much work that is before the quote.'),
       ('Wie lange dauert ein Shop?', 'How long does a shop take?', 'Meist 4–6 Wochen – je nach Anzahl der Produkte und wie schnell Fotos und Texte bereitstehen.', 'Usually 4–6 weeks – depending on the number of products and how quickly photos and copy are ready.')]),
 dict(slug='dienstleister-kanzlei', bundle='dienstleister', kontakt='Andere', ref=None, nav=('Dienstleister & Kanzleien', 'Services & law firms'),
  title=('Website für Steuerberater, Anwälte & Berater | Scrollwerk', 'Websites for tax advisors, lawyers & consultants | Scrollwerk'),
  desc=('Websites für Kanzleien, Steuerberater, Berater und Agenturen: Fachwissen verständlich, Erstgespräch online buchen. Deutschlandweit – Festpreis ab 1.490 €.',
        'Websites for law firms, tax advisors, consultants and agencies: expertise made clear, book intro calls online. Germany-wide – fixed price from €1,490.'),
  kicker=('Webdesign für Dienstleister &amp; Kanzleien', 'Web design for service providers &amp; law firms'),
  h1=('Vertrauen, bevor<br>das Telefon klingelt.', 'Trust before<br>the phone rings.'),
  lead=('Mandanten und Kunden entscheiden sich für Menschen, denen sie vertrauen. Eine Website für Kanzleien und Berater muss zeigen, wer ihr seid, wofür ihr steht und wie die Zusammenarbeit abläuft – verständlich, ohne Fachchinesisch, mit einem einfachen Weg zum Erstgespräch.',
        'Clients choose people they trust. A website for law firms and consultants has to show who you are, what you stand for and how working together works – clearly, without jargon, with an easy way to book an intro call.'),
  probs=[('Austauschbare Seiten', 'Interchangeable websites', 'Stockfotos und Floskeln wie „kompetent und zuverlässig“ – so sieht fast jede Kanzlei-Website aus. Unterschiede sieht man nicht.', 'Stock photos and phrases like “competent and reliable” – almost every firm’s website looks like that. You can’t see any difference.'),
         ('Fachsprache schreckt ab', 'Jargon puts people off', 'Wer ein Problem hat, versteht Paragrafen und Fachbegriffe nicht – und sucht weiter, bis er eine verständliche Antwort findet.', 'People with a problem don’t understand legal terms and jargon – and keep searching until they find a clear answer.'),
         ('Termine nur per Telefon', 'Appointments by phone only', 'Zwischen zwei Mandantengesprächen bleibt keine Zeit für Rückrufe. Anfragen gehen verloren.', 'Between two client meetings there’s no time for callbacks. Enquiries get lost.')],
  must_h2=('Was eine Kanzlei-Website können muss.', 'What a law firm website needs to do.'),
  must=[('<b>Echte Menschen statt Stockfotos</b> – Team, Werte und Arbeitsweise sichtbar machen.', '<b>Real people instead of stock photos</b> – show your team, values and way of working.'),
        ('<b>Leistungen verständlich erklärt</b> – so, dass auch Laien wissen, ob sie richtig sind.', '<b>Services explained clearly</b> – so even non-experts know if they’re in the right place.'),
        ('<b>Erstgespräch online buchen</b> – über einen Kalender, der zu deinen Zeiten passt.', '<b>Book an intro call online</b> – via a calendar that fits your schedule.'),
        ('<b>SEO für deine Themen</b> – damit man dich bei „Steuerberater für Selbstständige“ &amp; Co. findet.', '<b>SEO for your topics</b> – so people find you for searches like “tax advisor for freelancers”.'),
        ('<b>Datenschutz und Pflichtangaben</b> – sauber umgesetzt, gerade bei Berufsträgern wichtig.', '<b>Data protection and mandatory details</b> – done properly, especially important for regulated professions.'),
        ('<b>Karriere-Seite</b> – für Fachkräfte und Auszubildende.', '<b>Careers page</b> – for professionals and trainees.')],
  ex=None,
  faq=[('Gibt es besondere Regeln für Kanzlei-Websites?', 'Are there special rules for law firm websites?', 'Ja – je nach Beruf gelten zusätzliche Pflichtangaben und Werberegeln, etwa Kammer und Berufsbezeichnung im Impressum. Ich setze sie technisch um; die inhaltliche Freigabe liegt bei dir.', 'Yes – depending on the profession there are additional mandatory details and advertising rules, such as the chamber and professional title in the legal notice. I implement them technically; final approval of the content is yours.'),
       ('Wer schreibt die Fachtexte?', 'Who writes the specialist copy?', 'Du lieferst das Fachwissen im Gespräch, ich mache daraus verständliche Texte. Fachliche Aussagen gibst du vor der Veröffentlichung frei.', 'You provide the expertise in our call, I turn it into clear copy. You approve specialist statements before publication.'),
       ('Lässt sich mein Kalender-Tool einbinden?', 'Can my calendar tool be integrated?', 'Ja, gängige Tools wie Calendly, Cal.com oder Microsoft Bookings lassen sich einbinden.', 'Yes, common tools like Calendly, Cal.com or Microsoft Bookings can be integrated.'),
       ('Arbeitest du auch mit mehreren Standorten?', 'Do you work with multiple locations?', 'Ja – dafür gibt es die Variante bis 10 Seiten, mit eigener Seite pro Standort.', 'Yes – there’s the up-to-10-pages option, with a separate page per location.')]),

 dict(slug='fitness', bundle='fitness', kontakt='Sport & Fitness', ref='rebote', nav=('Fitness & Sport', 'Fitness & sport'),
  title=('Website für Fitnessstudios, Trainer & Vereine | Scrollwerk', 'Websites for gyms, trainers & sports clubs | Scrollwerk'),
  desc=('Websites für Fitnessstudios, Personal Trainer, Yoga und Vereine: Kursplan, Preise, Probetraining online, Reel inklusive. Deutschlandweit – ab 1.590 €.',
        'Websites for gyms, personal trainers, yoga and sports clubs: class schedule, prices, online trial sessions, reel included. Germany-wide – from €1,590.'),
  kicker=('Webdesign für Fitness &amp; Sport', 'Web design for fitness &amp; sport'),
  h1=('Volle Kurse.<br>Neue Mitglieder.', 'Full classes.<br>New members.'),
  lead=('Wer mit dem Training anfangen will, braucht einen kleinen Schubs – und keine Hürden. Eine Website für Studios und Trainer muss Lust machen, Kursplan und Preise klar zeigen und das Probetraining so einfach machen wie möglich.',
        'People who want to start training need a little push – and no obstacles. A website for gyms and trainers has to get people excited, show the schedule and prices clearly and make the trial session as easy as possible.'),
  probs=[('Preise nur auf Nachfrage', 'Prices on request only', 'Viele Interessenten melden sich gar nicht erst, wenn sie nicht ungefähr wissen, was es kostet.', 'Many prospects never get in touch if they don’t roughly know what it costs.'),
         ('Kursplan als Foto oder PDF', 'Schedule as a photo or PDF', 'Am Handy unlesbar und schnell veraltet – und Mitglieder fragen ständig nach.', 'Unreadable on a phone and quickly out of date – and members keep asking.'),
         ('Instagram ohne Plan', 'Instagram without a plan', 'Ohne regelmäßige Clips sieht man nicht, wie gut die Stimmung im Studio ist.', 'Without regular clips nobody sees how good the atmosphere in your gym is.')],
  must_h2=('Was eine Studio-Website können muss.', 'What a gym website needs to do.'),
  must=[('<b>Kursplan fürs Handy</b> – aktuell, filterbar, ohne PDF.', '<b>Schedule built for mobile</b> – up to date, filterable, no PDF.'),
        ('<b>Preise und Mitgliedschaften</b> – klar und vergleichbar.', '<b>Prices and memberships</b> – clear and comparable.'),
        ('<b>Probetraining mit einem Klick</b> – als Anfrage oder direkt gebucht.', '<b>Trial session in one click</b> – as a request or booked directly.'),
        ('<b>Trainer und Team</b> – Gesichter schaffen Vertrauen.', '<b>Trainers and team</b> – faces build trust.'),
        ('<b>Reel inklusive</b> – ein Clip, der Lust aufs Training macht.', '<b>Reel included</b> – a clip that makes people want to train.'),
        ('<b>Google-Unternehmensprofil</b> – für „Fitnessstudio in der Nähe“.', '<b>Google Business Profile</b> – for “gym near me”.')],
  ex=('Zur Orientierung: das Konzept für einen Padel-Club – mit Online-Buchung, Kursanmeldung und Preisen zum Umschalten. So funktionieren auch Studio-Websites.', 'For reference: the concept for a padel club – with online booking, class sign-up and switchable prices. Gym websites work the same way.'),
  faq=[('Funktioniert das mit meiner Studio-Software?', 'Does it work with my gym software?', 'Gängige Systeme wie Eversports oder Magicline lassen sich einbinden. Ohne System gibt es eine Probetraining-Anfrage, die direkt bei dir ankommt.', 'Common systems like Eversports or Magicline can be integrated. Without a system there’s a trial request that goes straight to you.'),
       ('Ich bin Personal Trainer – brauche ich das ganze Paket?', 'I’m a personal trainer – do I need the whole package?', 'Nicht unbedingt. Für Einzelpersonen reicht oft ein Onepager ab 690 € – im Preisrechner kannst du dir das zusammenstellen.', 'Not necessarily. For individuals a one-pager from €690 is often enough – you can put it together in the price calculator.'),
       ('Kann ich den Kursplan selbst ändern?', 'Can I change the schedule myself?', 'Ja – oder du schickst mir die Änderung, im Betreuungspaket Plus ist das inklusive.', 'Yes – or you send me the change; it’s included in the Plus maintenance package.'),
       ('Macht ihr auch Clips für Instagram?', 'Do you also make clips for Instagram?', 'Ja – ein Werbeclip ist im Paket schon dabei, weitere gibt es ab 249 €. Laufende Social-Media-Betreuung biete ich nicht an.', 'Yes – one ad clip is already included in the package, more from €249. I don’t offer ongoing social media management.')]),

 dict(slug='kfz-werkstatt', bundle='kfz', kontakt='Handwerk & Lokales', ref=None, nav=('Kfz & Werkstatt', 'Car & garage'),
  title=('Website für Kfz-Werkstätten & Autohäuser | Scrollwerk', 'Websites for car garages & dealerships | Scrollwerk'),
  desc=('Websites für Kfz-Werkstätten und Autohäuser: Termine für Service, Reifen und TÜV online, WhatsApp-Button, Chatbot. Deutschlandweit – ab 1.590 €.',
        'Websites for car garages and dealerships: online appointments for service, tyres and MOT, WhatsApp button, chatbot. Germany-wide – from €1,590.'),
  kicker=('Webdesign für Kfz &amp; Werkstatt', 'Web design for car garages'),
  h1=('Volle Hebebühnen.<br>Weniger Anrufe.', 'Busy lifts.<br>Fewer calls.'),
  lead=('Reifenwechsel, Inspektion, TÜV: Kunden wollen schnell einen Termin – am liebsten ohne Warteschleife. Eine Werkstatt-Website muss Leistungen und Richtpreise zeigen, Termine annehmen und Fragen beantworten, während du in der Werkstatt stehst.',
        'Tyre changes, inspections, MOT: customers want an appointment fast – ideally without waiting on hold. A garage website has to show services and guide prices, take bookings and answer questions while you’re in the workshop.'),
  probs=[('Telefon klingelt im Minutentakt', 'The phone rings every minute', 'Zur Reifensaison steht das Telefon nicht still – und unter dem Auto kann niemand abnehmen.', 'In tyre season the phone never stops – and nobody can answer from under a car.'),
         ('Keine Preise, kein Vertrauen', 'No prices, no trust', 'Kunden haben Angst vor Überraschungen. Ohne Richtpreise rufen sie lieber bei der Kette an.', 'Customers fear surprises. Without guide prices they’d rather call a chain.'),
         ('Mechatroniker gesucht', 'Mechanics wanted', 'Gute Leute und Azubis sind schwer zu finden – und bewerben sich nicht per Post.', 'Good people and apprentices are hard to find – and don’t apply by post.')],
  must_h2=('Was eine Werkstatt-Website können muss.', 'What a garage website needs to do.'),
  must=[('<b>Online-Terminanfrage</b> – für Service, Reifen und TÜV, auch nach Feierabend.', '<b>Online appointment requests</b> – for service, tyres and MOT, even after hours.'),
        ('<b>Leistungen mit Richtpreisen</b> – schafft Vertrauen und spart Rückfragen.', '<b>Services with guide prices</b> – builds trust and saves questions.'),
        ('<b>WhatsApp-Button</b> – Kunden schicken Fragen und Fotos, du antwortest, wenn Zeit ist.', '<b>WhatsApp button</b> – customers send questions and photos, you reply when you have time.'),
        ('<b>Chat-Assistent</b> – nimmt Termine und Standardfragen auf.', '<b>Chat assistant</b> – takes bookings and standard questions.'),
        ('<b>Fahrzeugbestand</b> – für Autohäuser direkt eingebunden.', '<b>Vehicle stock</b> – integrated directly for dealerships.'),
        ('<b>Google-Unternehmensprofil</b> – für „Werkstatt in der Nähe“.', '<b>Google Business Profile</b> – for “garage near me”.')],
  ex=None,
  faq=[('Kann ich meinen Fahrzeugbestand von mobile.de anzeigen?', 'Can I show my vehicle stock from mobile.de?', 'Ja, viele Plattformen bieten Einbindungen. Wie das bei dir geht, kläre ich vor dem Angebot.', 'Yes, many platforms offer embeds. I’ll clarify how that works for you before the quote.'),
       ('Muss ich Preise angeben?', 'Do I have to show prices?', 'Nein, aber Richtpreise („ab …“) schaffen viel Vertrauen. Wir entscheiden gemeinsam, was sinnvoll ist.', 'No, but guide prices (“from …”) build a lot of trust. We decide together what makes sense.'),
       ('Wie kommen die Terminanfragen bei mir an?', 'How do appointment requests reach me?', 'Per E-Mail oder WhatsApp – du bestätigst den Termin, wenn es passt.', 'By email or WhatsApp – you confirm the appointment when it suits you.'),
       ('Hilft die Website bei der Suche nach Azubis?', 'Does the website help find apprentices?', 'Ja – mit Karriere-Seite, Bewerbung in 2 Minuten und auf Wunsch einem Recruiting-Reel.', 'Yes – with a careers page, a 2-minute application and, if you like, a recruiting reel.')]),

 dict(slug='hotel-ferienwohnung', bundle='hotel', kontakt='Gastronomie & Nightlife', ref=None, nav=('Hotel & Ferienwohnung', 'Hotels & holiday homes'),
  title=('Website für Hotels, Pensionen & Ferienwohnungen | Scrollwerk', 'Websites for hotels, guesthouses & holiday homes | Scrollwerk'),
  desc=('Websites für Hotels, Pensionen und Ferienwohnungen: mehr Direktbuchungen, Buchungssystem, zweisprachig, Galerie. Deutschlandweit – Festpreis ab 1.690 €.',
        'Websites for hotels, guesthouses and holiday homes: more direct bookings, booking system, bilingual, gallery. Germany-wide – fixed price from €1,690.'),
  kicker=('Webdesign für Hotels &amp; Ferienwohnungen', 'Web design for hotels &amp; holiday homes'),
  h1=('Direkt gebucht.<br>Ohne Provision.', 'Booked direct.<br>No commission.'),
  lead=('Buchungsportale bringen Gäste – und kassieren für jede Buchung mit. Eine eigene Website, die so gut aussieht wie deine Zimmer und das Buchen leicht macht, holt einen Teil dieser Buchungen direkt zu dir.',
        'Booking portals bring guests – and take a cut of every booking. Your own website that looks as good as your rooms and makes booking easy brings some of those bookings straight to you.'),
  probs=[('Hohe Portal-Provisionen', 'High portal commissions', 'Bei jeder Buchung über ein Portal geht ein Teil des Umsatzes verloren. Stammgäste buchen trotzdem dort, weil es einfacher ist.', 'Every booking via a portal loses part of the revenue. Regular guests still book there because it’s easier.'),
         ('Bilder wirken nicht', 'Pictures don’t work', 'Kleine, dunkle Fotos und lange Textblöcke – das Gefühl für den Ort kommt nicht rüber.', 'Small, dark photos and long blocks of text – the feel of the place doesn’t come across.'),
         ('Internationale Gäste', 'International guests', 'Ohne englische Version buchen Gäste aus dem Ausland lieber dort, wo sie alles verstehen.', 'Without an English version, guests from abroad prefer to book where they understand everything.')],
  must_h2=('Was eine Hotel-Website können muss.', 'What a hotel website needs to do.'),
  must=[('<b>Große Bilder und Galerie</b> – Zimmer, Frühstück, Umgebung.', '<b>Big images and gallery</b> – rooms, breakfast, surroundings.'),
        ('<b>Direkt buchen</b> – über dein Buchungssystem oder als Anfrage.', '<b>Book direct</b> – via your booking system or as a request.'),
        ('<b>Zweisprachig</b> – Deutsch und Englisch, weitere Sprachen möglich.', '<b>Bilingual</b> – German and English, more languages possible.'),
        ('<b>Lage und Anreise</b> – mit Karte, Parken und Ausflugstipps.', '<b>Location and arrival</b> – with map, parking and day-trip tips.'),
        ('<b>Digitale Gästemappe</b> – WLAN, Infos und Tipps per QR-Code.', '<b>Digital guest folder</b> – Wi-Fi, info and tips via QR code.'),
        ('<b>Google-Unternehmensprofil</b> – für Suchen nach Unterkünften in deiner Region.', '<b>Google Business Profile</b> – for searches for places to stay in your area.')],
  ex=None,
  faq=[('Kann ich mein Buchungssystem weiter nutzen?', 'Can I keep using my booking system?', 'Ja, gängige Systeme wie Smoobu, Beds24 oder Lodgify lassen sich einbinden. Ohne System gibt es ein Anfrageformular.', 'Yes, common systems like Smoobu, Beds24 or Lodgify can be integrated. Without a system there’s a request form.'),
       ('Lohnt sich das für eine einzelne Ferienwohnung?', 'Is it worth it for a single holiday home?', 'Oft ja – schon wenige Direktbuchungen sparen die Portal-Provision. Für eine einzelne Wohnung reicht meist die Variante bis 5 Seiten.', 'Often yes – just a few direct bookings save the portal commission. For a single apartment the up-to-5-pages option is usually enough.'),
       ('Kann ich Preise und Saisonzeiten selbst ändern?', 'Can I change prices and seasons myself?', 'Ja – oder du schickst mir die Änderung, im Betreuungspaket Plus ist das inklusive.', 'Yes – or you send me the change; it’s included in the Plus maintenance package.'),
       ('Machst du auch Fotos und Videos?', 'Do you also do photos and videos?', 'Videos und Reels mache ich selbst, für Fotoshootings vor Ort arbeite ich mit Fotografen zusammen.', 'I make videos and reels myself; for on-site photo shoots I work with photographers.')]),

]

KMU = dict(
  title=('Webdesign für KMU – Websites für kleine & mittlere Unternehmen | Scrollwerk', 'Web design for SMEs – websites for small & medium-sized businesses | Scrollwerk'),
  desc=('Webdesign für KMU: Websites, Relaunch und Online-Shops für kleine und mittlere Unternehmen – Festpreis, ein Ansprechpartner, deutschlandweit. Ab 690 €.',
        'Web design for SMEs: websites, relaunches and online shops for small and medium-sized businesses – fixed price, one contact, Germany-wide. From €690.'),
)

PROCESS = '''  <section class="process">
    <div class="section-head reveal"><p class="kicker">Ablauf</p><h2>In vier Schritten online.</h2></div>
    <ol class="steps">
      <li class="reveal"><b>01</b><h3>Kennenlernen</h3><p>15–30 Minuten, kostenlos. Du erzählst, ich frage nach: Was soll erreicht werden, für wen und bis wann?</p></li>
      <li class="reveal"><b>02</b><h3>Preis &amp; Entwurf</h3><p>Erst ein fester Preis, dann der erste Entwurf. Gebaut wird, wenn du zufrieden bist.</p></li>
      <li class="reveal"><b>03</b><h3>Umsetzung</h3><p>Design, Code, Schnitt und Sound. Zwischenstände kannst du jederzeit selbst anklicken.</p></li>
      <li class="reveal"><b>04</b><h3>Start &amp; danach</h3><p>Alles geht online, du bekommst sämtliche Dateien. Wenn du willst, bleibe ich an Bord.</p></li>
    </ol>
  </section>'''


def head(slug, title, desc, ld):
    return f'''<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<script src="i18n.js?v={V}"></script>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{t(title[0], title[1])}</title>
<meta name="description" content="{desc[0]}">
<link rel="canonical" href="https://scrollwerk.de/{slug}.html">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Scrollwerk">
<meta property="og:locale" content="de_DE">
<meta property="og:title" content="{title[0]}">
<meta property="og:description" content="{desc[0]}">
<meta property="og:url" content="https://scrollwerk.de/{slug}.html">
<meta property="og:image" content="https://scrollwerk.de/img/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#f6f5f0">
<link rel="icon" href="brand/scrollwerk-icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="brand/apple-touch-icon.png">
<link rel="preload" href="fonts/InterDisplay-Regular.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/InterDisplay-Black.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/InterDisplay-SemiBold.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/InterDisplay-Bold.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="styles.css?v={V}">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head>
<body data-page="branche">
<main>
'''


FOOT = f'''</main>
<script src="config.js?v={V}"></script>
<script src="data.js?v={V}"></script>
<script src="site.js?v={V}"></script>
</body>
</html>
'''


def crumbs(slug, name):
    items = [{"@type": "ListItem", "position": 1, "name": "Scrollwerk", "item": "https://scrollwerk.de/"},
             {"@type": "ListItem", "position": 2, "name": "Webdesign für KMU", "item": "https://scrollwerk.de/webdesign-kmu.html"}]
    if slug != 'webdesign-kmu':
        items.append({"@type": "ListItem", "position": 3, "name": name, "item": f"https://scrollwerk.de/{slug}.html"})
    return {"@type": "BreadcrumbList", "itemListElement": items}


def service(slug, name, price):
    return {"@type": "Service", "name": name, "serviceType": "Webdesign", "url": f"https://scrollwerk.de/{slug}.html",
            "provider": {"@id": "https://scrollwerk.de/#mika"}, "areaServed": {"@type": "Country", "name": "Deutschland"},
            "offers": {"@type": "Offer", "priceCurrency": "EUR", "priceSpecification": {"@type": "PriceSpecification", "minPrice": price, "priceCurrency": "EUR"}}}


def faq_html(items):
    out = ''.join(f'<details class="reveal"><summary>{t(q, qe)}</summary><p>{t(a, ae)}</p></details>' for q, qe, a, ae in items)
    return f'''  <section class="sec">
    <div class="sec-head reveal"><p class="kicker">{t('Häufige Fragen', 'Frequently asked questions')}</p><h2>{t('Gut zu wissen.', 'Good to know.')}</h2></div>
    <div class="faq-list" style="padding:0">{out}</div>
  </section>
'''


def other_links(cur):
    return f"""  <section class="sec">
    <div class="bp-more reveal"><p class="kicker">{t('Andere Branche?', 'A different industry?')}</p>
      <h3>{t('Ich baue Websites für jede Branche.', 'I build websites for every industry.')}</h3>
      <p>{t('Die Branchen-Pakete sind nur Beispiele, für die es schon fertige Konzepte gibt. Ist deine Branche nicht dabei, bekommst du trotzdem genau die Website, die du brauchst – frag einfach an.', 'The industry packages are just examples with ready-made concepts. If your industry isn’t listed, you still get exactly the website you need – just ask.')}</p>
      <div class="pm-cta"><a class="btn" href="kontakt.html">{t('Projekt anfragen', 'Start a project')}</a><a class="btn btn-ghost" href="webdesign-kmu.html">{t('Webdesign für KMU', 'Web design for SMEs')}</a></div>
    </div>
  </section>
"""


def example(s):
    if not s.get('ref'):
        return f"""<div class="bp-note reveal"><p class="kicker">{t('Beispiele', 'Examples')}</p><h3>{t('Für diese Branche zeige ich dir Beispiele im Erstgespräch.', 'For this industry I’ll show you examples in our intro call.')}</h3><p>{t('Ein eigenes Konzeptprojekt gibt es hier noch nicht. Was eine gute Website ausmacht, siehst du aber an den Konzepten aus anderen Branchen – Aufbau, Tempo und Anfrage-Wege lassen sich übertragen.', 'There’s no dedicated concept project here yet. But you can see what makes a good website in the concepts from other industries – structure, speed and enquiry paths carry over.')}</p><a class="btn btn-ghost" href="arbeiten.html">{t('Konzepte ansehen', 'View concepts')}</a></div>"""
    p = PROJ[s['ref']]
    return f"""<figure class="bp-ex reveal">
        <button class="feature-media web pcard" style="--c:{p['color']};border-radius:26px" data-project="{p['id']}" aria-label="{t(p['title'] + ' ansehen', 'View ' + p['title'])}">{img(p['id'], 0, t('Konzeptprojekt ' + p['title'], 'Concept project ' + p['title']))}</button>
        <figcaption><b>{t('Konzeptprojekt', 'Concept project')} · {p['title']}</b><span>{t(*s['ex'])}</span></figcaption>
      </figure>"""


def branche_page(s):
    b = BUNDLES[s['bundle']]; slug = 'webdesign-' + s['slug']
    name_de = s['kicker'][0]
    ld = {"@context": "https://schema.org", "@graph": [service(slug, html.unescape(name_de), b['base']), crumbs(slug, html.unescape(name_de))]}
    out = head(slug, s['title'], s['desc'], ld)
    t(s['desc'][0], s['desc'][1])
    kq = s['kontakt'].replace(' & ', '+%26+').replace(' ', '+')
    out += f'''  <section class="phero">
    <p class="kicker reveal">{t(*s['kicker'])}</p>
    <h1 class="reveal">{t(*s['h1'])}</h1>
    <p class="lead reveal">{t(*s['lead'])}</p>
    <div class="hero-cta reveal"><a class="btn" href="kontakt.html?branche={kq}">{t('Projekt anfragen', 'Start a project')}</a><a class="btn btn-ghost" href="pakete.html#{b['id']}">{t(f"Paket {b['name']} ab {eur(b['base'])}", f"{b['name']} package from €{b['base']:,}")}</a></div>
    <p class="bp-trust reveal">{t('Aus Bielefeld · deutschlandweit · Festpreis vor Projektstart', 'From Bielefeld · Germany-wide · fixed price before the project starts')}</p>
  </section>

  <section class="sec">
    <div class="sec-head reveal"><p class="kicker">{t('Kennst du das?', 'Sound familiar?')}</p><h2>{t('Hier geht gerade Geschäft verloren.', 'This is where business is being lost.')}</h2></div>
    <div class="values">{''.join(f'<div class="reveal"><i>{i + 1}</i><b>{t(a, ae)}</b><p>{t(c, ce)}</p></div>' for i, (a, ae, c, ce) in enumerate(s['probs']))}</div>
  </section>

  <section class="sec">
    <div class="feature">
      <div class="reveal">
        <p class="kicker">{t('Was deine Website können muss', 'What your website needs to do')}</p>
        <h2>{t(*s['must_h2'])}</h2>
        <ul class="check">{''.join(f'<li>{t(a, ae)}</li>' for a, ae in s['must'])}</ul>
      </div>
      {example(s)}
    </div>
  </section>

  <section class="sec">
    <div class="bp-pack reveal" style="--c:{b['color']}">
      <div>
        <p class="kicker">{t('Branchen-Paket', 'Industry package')}</p>
        <h2>{t(f"Paket {b['name']}", f"{b['name']} package")}</h2>
        <p class="lead">{t(b['tagline'], '')}</p>
        <p class="bp-price"><small>{t('ab', 'from')}</small> {eur(b['base'])}</p>
        <p class="bp-worth">{t(f"Einzeln gebucht {eur(b['worth'])} – im Paket günstiger.", f"Booked separately €{b['worth']:,} – cheaper as a package.")}</p>
      </div>
      <div>
        <ul class="check">{''.join(f'<li>{t(x, "")}</li>' for x in b['incl'])}</ul>
        <div class="pm-cta"><a class="btn" href="pakete.html#{b['id']}">{t('Paket zusammenstellen', 'Configure package')}</a><a class="btn btn-ghost" href="kontakt.html?branche={kq}">{t('Projekt anfragen', 'Start a project')}</a></div>
      </div>
    </div>
  </section>

{PROCESS}

{faq_html(s['faq'])}{other_links(s['slug'])}'''
    out += FOOT
    open(os.path.join(ROOT, slug + '.html'), 'w').write(out)
    return slug


def kmu_page():
    slug = 'webdesign-kmu'
    ld = {"@context": "https://schema.org", "@graph": [service(slug, 'Webdesign für KMU', 690), crumbs(slug, '')]}
    out = head(slug, KMU['title'], KMU['desc'], ld); t(*KMU['desc'])
    cards = ''.join(f'''<a class="bp-card reveal" href="webdesign-{s['slug']}.html" style="--c:{BUNDLES[s['bundle']]['color']}"><span class="bp-ic">{BUNDLES[s['bundle']]['icon']}</span><b>{t(*s['nav'])}</b><small>{t(BUNDLES[s['bundle']]['fits'], FITS_EN.get(BUNDLES[s['bundle']]['fits'], ''))}</small><em>{t(f"ab {eur(BUNDLES[s['bundle']]['base'])}", f"from €{BUNDLES[s['bundle']]['base']:,}")}</em></a>''' for s in SEITEN)
    pk = PAKETE
    packs = ''.join(f'''<div class="reveal"><b>{t('Paket ' + n, n + ' package')}</b><span class="bp-pk-price"><small>{t('ab', 'from')}</small> {eur(pk[n]['price'])}</span><p>{t(pk[n]['text'], '')}</p></div>''' for n in ('Starter', 'Business', 'Launch'))
    out += f'''  <section class="phero">
    <p class="kicker reveal">{t('Webdesign für kleine &amp; mittlere Unternehmen', 'Web design for small &amp; medium-sized businesses')}</p>
    <h1 class="reveal">{t('Websites für KMU.<br>Gebaut für Anfragen.', 'Websites for SMEs.<br>Built for enquiries.')}</h1>
    <p class="lead reveal">{t('Für Betriebe jeder Branche, die gute Arbeit machen und online mehr daraus machen wollen: eine Website, die gefunden wird, Vertrauen schafft und Anfragen bringt. Ohne Agentur-Overhead, ohne Baukasten, ohne dass du dich selbst um Technik kümmern musst.', 'For businesses in every industry that do good work and want to make more of it online: a website that gets found, builds trust and brings in enquiries. No agency overhead, no website builder, no need to deal with the tech yourself.')}</p>
    <div class="hero-cta reveal"><a class="btn" href="kontakt.html">{t('Projekt anfragen', 'Start a project')}</a><a class="btn btn-ghost" href="preise.html#rechner">{t('Preis berechnen', 'Calculate price')}</a></div>
    <p class="bp-trust reveal">{t('Aus Bielefeld · deutschlandweit · Festpreis vor Projektstart', 'From Bielefeld · Germany-wide · fixed price before the project starts')}</p>
  </section>

  <section class="sec">
    <div class="sec-head reveal"><p class="kicker">{t('Warum Scrollwerk', 'Why Scrollwerk')}</p><h2>{t('Gemacht für KMU.', 'Made for SMEs.')}</h2></div>
    <div class="values">
      <div class="reveal"><i>1:1</i><b>{t('Ein Ansprechpartner', 'One contact')}</b><p>{t('Du sprichst direkt mit dem, der deine Website baut – keine Weitergabe, keine Abstimmung über mehrere Ebenen.', 'You talk directly to the person building your website – no handovers, no coordination across several levels.')}</p></div>
      <div class="reveal"><i>€</i><b>{t('Festpreis, der gilt', 'A fixed price that holds')}</b><p>{t('Nach dem Erstgespräch steht der Preis fest. Im Paket ist es günstiger als einzeln.', 'After the intro call the price is fixed. A package is cheaper than booking separately.')}</p></div>
      <div class="reveal"><i>↗</i><b>{t('Gebaut für Anfragen', 'Built for enquiries')}</b><p>{t('Schnell, auf Handy und Desktop, auffindbar bei Google – und jede Seite führt zu einem klaren nächsten Schritt.', 'Fast, on mobile and desktop, findable on Google – and every page leads to a clear next step.')}</p></div>
    </div>
  </section>

  <section class="sec">
    <div class="sec-head reveal"><p class="kicker">{t('Beispiele', 'Examples')}</p><h2>{t('Für einige Branchen schon fertig gedacht.', 'Already thought through for some industries.')}</h2>
      <p class="lead">{t('Für diese Branchen gibt es fertige Pakete – günstiger als einzeln. Sie sind Beispiele, keine Grenze: Ich baue Websites für jede Branche.', 'For these industries there are ready-made packages – cheaper than booking separately. They’re examples, not limits: I build websites for every industry.')}</p></div>
    <div class="bp-cards">{cards}<a class="bp-card bp-card-any reveal" href="kontakt.html" style="--c:#6A3BFF"><span class="bp-ic">?</span><b>{t('Deine Branche', 'Your industry')}</b><small>{t('Nicht dabei? Kein Problem.', 'Not listed? No problem.')}</small><em>{t('Einfach anfragen', 'Just ask')}</em></a></div>
  </section>

  <section class="sec">
    <div class="sec-head reveal"><p class="kicker">{t('Für alle anderen', 'For everyone else')}</p><h2>{t('Passt für fast jedes Unternehmen.', 'Fits almost any business.')}</h2>
      <p class="lead">{t('Dienstleister, Kanzleien, Agenturen, Vereine, Start-ups: Die meisten Projekte passen in eines der allgemeinen Pakete – oder du stellst dir im Preisrechner selbst etwas zusammen.', 'Service providers, law firms, agencies, associations, start-ups: most projects fit one of the general packages – or you put together your own in the price calculator.')}</p></div>
    <div class="bp-packs">{packs}</div>
    <div class="pm-cta reveal" style="margin-top:22px"><a class="btn" href="preise.html#rechner">{t('Zum Preisrechner', 'To the price calculator')}</a><a class="btn btn-ghost" href="preise.html">{t('Alle Preise', 'All prices')}</a></div>
  </section>

{PROCESS}

{faq_html([
  ('Was kostet eine Website für ein kleines Unternehmen?', 'How much does a website for a small business cost?', 'Ein Onepager startet bei 690 €, eine Website mit bis zu 5 Seiten bei 1.290 €. Nach dem Erstgespräch bekommst du einen Festpreis. Im Paket mit Werbeclips oder Chatbot wird es günstiger als einzeln.', 'A one-pager starts at €690, a website with up to 5 pages at €1,290. After the intro call you get a fixed price. As a package with ad clips or a chatbot it’s cheaper than booking separately.'),
  ('Wie lange dauert es bis zur fertigen Website?', 'How long until the website is finished?', 'Ein Onepager ist meist in 1–2 Wochen fertig, eine Website mit mehreren Seiten in 2–4 Wochen. Am meisten hängt davon ab, wie schnell Texte und Fotos bereitstehen.', 'A one-pager is usually done in 1–2 weeks, a multi-page website in 2–4 weeks. It mostly depends on how quickly copy and photos are ready.'),
  ('Muss ich mich danach selbst um die Technik kümmern?', 'Do I have to take care of the tech afterwards?', 'Nein. Auf Wunsch übernehme ich Hosting, Updates und Backups ab 29 € im Monat – im Paket Plus inklusive kleiner Änderungen.', 'No. If you like, I take care of hosting, updates and backups from €29 a month – with small changes included in the Plus package.'),
  ('Arbeitest du nur in Bielefeld?', 'Do you only work in Bielefeld?', 'Nein, deutschlandweit. Abgestimmt wird per Video, Telefon oder WhatsApp. In Bielefeld und Umgebung komme ich auf Wunsch auch vorbei.', 'No, all over Germany. We coordinate via video, phone or WhatsApp. In and around Bielefeld I’m happy to drop by in person.'),
])}'''
    out += FOOT
    open(os.path.join(ROOT, slug + '.html'), 'w').write(out)
    return slug


if __name__ == '__main__':
    pages = [kmu_page()] + [branche_page(s) for s in SEITEN]
    # Englische Texte: nur Paare mit englischem Wert (Paket-Inhalte aus data.js sind dort schon übersetzt)
    pairs = {k: v for k, v in EN.items() if v}
    p = os.path.join(ROOT, 'i18n-en.js'); s = open(p).read()
    s = re.sub(r'/\*BRANCHEN-START\*/.*?/\*BRANCHEN-ENDE\*/\n', '', s, flags=re.S)
    block = '/*BRANCHEN-START*/\n' + ''.join(json.dumps(k, ensure_ascii=False) + ': ' + json.dumps(v, ensure_ascii=False) + ',\n' for k, v in pairs.items()) + '/*BRANCHEN-ENDE*/\n'
    s = s.replace('window.I18N_EN = {\n', 'window.I18N_EN = {\n' + block, 1)
    open(p, 'w').write(s)
    print('Seiten:', ', '.join(pages), '| EN-Einträge:', len(pairs))
