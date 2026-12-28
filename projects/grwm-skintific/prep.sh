#!/bin/bash
# Flip (betulkan tulisan songsang), cerahkan sedikit tanpa ubah warna produk, 1080x1920. Guna: prep.sh <folder klip asal>
S="$1"; O="$(dirname "$0")/remotion/public/clips"; mkdir -p "$O"
one(){ n=$1; case $n in 4790) g="curves=all='0/0 0.5/0.515 1/1'"; t=8.2;; 4758|4759) g="curves=all='0/0 0.5/0.53 1/1'"; t=3.2;; *) g="curves=all='0/0 0.25/0.27 0.5/0.55 1/1'"; t=20;; esac
 case $n in 4784) t=11.5;; 4786) t=13.7;; 4788) t=11;; 4780) t=17.5;; esac
 ffmpeg -v error -y -i "$S"/*IMG_$n.* -t $t -an -vf "hflip,scale=1080:1920:flags=lanczos,unsharp=5:5:0.35,$g,fps=60,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset ultrafast -crf 14 -g 15 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart "$O/$n.mp4"; }
export -f one; export S O
printf '%s\n' 4785 4780 4788 4786 4784 4787 4790 4758 4777 4759 | xargs -P 3 -I{} bash -c 'one {}'
