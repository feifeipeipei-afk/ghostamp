# Product steering — GhostAmp

## What this is
GhostAmp is a Haunted AI Jukebox for Kiroween 2026 (Costume Contest): a
retro Winamp-style music player with a striking horror/ghost UI. The joke is
the product: a dead media player, resurrected by a Ghost DJ.

## Product rules
- The app must be fun at first glance: neon ectoplasm green, ghost purple,
  pumpkin orange, fog, flicker, floating ghosts. If it looks like a generic
  music player, the theme has failed.
- Every feature must work with zero setup: open the page, press play, music
  starts. No login, no key, no build step.
- All audio is synthesized live (WebAudio API). Never add audio files, and
  never use copyrighted music or samples.
- The Ghost DJ is the personality: moods, one-liners, conjured playlists.
  The optional LLM call is a bonus, never a requirement — the local engine
  must carry the whole experience offline.
- Never invent URLs, track metadata, or credentials. Playlist entries show
  honest data: title, artist (fictional ghost acts), mood, loop length.
- The optional OpenRouter key is the user's own key, kept in page memory
  only. Never persist, log, or commit it.

## Voice
Playful-spooky, never gory. The DJ talks like a friendly haunted-house host.
English UI (Devpost audience); keep strings short enough for the LCD marquee.
