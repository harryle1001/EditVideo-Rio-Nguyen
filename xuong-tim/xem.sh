#!/bin/bash
# bash xem.sh TênClip : bản xem 1080p30 từ goi/, không cần máy nhà
set -e; T=$1; R=ra/$T/xem; mkdir -p $R; cp goi/$T/tl.json ra/tl.json
python3 -m http.server 8097 --bind 127.0.0.1 >/dev/null 2>&1 & W=$!; trap "kill $W" EXIT; sleep 1
N=$(python3 -c "import json;print(round(json.load(open('goi/$T/tl.json'))['end']*30)*2)"); Q=$((N/8*2)); : > $R/l.txt; P=()
for i in 0 1 2 3; do B=$(((i+1)*Q)); [ $i = 3 ] && B=$N; node quay-xem.js 8097 $((i*Q)) $B $R/$i.mp4 & P+=($!); echo "file '$i.mp4'" >> $R/l.txt; done
for p in ${P[@]}; do wait $p; done
ffmpeg -v error -y -f concat -i $R/l.txt -i goi/$T/am.flac -c:v libx264 -preset fast -crf 21 -c:a aac -b:a 192k -shortest -movflags +faststart $R/$T.mp4
node anh.js 8097 $R 99999; ffmpeg -v error -y -i $R/99999.jpg -vf scale=1920:-2 -q:v 3 $R/bia.jpg; ffprobe -v error -show_entries format=duration,size -of csv=p=0 $R/$T.mp4
