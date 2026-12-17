#!/bin/bash
set -eu
mkdir -p tests/rig
for name in "${@:-skin}"; do
 files="sisters/$name.cpp"
 if [ "$name" = skin ]; then files="sisters/deform.cpp sisters/light.cpp"; fi
 g++ -std=c++17 -O3 -ffast-math -march=native -shared -fPIC $files -o "tests/rig/$name.new.so"
 mv "tests/rig/$name.new.so" "tests/rig/$name.so"
done
