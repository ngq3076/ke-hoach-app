#!/usr/bin/env bash
# Tải các nguồn mở để dựng kho từ (cần git, curl, npm). Dùng: bash fetch-sources.sh <thư mục mới>
# Sau đó: node build.mjs --src <thư mục đó> && node check-data.mjs
set -euo pipefail
dest=${1:?"Cách dùng: bash fetch-sources.sh <thư mục mới>"}
here=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$dest"
cd "$dest"

clone() { # <url> <commit> <thư mục>
  git clone --quiet --filter=blob:none "$1" "$3"
  git -C "$3" -c advice.detachedHead=false checkout --quiet "$2"
}

clone https://github.com/openlanguageprofiles/olp-en-cefrj d4e45b75b38f27b30dfc5c44d8c571aec7e7092f src-cefrj
clone https://github.com/meokisama/EVDictionaryGUI 39fccbed7148e93b501eddedda944a2b23ee7914 src-evdict
clone https://github.com/kbatsuren/MorphyNet 378144f64df58c78db5245af19d16a511ccecf3a src-morph/repo
clone https://github.com/en-wl/wordlist 92f7c7b7943e0f51d29a267cb5f402d5ed78f28b src-scowl
clone https://github.com/stefan-it/nmt-en-vi 93193ddf269449c98495e3455b2bb261b4851234 src-iwslt/repo

mkdir -p src-iwslt/txt src-freq src-wordnet src-cmu
tar -xzf src-iwslt/repo/data/train-en-vi.tgz -C src-iwslt/txt --no-same-owner train.en train.vi
curl -fsSL -o src-freq/en_50k.txt https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/en/en_50k.txt
(cd src-wordnet && npm pack --silent wordnet-db@3.1.14 >/dev/null && tar -xzf wordnet-db-3.1.14.tgz --no-same-owner)
(cd src-cmu && npm pack --silent cmu-pronouncing-dictionary@3.0.0 >/dev/null && tar -xzf cmu-pronouncing-dictionary-3.0.0.tgz --no-same-owner)

# Dừng ngay nếu nguồn đã đổi so với lúc dựng kho.
sha256sum -c "$here/sources.sha256"
echo "Xong: $(pwd)"
