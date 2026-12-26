# MaskStudy

[Open MaskStudy](https://peterkuo.github.io/mask-study/) · [Browse all apps](https://peterkuo.github.io/webApps/)

Snap a study sheet photo and drill keywords offline in seconds — using pastel masking tapes or a Japanese-style red memory filter sheet (*akashito*). No sign-up, no ads, no cloud uploads. Everything runs locally in your browser.

> **Status:** `v003 · Beta` (working public release with mobile scroll & compact header polish, monochrome SVG icons, photo paper-brighten filter for red sheet, tape-preserving rotation & undoable photo removal, defensive error handling, design tokens, Open Graph, GitHub Actions CI, and `v001` archived; Traditional Chinese & English UI ready, additional locale polish planned after feedback).

## Features

- **Two built-in red-ink sample sheets** — Cell Biology and Civil Law notes rendered crisply at high resolution on pure white paper, pre-masked with 4 pastel tapes.
- **Tape Quiz mode** — Tap any tape to peel it open, listen to a soft synthesized WebAudio cue, and mark **Got it** or **Again**. Track live mastery progress and hit **Retry "Review" Only** to drill weak spots.
- **Draw new tapes** — Switch to **Draw Tape**, pick from 4 macaron colors (Yellow, Mint, Pink, Blue), and drag anywhere on the sheet to mask keywords. Includes **Undo**, **Reset**, and delete buttons.
- **Classic Red Sheet Filter** — Uses optical CSS `mix-blend-mode: multiply` over pure red ink so key terms disappear beneath the crimson acrylic sheet. Drag the handle or use sliders for height and filter strength, plus quick **Full Page**, **Half Sheet**, and **Lift to Peek** presets.
- **Upload your own notes** — Load any camera or gallery photo locally (`<input type="file" accept="image/*">`), rotate sideways photos 90°, and mask directly on top. Photos never leave your device.
- **Percentage coordinate system** — Tapes stay locked over the exact same keyword when switching between desktop and phone widths.
- **Local persistence** — Tapes, quiz statuses, mode, color, sound, language, and red-sheet settings save automatically in `localStorage` under `mask-study.*`. Small compressed photos are also cached locally when storage quota allows.

## Platforms & Privacy

Works on iPhone, iPad, Android phones and tablets, and desktop browsers.

- **Uploaded photos stay local.** Images are decoded and rendered on an on-device `<canvas>` and are never uploaded to any server.
- **Page views:** On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/mask-study/`. The request uses a fixed title and random cache buster, excluding URL parameters, fragments, user photos, and interactions. Local previews, offline launches, and downloaded HTML files skip counting.

## Updates and offline use

- **Browser tabs** check for updates automatically on open or reload.
- **Installed Home Screen apps** keep a separate cached copy and update only when you tap **? → Check for updates and install**.
- **Offline HTML:** Use **Ctrl+S**, **⌘S**, or **? → Download offline HTML** to save a standalone single-file copy that works offline without auto-updating.
- **iPhone / iPad:** In Safari, tap **Share → Add to Home Screen → Add**.
- **Android:** In Chrome, open **⋮ → Install** or **Add to Home screen**.

## Languages

UI strings are complete in **English** and **Traditional Chinese (Taiwan)**. The shared help, update, install, and version-history shell supports all 18 languages, falling back cleanly to English for unsupported primary languages or Beta strings. Public directory names are provided in all 18 locales in `tools/directory-names.json`.

## Limitations (Beta)

- No OCR or automatic keyword detection (manual drag-to-mask keeps it instant, offline, and free).
- Red Sheet optical vanishing works best on crisp white paper with saturated red ink; adjust **Filter Strength** for uneven lighting.
- Multi-page PDF import and full 18-language app copy are deferred until post-Beta polish.

## Version history

Open **? → Version history** while online to inspect or download older releases. `v001` is archived in `history/v001.html` (`history/index.json`).

## Development

Requires Node.js 22.15+ or 24+ and Git.

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/smoke.mjs          # requires Playwright (also runs in GitHub Actions CI)
node tools/preview.mjs
```

After authorized review and publication, use `node tools/publish.mjs` on a clean `main` branch (or `node ../webapp-kit/tools/publish-app.mjs mask-study --publish` to synchronize the public directory and Local catalog).

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Rights](docs/RIGHTS.md) · [Handoff](docs/HANDOFF.md)
