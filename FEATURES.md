# Angio: features

A clipboard manager that keeps everything you copy and moves any of it to another app, agent, chat, or device.

| | |
|---|---|
| Registry for | 0.9.0 |
| Last audited | 2027-01-01 |
| Coverage | Complete |
| Checked on | Ubuntu 26.04, GNOME Shell on Wayland, in a separate desktop session without a screen, with made-up data and a stand-in for GNOME's permission dialogs. Also installed on two real computers, where sync was checked |

**Build** says how far the code is: ✅ Shipped, 🟡 Partial, ⚪ Planned. **Deploy** says who can use it: ⚫ No runtime path means that it runs only in that separate session. **Blocker** names what it waits for: Access is a computer or a permission, Engineering is more work, Human is a decision, and a dash is nothing.

| Build | Deploy | Count | Share |
|---|---|---:|---:|
| ✅ Shipped | ⚫ No runtime path | 25 | 76% |
| 🟡 Partial | ⚫ No runtime path | 5 | 15% |
| ⚪ Planned | ⚫ No runtime path | 3 | 9% |
| All | | 33 | 100% |

## 1. Capture

### 1.1 · Everything you copy
**✅ Shipped · ⚫ No runtime path · —** Every new clipboard content becomes a clip with the formats that the source offers. Text, links, colors, and PNG images were copied and recognized in the separate session. A source that hangs does not stop the next copy. Copies from password managers are saved and hidden from agents, checked with a stand-in that copies the way 1Password does.

### 1.2 · Nothing twice, and a size limit
**✅ Shipped · ⚫ No runtime path · —** The same content again moves the clip to the top. A clip holds at most 64 MiB, and Angio says when a larger one was not saved.

### 1.3 · Pause and ignored apps
**✅ Shipped · ⚫ No runtime path · —** Pause from the tray for 15 minutes, 1 hour, or until resumed. A pause survives a restart. Pausing was checked from the tray, and ignoring an app was not yet tried through the window.

### 1.4 · Text in images
**✅ Shipped · ⚫ No runtime path · —** `tesseract` reads the text, so an image can be found by its words. Agents do not get an image before its text was read. When `tesseract` is missing, a dialog offers it once, shows the command, and installs it on Ubuntu after the system asks for the password. The flow was proven with a stand-in for the password window and the package manager.

### 1.5 · Screenshots
**✅ Shipped · ⚫ No runtime path · —** A new picture in the screenshots folder becomes a clip, also when nothing copied it. On by default, with a switch in the settings. A picture that was also copied stays one clip, and older or synced pictures are skipped. On macOS the code watches the desktop and was never run.

## 2. Find and send

### 2.1 · Panel and search
**✅ Shipped · ⚫ No runtime path · —** One shortcut opens the panel over the app in use. Typing searches the whole history, and more rows load as the list is scrolled. A thin divider after every 128 clips says how many are above it. The panel moves by its search bar and its free areas, resizes at both bottom corners, and has a divider that drags sideways. Place, size, and divider survive a restart.

### 2.2 · Paste into the app in use
**✅ Shipped · ⚫ No runtime path · —** Enter puts the clip into the app you came from. Checked with a GTK text window, foot, and WezTerm. Terminals get Shift+Insert for text and Ctrl+V for images. Without the permission to press keys, Enter copies and the panel says so.

For one unmarked, non-sensitive clip, press Tab and choose Copy and open Telegram, Signal, Slack, or Discord. Only detected apps appear. Paste the clip into the conversation yourself.

### 2.3 · AI chats in the browser
**🟡 Partial · ⚫ No runtime path · Access** Lists the open chats of claude.ai and chatgpt.com and puts the clip into the message field. It never presses Send. Checked in Chrome with a made-up page. The real sites, Firefox from the Snap store, and signing are open.

### 2.4 · Bundles for agents
**✅ Shipped · ⚫ No runtime path · —** Several clips become one Markdown text with the source, link, and time of each.

### 2.5 · Snippets
**✅ Shipped · ⚫ No runtime path · —** Texts that you type often, with a title and a folder. They stay when the history is deleted, unless you include them.

### 2.6 · Send to another device
**✅ Shipped · ⚫ No runtime path · —** Pick a device in the Send to menu. The clip lands on its clipboard with a notice. A clip that arrives more than 10 minutes late goes into the history and leaves the clipboard alone.

### 2.7 · Appearance
**✅ Shipped · ⚫ No runtime path · —** Theme, size, opacity, corners, twelve openings, every color, gradients, and own presets, with a live preview, undo, and a contrast check that offers a readable shade. Choosing an opening plays it with the real panel. Each device keeps its own. Everything was tried with the mouse, and colors, sliders, and openings also with the keyboard alone.

## 3. Agents

