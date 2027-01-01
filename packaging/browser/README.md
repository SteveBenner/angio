# Angio in the browser

The extension in `browser/` lets Angio send a clip to an open Claude or ChatGPT chat. It works in Firefox 128 or later, Chrome, and Chromium.

## The host manifest

The browser starts Angio through a small file named `io.github.stevebenner.angio.json`. Copy the file for your browser from here, and put the full path of the `angio` program in place of `@ANGIO_PROGRAM@`.

Linux:

| Browser | Copy | Into |
|---|---|---|
| Firefox | `firefox/io.github.stevebenner.angio.json` | `~/.mozilla/native-messaging-hosts/` |
| Firefox from Snap | `firefox/io.github.stevebenner.angio.json` | `~/.mozilla/native-messaging-hosts/` |
| Chrome | `chrome/io.github.stevebenner.angio.json` | `~/.config/google-chrome/NativeMessagingHosts/` |
| Chromium | `chrome/io.github.stevebenner.angio.json` | `~/.config/chromium/NativeMessagingHosts/` |

The Snap build of Firefox on Ubuntu starts the program through the system, which may ask once whether Firefox may run Angio. Choose to allow it. This has not been tried yet.

macOS:

| Browser | Copy | Into |
|---|---|---|
| Firefox | `firefox/io.github.stevebenner.angio.json` | `~/Library/Application Support/Mozilla/NativeMessagingHosts/` |
| Chrome | `chrome/io.github.stevebenner.angio.json` | `~/Library/Application Support/Google/Chrome/NativeMessagingHosts/` |
| Chromium | `chrome/io.github.stevebenner.angio.json` | `~/Library/Application Support/Chromium/NativeMessagingHosts/` |

## Load the extension

On Linux, `packaging/linux/install.sh` puts the extension in `~/.local/share/angio/browser`. Use that folder in place of `browser/` below.

Firefox: open `about:debugging#/runtime/this-firefox`, choose "Load Temporary Add-on", and pick `browser/manifest.json`. Firefox removes a temporary add-on when it closes. A lasting install needs a file signed by Mozilla.

Chrome and Chromium: open `chrome://extensions`, turn on "Developer mode", choose "Load unpacked", and pick the `browser/` folder. The installed copy on Linux holds the public key from `browser/public-key.txt`, which gives the extension its fixed ID. If you load `browser/` from the repository instead, first add that key, on one line, as `"key"` to `manifest.json`.

Then reload the chat pages that were already open.

## How Angio knows that a browser started it

The browser adds its own arguments and no others.

| Browser | Arguments |
|---|---|
| Firefox | the path of the host manifest, then `angio@stevebenner.github.io` |
| Chrome and Chromium | `chrome-extension://piilepphfncagghdjpmjellecdflfmhm/` |

`angio.browser_host.started_by` returns `Ours` for these, `Other` for any other extension or origin, and `Direct` for everything else.
