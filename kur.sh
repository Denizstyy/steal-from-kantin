#!/usr/bin/env bash
# Steal from Kantin: Linux kurulumu. Yönetici (sudo) gerekmez, yalnızca ev klasörüne yazar.
#   Kur / güncelle: curl -fsSL https://raw.githubusercontent.com/Denizstyy/steal-from-kantin/main/kur.sh | bash
#   Kaldır:         curl -fsSL https://raw.githubusercontent.com/Denizstyy/steal-from-kantin/main/kur.sh | bash -s -- --kaldir
set -euo pipefail

main() {
  local REPO="Denizstyy/steal-from-kantin" AD="steal-from-kantin" EV="45.8.2" ARCH SUM
  local DATA="${XDG_DATA_HOME:-$HOME/.local/share}" BIN="$HOME/.local/bin"
  local DIR="$DATA/$AD" DESK="$DATA/applications/$AD.desktop" ICON="$DATA/icons/hicolor/256x256/apps/$AD.png"
  hata() { echo "Hata: $*" >&2; exit 1; }

  if [ "${1:-}" = "--kaldir" ]; then
    rm -rf "$DIR"; rm -f "$BIN/$AD" "$DESK" "$ICON"
    echo "Oyun kaldırıldı. Kaydın duruyor: ${XDG_CONFIG_HOME:-$HOME/.config}/$AD"; return
  fi

  [ "$(uname -s)" = Linux ] || hata "bu betik yalnızca Linux içindir."
  case "$(uname -m)" in
    x86_64) ARCH=x64; SUM=fac4e412c83c71d4fe78c098aba46486db84e76e7511bce28dfe914ee2c737a3 ;;
    aarch64) ARCH=arm64; SUM=95495383472fad0dd0ad369db46ec53b59ec74b47ce44efc3f67011b8b31eecc ;;
    *) hata "desteklenmeyen işlemci: $(uname -m)" ;;
  esac
  local c; for c in curl tar sha256sum; do command -v "$c" >/dev/null || hata "$c kurulu değil."; done
  command -v unzip >/dev/null || command -v bsdtar >/dev/null || command -v python3 >/dev/null || hata "unzip kurulu değil."

  mkdir -p "$DIR" "$BIN" "$(dirname "$DESK")" "$(dirname "$ICON")"
  TMP="$(mktemp -d "$DIR/.kur.XXXXXX")"; trap 'rm -rf "$TMP"' EXIT

  echo "Oyun indiriliyor..."
  mkdir "$TMP/repo"
  if [ -n "${KANTIN_KAYNAK:-}" ]; then cp -r "$KANTIN_KAYNAK/source" "$KANTIN_KAYNAK/linux" "$TMP/repo/"   # yerel deneme
  else curl -fsSL "https://github.com/$REPO/archive/refs/heads/main.tar.gz" | tar -xz -C "$TMP/repo" --strip-components=1; fi
  mkdir "$TMP/oyun"; cp "$TMP/repo/linux/"* "$TMP/oyun/"; cp -r "$TMP/repo/source" "$TMP/oyun/source"

  if [ "$(cat "$DIR/motor/version" 2>/dev/null || true)" != "$EV" ]; then
    echo "Pencere motoru (Electron $EV) indiriliyor, yaklaşık 120 MB, yalnızca ilk kurulumda..."
    curl -fL --progress-bar -o "$TMP/e.zip" "https://github.com/electron/electron/releases/download/v$EV/electron-v$EV-linux-$ARCH.zip"
    echo "$SUM  $TMP/e.zip" | sha256sum -c --status || hata "indirilen dosya bozuk, yeniden dene."
    mkdir "$TMP/motor"
    if command -v unzip >/dev/null; then unzip -q "$TMP/e.zip" -d "$TMP/motor"
    elif command -v bsdtar >/dev/null; then bsdtar -xf "$TMP/e.zip" -C "$TMP/motor"
    else python3 -m zipfile -e "$TMP/e.zip" "$TMP/motor"; fi
    chmod +x "$TMP/motor/electron" "$TMP/motor/chrome_crashpad_handler" 2>/dev/null || true
    [ -x "$TMP/motor/electron" ] || hata "motor açılamadı."
    printf %s "$EV" > "$TMP/motor/version"
    rm -rf "$DIR/motor"; mv "$TMP/motor" "$DIR/motor"
  fi
  rm -rf "$DIR/oyun"; mv "$TMP/oyun" "$DIR/oyun"

  cat > "$BIN/$AD" <<SON
#!/usr/bin/env bash
# Bazı dağıtımlar (ör. Ubuntu 24.04) Chromium korumalı alanını engeller; yalnızca o zaman kapatılır.
S=()
if [ "\$(id -u)" = 0 ] || [ "\$(cat /proc/sys/kernel/apparmor_restrict_unprivileged_userns 2>/dev/null)" = 1 ] || ! unshare -Ur true 2>/dev/null; then S=(--no-sandbox); fi
exec "$DIR/motor/electron" "\${S[@]}" "$DIR/oyun" "\$@"
SON
  chmod +x "$BIN/$AD"
  cp "$DIR/oyun/icon.png" "$ICON"
  cat > "$DESK" <<SON
[Desktop Entry]
Type=Application
Name=Steal from Kantin
Comment=3D okul ve gizlilik oyunu
Exec="$BIN/$AD"
Icon=$AD
Categories=Game;
StartupWMClass=$AD
SON
  command -v update-desktop-database >/dev/null && update-desktop-database "$(dirname "$DESK")" 2>/dev/null || true

  if command -v ldd >/dev/null; then
    local EKSIK; EKSIK="$(ldd "$DIR/motor/electron" 2>/dev/null | awk '/not found/{print $1}' | sort -u | tr '\n' ' ' || true)"
    [ -z "$EKSIK" ] || echo "Uyarı: sisteminde şu kütüphaneler eksik, paket yöneticinle kur: $EKSIK"
  fi
  echo "Kuruldu! Uygulama menüsünden \"Steal from Kantin\" aç."
  case ":$PATH:" in *":$BIN:"*) echo "Ya da terminale yaz: $AD" ;; *) echo "Ya da terminale yaz: $BIN/$AD" ;; esac
}
main "$@"
