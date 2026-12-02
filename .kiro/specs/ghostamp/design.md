# GhostAmp — Design

## Architecture

Static single-page app. No build step, no backend, no bundler.

```
index.html            — page shell, Vue mount point, panel layout
vendor/vue.global.prod.js — Vue 3.4.31 (vendored, MIT) so the app works offline
css/style.css         — Winamp skin: dark panels, neon green/purple/orange,
                        fog layers, scanlines, flicker, floating CSS ghosts
js/audio.js           — GhostAudioEngine (WebAudio) + TRACKS table
js/app.js             — Vue 3 app: state, Ghost DJ, visualizer loop, LLM call
.kiro/                — Kiro specs / steering / hooks for this repo
```

## Audio pipeline

```
note oscillators ─┐
pad oscillators ──┤→ bus ─→ EQ low ─→ EQ mid ─→ EQ high ─→ analyser ─→ master ─→ destination
lead echo send  ──┘  (delay 0.29s, feedback 0.34, wet 0.22)
```

- `GhostAudioEngine` (`js/audio.js`) owns the `AudioContext`, created lazily
  on the first user gesture (autoplay policy). A `?demo=1` query param
  auto-starts playback for the demo-video capture.
- Scheduling is a lookahead step sequencer: 16th-note steps, `setInterval`
  30 ms, schedules 0.12 s ahead. Each track is one bar of 16 steps
  (`lead`, `bass`, `pads` chord arrays), looped; pad chords alternate per bar.
- EQ is three real `BiquadFilter`s: lowshelf 200 Hz, peaking 1000 Hz (Q 0.9),
  highshelf 5000 Hz, ±12 dB.
- The analyser (`fftSize` 256, smoothing 0.82) feeds the canvas visualizer.

## Ghost DJ

- Local engine (no network): `MOOD_ORDER` maps each mood to a track order;
  `DJ_LINES` holds per-mood one-liners. Fully offline.
- Optional LLM path: `POST https://openrouter.ai/api/v1/chat/completions`,
  model `meta-llama/llama-3.1-8b-instruct:free`, 15 s timeout. The returned
  text supplies a DJ line and (if it names ≥2 known track titles) a new play
  order. Any failure falls back to the local engine with a status note.
- The API key is held only in the Vue component's in-memory state.

## Visualizer

`requestAnimationFrame` loop in `js/app.js` reads `getByteFrequencyData`,
draws 48 gradient bars, ghost eyes on bars above 75% height, and an idle
sine wave when paused. Bass energy (first 8 bins) drives the CSS variable
`--ghost-speed`, so the floating ghosts bob faster on heavy tracks.

## Theming

Four mood themes switch CSS variables (`--green`, `--purple`) on the
`.winamp` root: spooky (green/purple), chill (teal), party (orange/pink),
haunted (violet/mint). Fog layers and scanlines are fixed overlays.

## Error handling

- AudioContext creation is deferred until first play; `resume()` handles the
  suspended state after autoplay policy blocks.
- The LLM call is wrapped in try/catch with an `AbortController` timeout;
  failure only changes the status line, never the player state.
- All user-facing text degrades gracefully when audio is unavailable
  (visualizer shows the idle wave).
