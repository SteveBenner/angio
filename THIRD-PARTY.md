# Third-party work in Shunt

| Work | Where it is used | License |
|---|---|---|
| The Blood 0.0.26 standard library and its packages `ui`, `ui.app`, `ui.tokens`, `motion`, `fuzzy`, `image`, `html`, `http`, and what these need | Compiled into the program or the relay | MIT, Copyright (c) 2026 Anomaly |
| wgpu-native v29, https://github.com/gfx-rs/wgpu-native | Linked into the program on Linux, to draw | Apache-2.0 or MIT |
| Monocypher 4.0.3, https://monocypher.org | `vendor/monocypher` and `relay/vendor/monocypher`, for all encryption | BSD-2-Clause or CC0-1.0, text in `vendor/monocypher/LICENCE.md` |
| Gitleaks rules, https://github.com/gitleaks/gitleaks | Facts about the form of secret tokens in `domain/sense`. The matchers are Shunt's own | MIT, Copyright (c) 2019 Zachary Rice |
| The English word list of BIP 39, https://github.com/bitcoin/bips | `domain/sense/bip39.blood`, to recognize recovery phrases | MIT |

The folder `blib-linux-desk` is part of this project and has the same license.

The system's `curl` and, for text in images on Linux, `tesseract` are started as separate programs. Shunt does not ship them.

Ideas came from Clipy, https://github.com/Clipy/Clipy, a clipboard manager for macOS. None of its code is part of Shunt.
