#!/usr/bin/env bash
set -euo pipefail

app=io.github.SteveBenner.Angio
here="$(cd "$(dirname "$0")" && pwd)"
home="${HOME:?}"
data="${XDG_DATA_HOME:-}"
[ -n "$data" ] || data="$home/.local/share"
config="${XDG_CONFIG_HOME:-}"
[ -n "$config" ] || config="$home/.config"
bin="$home/.local/bin"
entry="$data/applications/$app.desktop"
sides="16 24 32 48 64 128 256"
host=io.github.stevebenner.angio.json
firefox_hosts="$HOME/.mozilla/native-messaging-hosts"
chrome_hosts="$config/google-chrome/NativeMessagingHosts"
chromium_hosts="$config/chromium/NativeMessagingHosts"
extension="$data/angio/browser"
extension_files="manifest.json background.js content.js icons/16.png icons/32.png icons/48.png icons/128.png"
guide="$HOME/.local/share/doc/angio/relay.md"
keys=org.gnome.settings-daemon.plugins.media-keys
binding=/org/gnome/settings-daemon/plugins/media-keys/custom-keybindings/angio/

put() {
  local from="$1" to="$2" mode="$3"
  mkdir -p "$(dirname "$to")"
  install -m "$mode" "$from" "$to.new"
  mv -f "$to.new" "$to"
}

put_manifest() {
  local to="$extension/manifest.json" key line
  key="$(grep -v -e '-----' "$here/../../browser/public-key.txt" | tr -d '\n')"
  while IFS= read -r line || [ -n "$line" ]; do
    printf '%s\n' "$line"
    if [ "$line" = "{" ] && [ -n "$key" ]; then
      printf '  "key": "%s",\n' "$key"
      key=""
    fi
  done <"$here/../../browser/manifest.json" >"$to.new"
  chmod 644 "$to.new"
  mv -f "$to.new" "$to"
}

put_host() {
  local from="$here/../browser/$1/$host" to="$2/$host" line
  mkdir -p "$2"
  while IFS= read -r line || [ -n "$line" ]; do
    printf '%s\n' "${line//@ANGIO_PROGRAM@/"$bin/angio"}"
  done <"$from" >"$to.new"
  chmod 644 "$to.new"
  mv -f "$to.new" "$to"
}

drop_shortcut() {
  local list
  command -v gsettings >/dev/null || return 0
  list="$(gsettings get "$keys" custom-keybindings 2>/dev/null)" || return 0
  case "$list" in
  *"'$binding'"*) ;;
  *) return 0 ;;
  esac
  list="${list//"'$binding', "/}"
  list="${list//", '$binding'"/}"
  list="${list//"'$binding'"/}"
  if [ "$list" = "[]" ]; then list="@as []"; fi
  gsettings set "$keys" custom-keybindings "$list"
  gsettings reset-recursively "$keys.custom-keybinding:$binding"
}

case "${1:-}" in
install)
  program="${2:?usage: install.sh install PROGRAM}"
  [ -f "$program" ] || { echo "no such program: $program" >&2; exit 1; }
  case "$bin" in
  *['"`$\%']*) echo "this home folder's path cannot be written into a menu entry: $bin" >&2; exit 1 ;;
  esac
  put "$program" "$bin/angio" 755
  put "$here/../../relay/README.md" "$guide" 644
  for part in $extension_files; do put "$here/../../browser/$part" "$extension/$part" 644; done
  put_manifest
  for side in $sides; do
    put "$here/icons/$side.png" "$data/icons/hicolor/${side}x$side/apps/$app.png" 644
  done
  mkdir -p "$(dirname "$entry")"
  while IFS= read -r line; do
    case "$line" in
    Exec=*) printf 'Exec="%s/angio"\n' "$bin" ;;
    *) printf '%s\n' "$line" ;;
    esac
  done <"$here/angio.desktop" >"$entry.new"
  chmod 644 "$entry.new"
  mv -f "$entry.new" "$entry"
  if [ -d "$HOME/.mozilla" ] || [ -d "$HOME/snap/firefox/common/.mozilla" ]; then
    put_host firefox "$firefox_hosts"
  fi
  if [ -d "$config/google-chrome" ]; then put_host chrome "$chrome_hosts"; fi
  if [ -d "$config/chromium" ]; then put_host chrome "$chromium_hosts"; fi
  echo "installed $bin/angio"
  if "$bin/angio" status >/dev/null 2>&1; then
    echo "Angio is still running the earlier program. Quit it from its icon and start it again."
  fi
  ;;
uninstall)
  if [ -x "$bin/angio" ]; then "$bin/angio" quit >/dev/null 2>&1 || true; fi
  drop_shortcut
  rm -f "$guide"
  rmdir "$(dirname "$guide")" 2>/dev/null || true
  for part in $extension_files; do rm -f "$extension/$part"; done
  rmdir "$extension/icons" "$extension" "$data/angio" 2>/dev/null || true
  rm -f "$bin/angio" "$entry" "$config/autostart/angio.desktop"
  for side in $sides; do
    rm -f "$data/icons/hicolor/${side}x$side/apps/$app.png"
  done
  rm -f "$firefox_hosts/$host" "$chrome_hosts/$host" "$chromium_hosts/$host"
  echo "removed the program, its guide, menu entry, icons, shortcut, login entry, browser manifests, and the extension's folder"
  echo "your clips in ~/.angio and their key in the keyring are kept"
  ;;
*)
  echo "usage: install.sh install PROGRAM | uninstall" >&2
  exit 2
  ;;
esac
