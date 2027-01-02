# Changelog

This project follows semantic versioning.

## [0.9.0] - 2027-01-01

### Added
- Copy a clip and open an installed messaging app from Send to. Choose the recipient inside the app to avoid sending a clip to the wrong conversation.

### Changed
- `angio quit` returns when Angio has ended.

### Fixed
- `angio update` restarts Angio on a device that is connected to a relay. Closing takes a few seconds there, and the new Angio gave up because the earlier one was still closing. A starting Angio now waits for it. This also fixes opening Angio right after quitting it.

## [0.8.1] - 2027-01-01

### Added
- Clicking an opening in Settings, Appearance plays it with the real panel: it comes in, stays for 1.5 seconds, and goes out the same way. The arrow keys do the same.

## [0.8.0] - 2027-01-01

### Added
- Four more ways to open the panel: Glide, Meet, Bounce, and Pour.

### Changed
- The other openings move further and take a little longer, so each one looks different.

### Fixed
- GNOME no longer says "Angio is ready" when the panel opens.
- Openings are visible. GNOME played its own effect over them, and part of each one ran before the panel was on the screen.
- Text copied from 1Password reaches the history on Linux, and passwords stay hidden from agents. This was checked with a stand-in that copies the same way. Other apps that list a text format and then refuse it work too.

## [0.7.0] - 2027-01-01

### Added
- `angio update` gets the newest version, checks that it is signed and whole, installs it, and restarts Angio. `angio update --check` only looks. It works on Linux, and only in a terminal that you use. Updating to 0.7.0 itself is still done by hand.

## [0.6.0] - 2027-01-01

### Added
- **Settings, Appearance**: theme, size, opacity, corner radius, eight ways to open, every color of the dark and the light theme, and a linear or radial gradient of up to eight colors.
- A sample of the panel shows each change at once.
- A contrast check names a text that is hard to read and offers a readable shade. It never changes a color by itself, and it can be turned off.
- Save up to 24 looks as presets. Undo takes back 20 steps, and Reset appearance asks first.

### Changed
- Theme and Interface size moved from General to Appearance. Your choices are kept.

### Fixed
- An open window kept redrawing and could use a whole core. Now it draws when something changes, and sleeps otherwise.
- macOS: faults that a first start would hit, in the look of the panel, in keeping the app in use in front, and in when the desktop is first read. They come from reading the code and a build on a Mac. Angio has still not been used on one.

## [0.5.0] - 2026-12-31

### Added
- A new picture in the screenshots folder becomes a clip by itself. Ubuntu copies its own screenshots, so those were saved before. This adds the pictures of tools that only write a file. The same picture never becomes two clips, and pictures that Syncthing brings from another computer are skipped.
- **Save new screenshots** in Settings, General, turns this off. It is on by default.
- The list shows a divider after every 128 clips, with the number of clips above it.

## [0.4.0] - 2026-12-31

The app is now called Angio. In 0.2.0 and 0.3.0 it was called Shunt.

### Changed
- The app, the command, the relay, the browser extension, and the agent plugin are called Angio. The app id is `io.github.SteveBenner.Angio`, so GNOME asks once more about the shortcut and about pasting.
- An existing history in `~/.shunt` and its mirrors are taken over at the first start.
- Devices, relays, and extensions from before 0.4.0 cannot talk to this version. Update all of them.
- If Shunt started at login, switch that off and on again in the settings, and remove Shunt with its own `install.sh uninstall`.

## [0.3.0] - 2026-12-31

### Added
- Move the panel by dragging the rim of the search bar, the free part of the filter row, or the footer.
- Resize the panel at its bottom left and bottom right corners. The clip list, the preview, the snippet editor, and the Send to menu follow the size.
- Drag the line between the clips and the preview sideways.
- Shunt remembers the place, the size, and the divider on each device.

### Fixed
- A wrapped line in the preview could end in "…" after a start, although it fit.

## [0.2.0] - 2026-12-31

The first public version. Until 0.1.2 the app was called Perfuse.

### Added
- MIT license, and pages for contributing and for security reports.
- What stops the background program unexpectedly is now written to `~/.shunt/last-error.txt`.

### Changed
- The app, the command, the relay, and the browser extension are called Shunt. The app id is `io.github.SteveBenner.Shunt`, so GNOME asks once more about the shortcut and about pasting.
- An existing history and its mirrors are taken over at the first start.
- Devices, relays, and extensions from before 0.2.0 cannot talk to this version. Update all of them.

## [0.1.2] - 2026-12-31

### Changed
- One click on a clip selects it and shows its preview. A double click copies it and closes the panel. Before, one click pasted at once.

## [0.1.1] - 2026-12-31

### Changed
- The shortcut starts as Super+Shift+V. Ctrl+Shift+V belongs to terminals and is refused.
- The shortcut chooser refuses keys that something else uses, and says in red what holds them: terminals, common editing keys, GNOME and Ubuntu, custom shortcuts, and other apps. It receives also the keys that GNOME normally keeps for itself.
- Punctuation keys, Tab, Delete, and Backspace can be part of the shortcut.

### Fixed
- New keys did nothing on a computer with Homebrew. Shunt used Homebrew's `gsettings`, which writes a file that GNOME never reads. It now uses the system's own, and changes GNOME's permission for Shunt itself, so new keys work at once.
- The search field filled with the letter of the shortcut. The panel took the keyboard while the key was still down, and GNOME never reported its release. The panel still opens at once and takes the keyboard when the key comes up.
- Keys changed in GNOME's own settings are shown in Shunt too.

## [0.1.0] - 2026-12-31

The first version, used on one computer and never published.

### Added
- Clipboard history for Ubuntu with GNOME on Wayland: text, links, colors, images, and files, encrypted in `~/.shunt`.
- A panel over the app in use: search the whole history, paste with Enter, or send a clip to a chat, a bundle, or the clipboard.
- The `shunt` command for people and agents. It reads and appends, and never edits or deletes.
- Rules without a model that keep passwords, keys, and tokens away from agents, and a setting that opens everything after a warning and a 3 second hold.
- Snippets with folders, pinned clips, titles, and text in images.
- A dialog on first use that offers to install the text reader for images when the computer lacks it, shows the command, and installs it on Ubuntu after the system's password question.
- Almost no work at rest: every part sleeps until something changes.
- A size limit with offers to prune, and deleting everything or a date range after a 3 second hold.
- Up to three encrypted mirrors, and restoring a history on a new computer with the recovery code.
- Sync between devices through a relay that you host and that never has a key: joining with a code, sending a clip to a device, and removing a device.
- Content that cannot get lost on the way: the relay takes a clip only when its content is there, counts which clips need it, and tells devices when missing content arrives. Many small contents travel in one request.
- An extension for Chrome and Firefox that puts a clip into the message field of claude.ai and chatgpt.com.
- A skill and a hook for coding agents.
- macOS code that compiles and has never run.