### 3.1 · The angio command
**✅ Shipped · ⚫ No runtime path · —** Agents list, find, show, bundle, add, and copy. Edit, delete, pin, and settings have no command and end with exit status 5.

### 3.2 · Sensitive clips stay away from agents
**✅ Shipped · ⚫ No runtime path · —** Rules without a model mark passwords, keys, tokens, and similar content. The command leaves such clips out of every answer, and `latest` refuses when the newest clip is one of them. The rules miss some secrets, for example a passphrase of plain words.

### 3.3 · Agents may see everything
**✅ Shipped · ⚫ No runtime path · —** Off by default. Turning it on needs a warning and a 3 second hold, and turning it off is one click. The panel, the settings, and the tray icon show a red mark while it is on.

### 3.4 · Skill, hook, and guard
**🟡 Partial · ⚫ No runtime path · Human** The skill and the hook are written, and installed for Claude Code and Codex on one laptop. No agent has used them there yet.

### 3.5 · Clips in other Blood apps
**🟡 Partial · ⚫ No runtime path · Engineering** `blib-angio` gives an app one service with the rights of the command. An app is built with or without it. No app uses it yet, and it is not part of the public repository.

## 4. History

### 4.1 · Size limit and pruning
**✅ Shipped · ⚫ No runtime path · —** From 32 MB to 4 GB, or no limit. At 90 percent Angio offers to prune, and at the limit it removes the oldest clips that are not pinned. Pruning works on this device only.

### 4.2 · Delete everything or a date range
**✅ Shipped · ⚫ No runtime path · —** A 3 second hold that drains from right to left. Letting go early keeps every clip. A range without clips says that there is nothing to delete.

### 4.3 · Mirrors
**✅ Shipped · ⚫ No runtime path · —** Up to three folders hold the encrypted history. Angio writes only where it finds its own marker file. Checked with a local folder. USB drives, network shares, and iCloud Drive were not tried.

### 4.4 · Restore on a new computer
**✅ Shipped · ⚫ No runtime path · —** The mirror folder and the recovery code bring back the whole history. A mistyped code is refused and changes nothing.

### 4.5 · Encryption
**✅ Shipped · ⚫ No runtime path · —** Content, titles, and names are encrypted on the disk and in every mirror. The key lies in the login keyring.

## 5. Several devices

### 5.1 · The relay
**🟡 Partial · ⚫ No runtime path · Access** A small server that you host. It stores encrypted records and never has a key. It runs on one of two real computers behind the HTTPS of Tailscale. No other HTTPS server was tried.

### 5.2 · Pairing and sync
**✅ Shipped · ⚫ No runtime path · —** A code that works once adds a device, and its old clips come along. Changes merge without questions. Removing a device locks it out of later clips. Checked between two real computers: a new clip took about one second each way, and clips added while the relay was stopped arrived within a minute of its return. Removing a device was checked only with two desktop sessions on one computer.

## 6. System

### 6.1 · Global shortcut
**✅ Shipped · ⚫ No runtime path · —** Super+Shift+V, or any keys that nothing else uses. The chooser receives every combination, also those that GNOME holds, and names in red what already uses it. New keys work at once, without another question. Without a shortcut service of the desktop, Angio adds an entry to GNOME's own shortcuts. Checked with GNOME's real service.

### 6.2 · Tray icon
**✅ Shipped · ⚫ No runtime path · —** Open, pause, settings, and quit.

### 6.3 · First start
**✅ Shipped · ⚫ No runtime path · —** Start fresh, join other devices, or restore. It sets the shortcut, the size, and pasting, and shows the recovery code. Nothing is captured before it is finished.

### 6.4 · Light, dark, and size
**✅ Shipped · ⚫ No runtime path · —** Follows the system or a choice of its own.

### 6.5 · Install and uninstall
**✅ Shipped · ⚫ No runtime path · —** One script for both, without root. Uninstalling stops Angio and removes what the script and the program added. The clips and their key stay.

### 6.10 · Update
**✅ Shipped · ⚫ No runtime path · —** `angio update` in a terminal gets the newest release, checks its signature and checksum, installs it, and restarts Angio. Nothing looks for updates by itself. Linux only.

### 6.6 · macOS
**🟡 Partial · ⚫ No runtime path · Access** Written and compiled for Apple silicon. Nobody has linked or run it.

### 6.7 · iPhone
**⚪ Planned · ⚫ No runtime path · Engineering** iOS lets no app read the clipboard in the background, so it needs a share sheet, a keyboard, or a shortcut.

### 6.8 · Windows
**⚪ Planned · ⚫ No runtime path · Engineering** After the iPhone.

### 6.9 · Safari
**⚪ Planned · ⚫ No runtime path · Engineering** The extension exists for Chrome and Firefox.
