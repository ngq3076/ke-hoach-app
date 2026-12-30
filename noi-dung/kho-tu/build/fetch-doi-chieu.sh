#!/usr/bin/env bash
# Tải nguồn đối chiếu phiên âm. Dùng: bash fetch-doi-chieu.sh <thư mục mới>
# Dựng lại từ đầu: build.mjs --tho, doi-chieu.py, build.mjs, build-links.mjs (các bước ở README.md, mục Kiểm thử).
set -euo pipefail
mkdir -p "${1:?thiếu thư mục}" && cd "$1"
get() { git clone --quiet "https://github.com/$1" "$3" && git -C "$3" -c advice.detachedHead=false checkout --quiet "$2"; }
get open-dict-data/ipa-dict 972cd67dd5f96bc5660e28070cde26e3928abcd7 ipa-dict
get JoseLlarena/Britfone 1062be14adc96c358f2087ac5449d72130c7a6f4 Britfone
