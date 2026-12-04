#!/bin/bash
# Nimmt die drei Website-Demos neu auf (aktueller Stand der Seite) und baut Web-Fassungen + Poster.
cd "$(dirname "$0")"
export BASE=http://localhost:8767/
P=../../portfolio
run_dev() {
  python3 compose.py $1 > comp-$1.log 2>&1 && python3 music.py $1 >> comp-$1.log 2>&1 && cp out/scrollwerk-demo-$1.mp4 ../final/scrollwerk-website-demo-$2.mp4 &&
  ffmpeg -v error -y -i ../final/scrollwerk-website-demo-$2.mp4 -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -profile:v high -movflags +faststart -c:a aac -b:a 128k $P/video/demo-$2.mp4 &&
  ffmpeg -v error -y -ss 1.2 -i $P/video/demo-$2.mp4 -frames:v 1 out/poster-$2.png && python3 -c "from PIL import Image; Image.open('out/poster-$2.png').convert('RGB').save('$P/img/spots/demo-$2.webp',quality=82,method=6)" && echo "OK $1" >> neu.log
}
echo START > neu.log
node record.js phone > rec-phone.log 2>&1 && run_dev phone handy
node record.js tablet > rec-tablet.log 2>&1 && run_dev tablet tablet
node record.js desktop > rec-desktop.log 2>&1 && run_dev desktop desktop
echo FERTIG >> neu.log
