#!/usr/bin/env bash
# Veröffentlicht portfolio/ auf GitHub Pages unter https://scrollwerk.de
# gh-pages-Wurzel = Inhalt von portfolio/, plus CNAME und Weiterleitungen für alte Links (…/Motion-/portfolio/…, /kryo/).
set -euo pipefail
cd "$(dirname "$0")"
W="${DEPLOY_DIR:-$(mktemp -d)}"
git fetch -q origin gh-pages
git worktree add -q "$W" origin/gh-pages --detach
( cd "$W" && git rm -rq --ignore-unmatch . )   # alten Stand aus dem Index nehmen, danach neu befüllen
cp -r portfolio/. "$W/"
echo "scrollwerk.de" > "$W/CNAME"
touch "$W/.nojekyll"
redirect() {  # $1 = alter Pfad (Datei), $2 = neues Ziel (absolut)
  mkdir -p "$(dirname "$W/$1")"
  printf '<!doctype html><meta charset="utf-8"><title>Weiterleitung</title><meta name="robots" content="noindex"><link rel="canonical" href="%s"><meta http-equiv="refresh" content="0; url=%s"><script>location.replace("%s"+location.hash)</script><a href="%s">Weiter zu Scrollwerk</a>\n' "$2" "$2" "$2" "$2" > "$W/$1"
}
# alte Adressen unter /portfolio/… → neue Adressen
( cd portfolio && find . -name '*.html' ) | sed 's#^\./##' | while read -r f; do
  t="/${f}"; t="${t%index.html}"; redirect "portfolio/$f" "$t"
done
redirect "kryo/index.html" "/projekte/kryo/"
redirect "kryo/pablo.html" "/projekte/kryo/pablo.html"
redirect "projekte/redbull/index.html" "/projekte/voltix/"
redirect "projekte/la-mome-plage/index.html" "/arbeiten.html"
cd "$W"
git add -A
git commit -qm "Deploy: scrollwerk.de

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01RuMRP4ZNcFiZCnMHWe6esT" || echo "nichts zu deployen"
git push -q origin HEAD:gh-pages
cd - >/dev/null
git worktree remove --force "$W"
echo DEPLOYED
