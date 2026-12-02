# Structure steering — GhostAmp

```
ghostamp/
├── index.html                  # Page shell + Vue mount point (root for Pages)
├── css/style.css               # Winamp ghost skin
├── js/
│   ├── audio.js                # GhostAudioEngine + TRACKS table
│   └── app.js                  # Vue 3 app: DJ, visualizer, LLM call
├── vendor/vue.global.prod.js   # Vue 3.4.31, vendored (MIT)
├── .kiro/
│   ├── specs/ghostamp/         # requirements.md, design.md, tasks.md
│   ├── steering/               # product.md, tech.md, structure.md
│   └── hooks/hooks.json        # Kiro hooks v1: JS syntax check on save
├── demo/                       # Demo video source frames + mp4 (NOT in repo)
├── README.md
├── LICENSE                     # MIT
└── .gitignore
```

- `index.html` must stay at the repository root: GitHub Pages serves the
  root, and the demo-video links point at the live Pages URL.
- `demo/` is a local working directory for video capture and is git-ignored;
  the video itself is delivered to the user, not committed.
- Keep the `.kiro/` directory in the repo and up to date: the hackathon
  requires it, and it is the record of how this app was specified and built.
