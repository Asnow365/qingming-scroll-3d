#!/usr/bin/env bash
# Contact frames for checking the edit without encoding a full movie.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p demo/cache
node demo/extract.cjs
DEMO_FRAMES=70,155,250,298,331,359,376,441,471,510,551,633,691,759,816 node demo/cache/shot.cjs set
g++ -std=c++17 -O3 -march=native -ffast-math demo/lantern.cpp -o demo/cache/preview
demo/cache/preview 960 408 0 864 70 155 250 298 331 359 376 441 471 510 551 633 691 759 816
python3 demo/finish.py --proof
