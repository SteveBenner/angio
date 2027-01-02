# Angio

Angio moves context between your devices, apps, and agents. Copy something, press the shortcut, and send it on: into the app you came from, to another computer, to an AI chat, or to a coding agent. Text, images, links, colors, and files all work.

In medicine, angio- means vessel: what carries blood to where it is needed. This one does that with whatever you just copied.

- **It keeps everything you copy.** Search the whole history as you type, and pin, bundle, or turn clips into snippets.
- **Agents can use it, within limits.** The `angio` command lets an agent search, read, and add clips. It cannot edit or delete them, and clips that look like secrets are hidden from it unless you allow them.
- **It is yours.** The history is encrypted on your disk. Devices sync through a small relay that you host, which stores only encrypted records. There is no account, no public service, and no AI model inside.

Angio is written in [Blood](https://github.com/anomalyco/blood). It is young: read [Platforms](#platforms) and [Limits](#limits) before you rely on it.

## Platforms

| System | State in 0.9.0 |
|---|---|
| Ubuntu 26.04 with GNOME on Wayland | Used on a laptop and a desktop computer, and checked in a separate desktop session without a screen |
| macOS | Written and compiled, never run |
| iPhone, Windows | Planned. See [ROADMAP.md](ROADMAP.md) |

Sync runs between two real computers with a relay behind HTTPS. A new clip took about one second each way, and clips added while the relay was stopped arrived within a minute of its return. The browser extension was checked with stand-ins for the chat sites.

## Install on Ubuntu

Download `angio-0.9.0-linux-x86_64.tar.gz` from the [releases](https://github.com/SteveBenner/angio/releases), then:

```sh
tar xzf angio-0.9.0-linux-x86_64.tar.gz
angio-0.9.0/packaging/linux/install.sh install angio-0.9.0/angio
~/.local/bin/angio
```

`packaging/linux/install.sh uninstall` stops Angio and removes the program. Your clips and their key stay.

## Use

| Key | What it does |
|---|---|
| Super+Shift+V | Open or close the panel. Choose any other keys in the first start or in Settings |
| Type | Search the whole history |
| Up, Down, Alt+1 to Alt+9 | Pick a clip |
| Enter | Paste it into the app you came from |
| Tab | Send to: an AI chat, another device, plain text, copy, a bundle for agents, pin, title, mark as sensitive or safe, delete |
| Click, double-click | Select a clip, or copy it and close the panel |
| Drag the search bar's edge or the footer | Move the panel |
| Drag a bottom corner | Resize the panel |
| Drag the line between the clips and the preview | Give one of them more room |
| Hold Alt | Show a covered secret |
| Escape | Close |

Angio remembers the panel's place, size, and divider on this device.

A new picture in `Pictures/Screenshots` becomes a clip by itself. Ubuntu's own screenshots are copied too and stay one clip. Turn this off with **Save new screenshots** in the settings.

**Settings, Appearance** sets how Angio looks: theme, size, opacity, corners, twelve ways to open, every color, a gradient of up to eight colors, and your own presets. A preview shows each change at once, clicking an opening plays it with the real panel, and Angio says when a text gets hard to read.

The settings hold the size limit, mirrors, devices, snippets, ignored apps, and the appearance. Deleting everything or a date range takes a 3 second hold, and letting go early keeps every clip.

### The first start on GNOME

- GNOME asks once whether Angio may use the shortcut and once whether it may press the paste keys for you. Without the second permission, Enter copies the clip and you press Ctrl+V.
- The chooser refuses keys that something else already uses, such as Ctrl+Shift+V in terminals, and names what holds them.
- When the desktop offers no shortcut service, Angio adds an entry to GNOME's own keyboard shortcuts.
- Write down the recovery code. It opens a mirror on a new computer.

## The command

| Command | What it does |
|---|---|
| `angio` | Start Angio, and open the panel |
| `angio start` | Start it without a window |
| `angio list`, `angio find TEXT` | Newest clips, or a search. `--json` for programs |
| `angio show ID` or `latest` | One clip in full |
| `angio bundle ID` | A bundle as Markdown, with the source and time of each clip |
| `angio add` | Append a clip from standard input or a file |
| `angio copy ID` or `latest` | Put a clip on the clipboard |
| `angio devices`, `angio status` | Paired devices, and counts |
| `angio quit` | Stop Angio |
| `angio update` | Install the newest version and restart Angio. `--check` only looks |

The command can read and append. It cannot edit, delete, pin, or change settings: asking for that prints where you do it in the window, and ends with exit status 5.

### What agents never get

Rules without a model check every clip for passwords, keys, tokens, card numbers, and similar content. A clip that matches is saved and shown to you covered, and the command leaves it out of every answer. When the clip you copied last is such a clip, `latest` refuses with exit status 6 instead of handing out an older one.

The setting "Agents may see everything" opens all clips after a warning and a 3 second hold. One click closes them again.

The rules miss some secrets. A passphrase of plain words with no hint beside it looks like any other text. Mark such a clip as sensitive in its menu.

[plugin/angio](plugin/angio/README.md) holds the skill and the hook for Claude Code, Codex, and other agents.

## Several devices

Devices share clips through a relay that you host. It stores encrypted records and never has a key. It does see how many records there are, their sizes and times, which content belongs to which record, and which device sent or lacks them. [relay/README.md](relay/README.md) says how to set one up.

## Mirrors

Up to three folders can hold a copy of the encrypted history: a disk, a USB drive, a network share, or iCloud Drive. Angio writes only where it finds its own marker file, so a drive that is not mounted is never filled by accident.

## AI chats in the browser

The extension in `browser/` lists your open chats on claude.ai and chatgpt.com in the Send to menu, and puts the cursor into the message field. It never presses Send. [packaging/browser/README.md](packaging/browser/README.md) says how to install it.

## Build

You need Blood 0.0.26, Clang 19 or newer, wgpu-native v29, and the development packages for Wayland, XCB, xkbcommon, FreeType, HarfBuzz, and Fontconfig. The headers and the library of wgpu-native must be in a system folder such as `/usr/local/include/webgpu` and `/usr/local/lib`, because Blood reads the headers of a dependency from nowhere else.

```sh
blood build angio.main --release -o angio
packaging/linux/install.sh install ./angio
```

The script writes the program to `~/.local/bin` and adds the app entry, the icons, the relay guide, and the browser manifests. `packaging/linux/install.sh uninstall` stops Angio and removes all of it, and the shortcut. Your clips and their key stay.

Reading text in images needs `tesseract`, and the relay needs `curl`.

## Where things are

| Path | What it holds |
|---|---|
| `~/.angio` | The encrypted history, readable only by you |
| The login keyring | The key |
| `~/.angio/angio.log` | Starts, stops, and failures. Never content, titles, file names, or searches |
| `~/.angio/last-error.txt` | What the background program said when something went wrong |

## Limits

- A program that runs as you can still ask the system for the current clipboard. The command and its rules close the ordinary ways and are no wall between two of your own programs.
- Deleting removes files. It does not overwrite the cells of an SSD, and backups by other tools stay.
- A clip holds at most 64 MiB. Angio says so when a larger one was not saved.
- In testing, the background program stopped right after its start in 3 of more than 150 starts, and the cause is not known. Start it again, and please report what `~/.angio/last-error.txt` says.

## More

[FEATURES.md](FEATURES.md) says how far each part is. [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md) say how to report a problem. Angio is under the [MIT license](LICENSE), and [THIRD-PARTY.md](THIRD-PARTY.md) lists the work of others in it.
