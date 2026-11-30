/* Sofort-Check: Website-URL rein → Google PageSpeed Insights (Handy-Messung) → Noten, Ladezeit, Screenshot
   und die drei größten Probleme in verständlichem Deutsch. Ohne Erfolg (Limit, Fehler) → persönlicher Gratis-Check.
   Schlüssel: config.js → psiKey (kostenlos in der Google Cloud Console, auf die eigene Domain beschränken). */
(() => {
  const C = window.CONFIG || {};
  const { esc } = window.SITE;
  const host = document.getElementById('instant');
  if (!host) return;

  // Lighthouse-Prüfungen → Klartext (Problem, was es bedeutet, was hilft)
  const T = {
    'largest-contentful-paint': ['Der Hauptinhalt erscheint zu spät', 'Besucher sehen {v} lang fast nichts – viele springen vorher ab.', 'Bilder verkleinern, Code entschlacken, schnelleres Hosting.'],
    'first-contentful-paint': ['Die Seite bleibt anfangs weiß', 'Erst nach {v} erscheint überhaupt etwas.', 'Wichtige Inhalte zuerst laden, blockierende Dateien entfernen.'],
    'speed-index': ['Die Seite baut sich langsam auf', 'Bis die Seite fertig aussieht, vergehen {v}.', 'Bilder optimieren und unnötige Skripte entfernen.'],
    'total-blocking-time': ['Die Seite reagiert träge', 'Klicks und Wischen hängen beim Laden ({v} blockiert).', 'Weniger und schlankeres JavaScript.'],
    'cumulative-layout-shift': ['Inhalte springen beim Laden', 'Texte und Buttons verrutschen – man tippt schnell daneben.', 'Feste Größen für Bilder, Werbung und Schriften.'],
    'render-blocking-resources': ['Dateien blockieren den Seitenaufbau', 'Der Browser muss erst Skripte und Styles laden, bevor er etwas zeigt.', 'Wichtiges direkt einbetten, den Rest später laden.'],
    'uses-optimized-images': ['Bilder sind unnötig groß', 'Die Fotos kosten Ladezeit und Datenvolumen.', 'Bilder komprimieren und passend zuschneiden.'],
    'modern-image-formats': ['Bilder im veralteten Format', 'JPG/PNG statt modernem WebP/AVIF – meist doppelt so schwer.', 'Bilder in WebP oder AVIF ausliefern.'],
    'uses-responsive-images': ['Bilder größer als nötig', 'Die Seite lädt Bilder in viel höherer Auflösung, als angezeigt wird.', 'Für jede Bildschirmgröße die passende Bildgröße.'],
    'offscreen-images': ['Alle Bilder laden sofort', 'Auch Bilder ganz unten werden direkt geladen.', 'Bilder erst laden, wenn man hinscrollt.'],
    'unused-javascript': ['Unnötiger Code wird mitgeladen', 'Ein großer Teil des JavaScripts wird gar nicht gebraucht.', 'Baukasten-Ballast und alte Plugins entfernen.'],
    'unused-css-rules': ['Unnötige Styles bremsen', 'Viel CSS wird geladen, aber nicht genutzt.', 'Nur das CSS laden, das die Seite braucht.'],
    'server-response-time': ['Der Server antwortet langsam', 'Schon die erste Antwort des Servers dauert zu lange.', 'Schnelleres Hosting oder Caching.'],
    'uses-text-compression': ['Dateien werden nicht komprimiert', 'Texte, Skripte und Styles gehen unkomprimiert übers Netz.', 'Komprimierung (gzip/brotli) auf dem Server aktivieren.'],
    'uses-long-cache-ttl': ['Wiederkehrende Besucher laden alles neu', 'Der Browser darf kaum etwas zwischenspeichern.', 'Sinnvolle Cache-Zeiten einstellen.'],
    'total-byte-weight': ['Die Seite ist sehr schwer', 'Insgesamt {v} – unterwegs im Mobilfunknetz oder mit schwachem WLAN eine Geduldsprobe.', 'Bilder, Videos und Skripte verschlanken.'],
    'third-party-summary': ['Fremd-Dienste bremsen die Seite', 'Externe Widgets, Tracker oder Plugins kosten Ladezeit.', 'Nur behalten, was wirklich gebraucht wird.'],
    'dom-size': ['Die Seite ist überladen', 'Sehr viele Elemente – das macht sie langsam und schwer zu pflegen.', 'Aufbau vereinfachen.'],
    'viewport': ['Nicht fürs Handy eingerichtet', 'Die Seite skaliert am Handy nicht richtig.', 'Mobile Darstellung einrichten.'],
    'font-size': ['Schrift am Handy zu klein', 'Besucher müssen zoomen, um etwas zu lesen.', 'Lesbare Schriftgrößen fürs Handy.'],
    'tap-targets': ['Buttons am Handy zu klein', 'Links liegen zu eng – man tippt daneben.', 'Größere Buttons mit mehr Abstand.'],
    'target-size': ['Buttons am Handy zu klein', 'Links liegen zu eng – man tippt daneben.', 'Größere Buttons mit mehr Abstand.'],
    'color-contrast': ['Text ist schlecht lesbar', 'Zu wenig Kontrast zwischen Schrift und Hintergrund.', 'Kontraststärkere Farben.'],
    'image-alt': ['Bilder ohne Beschreibung', 'Google versteht die Bilder nicht – und Screenreader auch nicht.', 'Alternativtexte für alle Bilder.'],
    'meta-description': ['Keine Beschreibung für Google', 'In den Suchergebnissen steht kein gezielter Text unter deinem Namen.', 'Eine überzeugende Meta-Beschreibung schreiben.'],
    'document-title': ['Kein Seitentitel', 'Google und Browser-Tabs zeigen keinen sinnvollen Titel.', 'Klare Titel für jede Seite.'],
    'link-text': ['Links ohne aussagekräftigen Text', '„Hier klicken“ hilft weder Google noch Besuchern.', 'Links beschreibend benennen.'],
    'crawlable-anchors': ['Google kann Links nicht folgen', 'Einige Links sind für Suchmaschinen unsichtbar.', 'Echte Links statt Skript-Klicks.'],
    'is-crawlable': ['Google darf die Seite nicht lesen', 'Die Seite ist für Suchmaschinen gesperrt.', 'Sperre (noindex/robots.txt) prüfen.'],
    'http-status-code': ['Die Seite meldet einen Fehler', 'Der Server liefert keinen sauberen Status.', 'Server-Einstellungen prüfen.'],
    'is-on-https': ['Keine sichere Verbindung', 'Browser warnen Besucher – das kostet Vertrauen.', 'SSL-Zertifikat (https) einrichten.'],
    'errors-in-console': ['Die Seite hat technische Fehler', 'Im Hintergrund laufen Fehler, die Funktionen stören können.', 'Fehler im Code beheben.'],
    'heading-order': ['Überschriften sind durcheinander', 'Die Struktur ist für Google schwer zu verstehen.', 'Saubere Überschriften-Reihenfolge.'],
    'label': ['Formularfelder ohne Beschriftung', 'Anfragen werden unnötig schwer gemacht.', 'Jedes Feld klar beschriften.'],
  };
  const CAT = [['performance', 'Ladezeit'], ['seo', 'Google'], ['accessibility', 'Bedienbarkeit'], ['best-practices', 'Technik']];
  const SKIP = new Set(['manual', 'notApplicable', 'informative']);

  const normUrl = v => {
    v = (v || '').trim(); if (!v) return '';
    if (!/^https?:\/\//i.test(v)) v = 'https://' + v;
    try { const u = new URL(v); if (!/\./.test(u.hostname)) return ''; return u.href; } catch { return ''; }
  };
  const col = s => s >= 90 ? '#12a37a' : s >= 50 ? '#e8762a' : '#e0263b';

  host.innerHTML = `
    <form class="ic-form" id="icForm" novalidate>
      <label class="ic-field"><span class="vh">Deine Website</span>
        <input id="icUrl" type="text" inputmode="url" autocomplete="url" spellcheck="false" placeholder="deine-website.de" required></label>
      <button class="btn" type="submit" id="icGo">Jetzt prüfen</button>
    </form>
    <p class="ic-note">Kostenlos, ohne Anmeldung. Gemessen werden Handy- und Desktop-Ansicht über Google PageSpeed Insights – dabei wird die eingegebene Adresse an Google übertragen (<a href="datenschutz.html#sofort-check">Datenschutz</a>).</p>
    <div class="ic-out" id="icOut" aria-live="polite"></div>`;
  const form = host.querySelector('#icForm'), inp = host.querySelector('#icUrl'), out = host.querySelector('#icOut'), go = host.querySelector('#icGo');

  const loading = url => {
    const steps = ['Seite wird aufgerufen …', 'Handy- und Desktop-Ansicht werden gemessen …', 'Ladezeit wird ausgewertet …', 'Google-Faktoren werden geprüft …', 'Ergebnis wird aufbereitet …'];
    out.innerHTML = `<div class="ic-load"><div class="ic-spin"></div><div><b>${esc(new URL(url).hostname)}</b><span id="icStep">${steps[0]}</span><small>Dauert meist 15–40 Sekunden.</small></div></div>`;
    let i = 0; const st = out.querySelector('#icStep');
    return setInterval(() => { i = Math.min(steps.length - 1, i + 1); st.textContent = steps[i]; }, 6000);
  };

  const fail = (url, why) => {
    out.innerHTML = `<div class="ic-fail"><b>Der automatische Check ist gerade nicht möglich.</b><p>${esc(why)} Kein Problem – ich schaue mir <b>${esc(url ? new URL(url).hostname : 'deine Seite')}</b> persönlich an und schicke dir innerhalb von 48 Stunden ein kurzes Video mit den drei wichtigsten Verbesserungen.</p>
      <a class="btn" href="#form" data-prefill>Persönlichen Gratis-Check anfordern →</a></div>`;
    prefillLink(out.querySelector('[data-prefill]'), url, '');
  };

  const prefillLink = (a, url, summary) => a && a.addEventListener('click', () => {
    const f = document.getElementById('form'); if (!f) return;
    const w = f.querySelector('input[name=Pruefen][value=Website]'); if (w) w.checked = true;
    const l = f.querySelector('[name=Links]'); if (l && url) l.value = url;
    const z = f.querySelector('[name=Ziel]'); if (z && summary) z.value = summary;
  });

  const measure = async (url, strategy) => {
    const q = new URLSearchParams({ url, strategy, locale: 'de' });
    CAT.forEach(([c]) => q.append('category', c));
    if (C.psiKey) q.set('key', C.psiKey);
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 90000);
    try {
      const res = await fetch('https://www.googleapis.com/pagespeedonline/v5/runPagespeed?' + q, { signal: ctl.signal });
      const j = await res.json();
      if (!res.ok || j.error) {
        const m = (j.error && j.error.message) || '';
        throw new Error(res.status === 429 || /quota/i.test(m) ? 'Der Prüfdienst ist gerade ausgelastet.' : /FAILED_DOCUMENT_REQUEST|ERRORED_DOCUMENT_REQUEST|DNS|resolve/i.test(m) ? 'Die Seite war nicht erreichbar – stimmt die Adresse?' : 'Die Seite konnte nicht gemessen werden.');
      }
      return j.lighthouseResult;
    } catch (e) { throw e.name === 'AbortError' ? new Error('Die Messung hat zu lange gedauert.') : e; }
    finally { clearTimeout(to); }
  };
  const run = async url => {
    go.disabled = true; const timer = loading(url);
    try {
      const [m, d] = await Promise.allSettled([measure(url, 'mobile'), measure(url, 'desktop')]);
      if (m.status === 'rejected' && d.status === 'rejected') throw m.reason;
      render(url, { mobile: m.value || null, desktop: d.value || null });
    } catch (e) {
      fail(url, e.message || 'Unbekannter Fehler.');
    } finally { clearInterval(timer); go.disabled = false; }
  };

  const panel = (url, lh, mode, hidden) => {
    const A = lh.audits || {}, cats = lh.categories || {};
    const sc = Object.fromEntries(CAT.map(([k]) => [k, cats[k] ? Math.round((cats[k].score || 0) * 100) : null]));
    const perf = sc.performance ?? 0;
    const verdict = perf >= 90 && (sc.seo ?? 100) >= 90 ? ['Stark!', 'Deine Seite ist technisch gut aufgestellt. Jetzt geht es um Wirkung: Bringt sie auch Anfragen?']
      : perf >= 50 ? ['Da geht noch einiges.', 'Deine Seite funktioniert – aber sie verschenkt Besucher. Die drei größten Bremsen findest du unten.']
      : ['Hier verlierst du Kunden.', (mode === 'mobile' ? 'Am Handy' : 'Am Desktop') + ' ist deine Seite deutlich zu langsam. Viele Besucher springen ab, bevor sie dein Angebot überhaupt sehen.'];
    const lcp = A['largest-contentful-paint'], cls = A['cumulative-layout-shift'], tbw = A['total-byte-weight'];
    const dv = a => { if (!a) return '–'; if (a === tbw) { const n = a.numericValue || (parseFloat(String(a.displayValue || '').replace(/[^\d,]/g, '').replace(',', '.')) * 1024); return n ? (n / 1048576).toFixed(1).replace('.', ',') + ' MB' : String(a.displayValue || '–').replace(/^[^:]*:\s*/, ''); } return a.displayValue || '–'; };
    const metric = (a, label, good) => a ? `<div class="ic-m"><b style="color:${col(Math.round((a.score || 0) * 100))}">${esc(dv(a))}</b><span>${label}</span><small>${good}</small></div>` : '';
    // Probleme: nicht bestanden, in der Übersetzungstabelle, sortiert nach möglicher Zeitersparnis bzw. Schwere
    const issues = Object.entries(A).filter(([id, a]) => T[id] && a && !SKIP.has(a.scoreDisplayMode) && a.score !== null && a.score < 0.9)
      .map(([id, a]) => ({ id, a, w: ((a.details && a.details.overallSavingsMs) || 0) + (1 - a.score) * 900 + (/(largest-contentful|cumulative|viewport|is-on-https|is-crawlable)/.test(id) ? 1500 : 0) }))
      .sort((x, y) => y.w - x.w);
    const seen = new Set(); const top = [];
    for (const it of issues) { const k = T[it.id][0]; if (seen.has(k)) continue; seen.add(k); top.push(it); if (top.length === 3) break; }
    const shot = A['final-screenshot'] && A['final-screenshot'].details && A['final-screenshot'].details.data;
    const summary = `${mode === 'mobile' ? 'Handy' : 'Desktop'}: Ladezeit ${sc.performance ?? '–'}/100, Google ${sc.seo ?? '–'}/100${lcp ? `, Hauptinhalt nach ${lcp.displayValue}` : ''}. Größte Probleme: ${top.map(t => T[t.id][0]).join('; ') || 'keine großen'}.`;
    const dev = mode === 'mobile' ? 'am Handy' : 'am Desktop';
    return { summary, html: `
      <div class="ic-panel" data-mode="${mode}"${hidden ? ' hidden' : ''}>
        <div class="ic-top">
          ${shot ? `<div class="${mode === 'mobile' ? 'ic-phone' : 'ic-laptop'}"><img src="${shot}" alt="So sieht ${esc(new URL(url).hostname)} ${dev} aus"></div>` : ''}
          <div class="ic-sum">
            <p class="ic-host">${esc(new URL(url).hostname)} · gemessen ${dev}</p>
            <h3>${verdict[0]}</h3><p class="ic-verdict">${verdict[1]}</p>
            <div class="ic-scores">${CAT.map(([k, l]) => sc[k] == null ? '' : `<div class="ic-ring" style="--p:${sc[k]};--c:${col(sc[k])}"><b>${sc[k]}</b><span>${l}</span></div>`).join('')}</div>
          </div>
        </div>
        <div class="ic-metrics">
          ${metric(lcp, 'bis der Hauptinhalt da ist', 'gut: unter 2,5 s')}
          ${metric(cls, 'Verrutschen beim Laden', 'gut: unter 0,1')}
          ${metric(tbw, 'Datenmenge der Seite', 'je weniger, desto besser')}
        </div>
        ${top.length ? `<h4 class="ic-h">Die ${top.length === 1 ? 'größte Bremse' : `${top.length} größten Bremsen`}</h4>
        <ol class="ic-issues">${top.map((t, i) => { const [h, what, fix] = T[t.id]; return `<li><i>${i + 1}</i><div><b>${esc(h)}</b><p>${esc(what.replace('{v}', t.id === 'total-byte-weight' ? dv(tbw) : t.a.displayValue || ''))}</p><small><em>Lösung:</em> ${esc(fix)}</small></div></li>`; }).join('')}</ol>
        ${issues.length > 3 ? `<p class="ic-more">+ ${issues.length - 3} weitere Punkte gefunden.</p>` : ''}` : `<p class="ic-verdict">Keine großen technischen Bremsen gefunden. 👏</p>`}
      </div>` };
  };

  const render = (url, R) => {
    const modes = ['mobile', 'desktop'].filter(m => R[m]);
    const P = modes.map((m, i) => panel(url, R[m], m, i > 0));
    const summary = 'Sofort-Check – ' + P.map(p => p.summary).join(' | ');
    const score = m => { const c = R[m] && R[m].categories && R[m].categories.performance; return c ? Math.round((c.score || 0) * 100) : null; };
    out.innerHTML = `
      <div class="ic-res">
        ${modes.length > 1 ? `<div class="ic-tabs" role="tablist" aria-label="Ergebnis für">${modes.map((m, i) => `<button type="button" role="tab" data-mode="${m}" aria-selected="${!i}">${m === 'mobile' ? 'Handy' : 'Desktop'} <i style="--c:${col(score(m))}">${score(m)}</i></button>`).join('')}</div>`
          : `<p class="ic-only">Nur ${modes[0] === 'mobile' ? 'die Handy-Ansicht' : 'die Desktop-Ansicht'} konnte gemessen werden – die andere Messung war gerade nicht möglich.</p>`}
        ${P.map(p => p.html).join('')}
        <div class="ic-cta">
          <div><b>Soll ich das für dich fixen?</b><span>Du bekommst einen kostenlosen Fix-Plan als kurzes Video – mit Festpreis, falls du es umsetzen lassen willst.</span></div>
          <a class="btn" href="#form" data-prefill>Kostenlosen Fix-Plan anfordern →</a>
        </div>
        <button class="ic-again" type="button">Andere Seite prüfen</button>
        <p class="ic-src">Messwerte: Google PageSpeed Insights (Lighthouse), Handy- und Desktop-Simulation. Werte schwanken je nach Messung leicht.</p>
      </div>`;
    const tabs = [...out.querySelectorAll('.ic-tabs button')], panels = [...out.querySelectorAll('.ic-panel')];
    tabs.forEach(t => t.addEventListener('click', () => { tabs.forEach(x => x.setAttribute('aria-selected', x === t)); panels.forEach(p => p.hidden = p.dataset.mode !== t.dataset.mode); }));
    prefillLink(out.querySelector('[data-prefill]'), url, summary);
    out.querySelector('.ic-again').addEventListener('click', () => { out.innerHTML = ''; inp.value = ''; inp.focus(); });
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    const url = normUrl(inp.value);
    if (!url) { out.innerHTML = '<p class="ic-err">Bitte gib eine Website-Adresse ein, z. B. <b>deinbetrieb.de</b>.</p>'; inp.focus(); return; }
    inp.value = url.replace(/^https:\/\//, '').replace(/\/$/, '');
    run(url);
  });
  const pre = new URLSearchParams(location.search).get('url');
  if (pre) { inp.value = pre; form.requestSubmit(); }
  window.SITE.instantCheck = { render, run };      // für Tests
})();
