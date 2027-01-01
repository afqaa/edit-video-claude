#!/usr/bin/env bash
# bash pilih.sh folder-suara-mentah : potong, ubah nada ikut watak, simpan dalam suara/
set -euo pipefail; S="$1"; O="$(dirname "$0")/suara"
v(){ # nama fail mula tamat nada(separuh nada, mengubah suara sekali) laju
  r=$(python3 -c "print(2**($5/12))"); t=$(python3 -c "print($6/2**($5/12))")
  ffmpeg -y -loglevel error -i "$S/$2.wav" -af "atrim=$3:$4,asetpts=PTS-STARTPTS,aresample=48000,asetrate=48000*$r,aresample=48000,atempo=$t,silenceremove=start_periods=1:start_threshold=-38dB,afade=t=in:d=0.01,areverse,silenceremove=start_periods=1:start_threshold=-38dB,afade=t=in:d=0.05,areverse,highpass=f=90,acompressor=threshold=-20dB:ratio=3" -ac 1 -ar 44100 -c:a pcm_s16le "$O/$1.wav"; }
# Detektif: nada tinggi macam kartun
v siapa vo/siapa_2 0 1.78 5 1.0
v mulut vo2/mulut_0 0 2.6 5 1.12
v sudu vo2/sudu_1 0 2.15 5 1.08
v beli2 vo2/beli2_2 0 3.35 4 1.05
v cepat vo2/cepat_2 0 2.05 4 1.0
# Abang: nada rendah. Mak: tinggi sikit. Kucing: garau dan perlahan. Aku: asal
v bukan vo3/bukanB_0 0 1.25 -3 1.05
v misai vo2/misai_2 0 1.4 -3 1.0
v mak vo3/makB_1 0 1.7 2 1.0
v nampak vo/nampak_0 0 1.1 -5 0.95
v kau vo/kau_0 0 0.7 -5 0.95
v mengigau vo2/mengigau_0 0 1.75 0 0.9
v rupanya vo/rupanya_0 0 1.0 0 0.9
