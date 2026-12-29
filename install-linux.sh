#!/usr/bin/env bash
set -Eeuo pipefail

REPO_ZIP="https://github.com/Denizstyy/steal-from-kantin/archive/refs/heads/main.zip"
WORK_DIR="$(mktemp -d)"
cleanup() { rm -rf "$WORK_DIR"; }
trap cleanup EXIT

if ! command -v apt-get >/dev/null 2>&1; then
  echo "Bu kurulum betiği Ubuntu, Debian ve Zorin OS içindir."
  exit 1
fi

echo "[1/6] Gerekli sistem paketleri kuruluyor..."
sudo apt-get update
sudo apt-get install -y curl ca-certificates unzip git build-essential

echo "[2/6] Node.js 22 kuruluyor..."
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs

echo "[3/6] Güncel oyun indiriliyor..."
curl -fL "$REPO_ZIP" -o "$WORK_DIR/game.zip"
unzip -q "$WORK_DIR/game.zip" -d "$WORK_DIR"
PROJECT="$WORK_DIR/steal-from-kantin-main"

if [ ! -f "$PROJECT/linux/package.json" ] || [ ! -f "$PROJECT/linux/main.js" ] || [ ! -d "$PROJECT/source" ]; then
  echo "Proje dosyaları beklenen yapıda değil; kurulum durduruldu."
  exit 1
fi

echo "[4/6] Oyun dosyaları hazırlanıyor..."
rm -rf "$PROJECT/linux/source"
cp -a "$PROJECT/source" "$PROJECT/linux/source"

echo "[5/6] Linux paketi derleniyor..."
cd "$PROJECT/linux"
npm install
npm run build:linux

DEB="$(find dist -maxdepth 1 -type f -name '*.deb' -print -quit)"
if [ -z "$DEB" ]; then
  echo "Derleme tamamlandı ancak .deb paketi bulunamadı."
  exit 1
fi

echo "[6/6] Steal from Kantin kuruluyor..."
sudo apt-get install -y "$DEB"

echo "Kurulum tamamlandı. Uygulamalar menüsünden 'Steal from Kantin' uygulamasını açabilirsin."
