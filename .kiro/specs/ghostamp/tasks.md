# GhostAmp — Tasks

Spec-driven build log. All tasks complete; kept as the build record.

- [x] 1. Scaffold the static app (index.html, css/style.css, js/, vendor/)
  - [x] 1.1 Vendor Vue 3.4.31 (`vue.global.prod.js`) so the app has no CDN dependency
  - [x] 1.2 Build the Winamp layout: title bar, LCD display, visualizer canvas,
          transport, 3-band EQ, Ghost DJ panel, playlist, footer
  - [x] 1.3 Write the ghost theme: fog layers, scanlines, flicker, floating CSS ghosts
- [x] 2. Implement the WebAudio engine (`js/audio.js`)
  - [x] 2.1 `GhostAudioEngine`: lazy AudioContext, EQ chain, analyser, master gain
  - [x] 2.2 Lookahead step sequencer (16 steps/bar, lead + bass + pad)
  - [x] 2.3 Four synthesized tracks (Midnight Organ, Ghost Waltz, Pumpkin Boogie,
          Fog Drone) with distinct BPM, waveforms and moods
  - [x] 2.4 Echo send (delay 0.29 s) for lead notes
- [x] 3. Implement the Vue app (`js/app.js`)
  - [x] 3.1 Transport: play/pause/stop/next/prev, volume, EQ bindings
  - [x] 3.2 Ghost DJ moods: playlist reorder, theme switch, DJ lines, conjure button
  - [x] 3.3 Optional OpenRouter LLM call (in-memory key only, 15 s timeout, local fallback)
  - [x] 3.4 Canvas visualizer: spectrum bars, ghost eyes, idle wave, bass-driven ghost speed
  - [x] 3.5 `?demo=1&mood=` autoplay mode for demo-video capture
- [x] 4. Verify locally
  - [x] 4.1 `node --check` on both JS files
  - [x] 4.2 Serve over HTTP; headless-Chromium screenshots (idle + playing) confirm
          Vue mounts, playlist renders, visualizer animates from analyser data
- [x] 5. Kiro workflow files (`.kiro/`)
  - [x] 5.1 `specs/ghostamp/` requirements / design / tasks
  - [x] 5.2 `steering/` product, tech, structure guidance
  - [x] 5.3 `hooks/` syntax-check hook (Kiro hooks v1 schema)
- [x] 6. Publish
  - [x] 6.1 README, MIT LICENSE, .gitignore
  - [ ] 6.2 Public GitHub repo `feifeipeipei-afk/ghostamp`, push, enable Pages
        — BLOCKED 2026-12-02: `create_repository` via the GitHub MCP integration
        returns 403 "Resource not accessible by integration" (GitHub App tokens
        cannot create user-owned repos). Files are ready to push; the empty
        public repo must be created first (github.com/new or parent browser),
        then push + Pages can proceed.
  - [x] 6.3 Demo video (mp4, 55.7 s) with TTS narration — `demo/ghostamp-demo.mp4`
