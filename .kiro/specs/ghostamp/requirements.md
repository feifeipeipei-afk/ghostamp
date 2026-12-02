# GhostAmp — Requirements

Kiroween 2026 · Costume Contest category (any app with a striking horror/ghost UI).
Project: GhostAmp — Haunted AI Jukebox. A single-page retro Winamp-style music
player with a spooky ghost-themed UI.

## User stories (EARS format)

### Player
- WHEN the user opens the app, THE SYSTEM SHALL render a Winamp-style player
  (title bar, LCD display, visualizer, transport controls, EQ, playlist)
  with a ghost theme, without requiring any login.
- WHEN the user presses play, THE SYSTEM SHALL start the current track and
  show a PLAYING state; WHEN the user presses pause, THE SYSTEM SHALL stop
  audio and show a PAUSED state.
- WHEN the user presses next/previous, THE SYSTEM SHALL switch to the next /
  previous track in the current playlist order and start playing it.
- WHEN the user moves the volume slider, THE SYSTEM SHALL change the master
  output volume immediately.
- WHEN the user moves an EQ slider (LOW/MID/HIGH, -12..+12 dB), THE SYSTEM
  SHALL adjust the corresponding BiquadFilter gain on the live audio chain.

### Synthesized audio
- THE SYSTEM SHALL synthesize all audio live with the WebAudio API; no audio
  files and no copyrighted music are used.
- THE SYSTEM SHALL provide at least 4 built-in demo tracks, each a looping
  16-step pattern (lead + bass + pad) with its own BPM, waveform and mood.
- THE SYSTEM SHALL expose an AnalyserNode so the visualizer can render
  real-time frequency data.

### Visualizer
- WHEN audio is playing, THE SYSTEM SHALL render spectrum bars from the
  analyser data, colored green → purple → orange, with ghost eyes on the
  tallest bars.
- WHEN audio is paused, THE SYSTEM SHALL render an idle sine wave and the
  hint "press ▶ to wake the ghosts".
- THE SYSTEM SHALL vary the floating-ghost animation speed with bass energy.

### Ghost DJ
- WHEN the user picks a mood (Spooky / Chill / Party / Haunted), THE SYSTEM
  SHALL reorder the playlist for that mood, switch the color theme, and show
  a matching DJ line.
- WHEN the user presses CONJURE PLAYLIST, THE SYSTEM SHALL apply the current
  mood order and start playing the first track.
- WHEN the user supplies an OpenRouter API key and presses ASK THE SPIRITS,
  THE SYSTEM SHALL ask a free OpenRouter LLM for a DJ line and a play order,
  apply what it returns, and fall back to the local engine on any error.
- THE SYSTEM SHALL keep the API key in page memory only: never persist it,
  log it, or send it anywhere except api.openrouter.ai.

### Deployment
- THE SYSTEM SHALL run as pure static files (index.html + css + js + vendored
  Vue) with no build step and no server-side code, so it can be served by
  GitHub Pages from the repository root.
- THE SYSTEM SHALL keep a `/.kiro` directory (specs, steering, hooks) in the
  repository, as required by the hackathon's Kiro workflow.

## Acceptance criteria
- [x] App loads over plain HTTP with no console errors; Vue mounts; playlist renders.
- [x] Play/pause/next/prev/volume/EQ all affect live audio (verified in headless Chromium).
- [x] Visualizer animates from real analyser data while playing.
- [x] All four moods reorder the playlist and re-theme the UI.
- [x] Without an API key, every feature works fully offline (except the LLM call).
- [x] No secrets, keys, or credentials anywhere in the repository.
