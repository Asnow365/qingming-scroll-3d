#!/usr/bin/env bash
# Re-render the original cuts and mix, then add the letter and credits.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p demo/cache
export OPENBLAS_NUM_THREADS=1
if [[ ! -s demo/score.wav ]]; then python3 demo/score.py; fi
node demo/extract.cjs
node demo/cache/shot.cjs set-only
g++ -std=c++17 -O3 -ffast-math -march=native demo/lantern.cpp -o demo/cache/render
node demo/cache/shot.cjs stream | DEMO_STREAM=1 demo/cache/render 2336 1012 0 864 | ffmpeg -hide_banner -loglevel error -y -filter_threads 1 -f rawvideo -video_size 2336x1012 -pixel_format rgb24 -framerate 24 -i - -vf "crop=2304:980,scale=1920:816:flags=lanczos:out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p" -an -threads 2 -preset veryfast -crf 12 -c:v libx264 -pix_fmt yuv420p -g 48 -color_primaries bt709 -colorspace bt709 -color_trc bt709 -movflags +frag_keyframe+empty_moov+default_base_moof demo/cache/cut.mp4
python3 demo/finish.py --native
