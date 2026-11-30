#!/bin/bash
# Läuft nach den Aufnahmen: Demo-Videos schneiden + Ton, Web-Fassungen, Reels 1 & 2
cd "$(dirname "$0")"
P=../../portfolio
run_dev() { # $1 = desktop|tablet|phone, $2 = Dateiname-Kürzel
  python3 compose.py $1 > comp-$1.log 2>&1 && python3 music.py $1 >> comp-$1.log 2>&1 && cp out/scrollwerk-demo-$1.mp4 ../final/scrollwerk-website-demo-$2.mp4 &&
  ffmpeg -v error -y -i ../final/scrollwerk-website-demo-$2.mp4 -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -profile:v high -movflags +faststart -c:a aac -b:a 128k $P/video/demo-$2.mp4 &&
  ffmpeg -v error -y -ss 1.2 -i $P/video/demo-$2.mp4 -frames:v 1 out/poster-$2.png && python3 -c "from PIL import Image; Image.open('out/poster-$2.png').convert('RGB').save('$P/img/spots/demo-$2.webp',quality=82,method=6)" && echo "OK $1" >> nach.log
}
until grep -q "fertig" rec-phone.log && grep -q "fertig" rec-tablet.log; do sleep 15; done
run_dev phone handy
python3 reels.py 1 > reel1.log 2>&1 && python3 reels_music.py 1 >> reel1.log 2>&1 && echo "OK reel1" >> nach.log
python3 reels.py 2 > reel2.log 2>&1 && python3 reels_music.py 2 >> reel2.log 2>&1 && echo "OK reel2" >> nach.log
run_dev tablet tablet
until grep -q "fertig" rec-desktop.log; do sleep 15; done
run_dev desktop desktop
echo FERTIG >> nach.log
