# Tech steering — GhostAmp

## Stack
- Vue 3 (global build, vendored at `vendor/vue.global.prod.js`) — no bundler,
  no build step, no framework beyond Vue.
- Plain CSS in `css/style.css`. No CSS frameworks.
- WebAudio API only for sound (`js/audio.js`). No audio files.
- Static hosting: GitHub Pages from the repo root (`index.html` at root).

## Conventions
- Keep files small and single-purpose: `audio.js` = sound engine,
  `app.js` = Vue UI state. No business logic in `index.html`.
- All track data lives in the `TRACKS` table in `js/audio.js` (BPM, wave,
  16-step patterns, pad chords). Adding a track = adding one table entry.
- Check JS with `node --check js/audio.js js/app.js` after edits.
- Verify in headless Chromium (screenshot idle + `?demo=1` playing) after
  UI changes; the visualizer must animate from real analyser data.
- Never add dependencies that need install/build steps. If a library is
  needed, vendor the file under `vendor/` with its license header intact.
- Never commit secrets, API keys, or credentials. The demo video and any
  local capture artifacts stay out of the repo (see `.gitignore`).
