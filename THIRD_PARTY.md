# Third-party notices

| Component | Use | License source |
| --- | --- | --- |
| Three.js | 3D rendering and math | MIT · `three/LICENSE` |
| Space Grotesk | Interface type | SIL OFL 1.1 · `@fontsource-variable/space-grotesk/LICENSE` |
| IBM Plex Mono | Readouts and labels | SIL OFL 1.1 · `@fontsource/ibm-plex-mono/LICENSE` |
| Noto Sans JP subset | In-world signage, [kana.woff2](public/kana.woff2) | [SIL OFL 1.1](public/OFL.txt) |

[pack.mjs](pack.mjs) reads the license files from the installed dependencies and the signage font notice. It includes their full text in `dist/credits.txt` and in the offline HTML document.

[Vite](https://vite.dev/) and [Playwright](https://playwright.dev/) are development tools. Their versions are recorded in [package-lock.json](package-lock.json).

These notices cover the listed third-party components only.
