/* GhostAmp Vue app — playlist, Ghost DJ moods, visualizer, optional LLM DJ.
   The optional OpenRouter key lives only in memory for this page session:
   it is never stored, logged, or sent anywhere except api.openrouter.ai. */

const MOODS = [
  { key: 'spooky', label: 'Spooky', ico: '🎃', theme: 'spooky' },
  { key: 'chill', label: 'Chill', ico: '🌙', theme: 'chill' },
  { key: 'party', label: 'Party', ico: '🦇', theme: 'party' },
  { key: 'haunted', label: 'Haunted', ico: '💀', theme: 'haunted' },
];

const MOOD_ORDER = {
  spooky: ['midnight-organ', 'fog-drone', 'ghost-waltz', 'pumpkin-boogie'],
  chill: ['ghost-waltz', 'fog-drone', 'midnight-organ', 'pumpkin-boogie'],
  party: ['pumpkin-boogie', 'midnight-organ', 'ghost-waltz', 'fog-drone'],
  haunted: ['fog-drone', 'midnight-organ', 'ghost-waltz', 'pumpkin-boogie'],
};

const DJ_LINES = {
  spooky: [
    'The crypt doors creak open… something old is tuning up.',
    'Turn the lights down. The organ plays itself tonight.',
    'A cold draft just picked the next track. Trust it.',
  ],
  chill: [
    'The ghosts are floating slow tonight. Nice and easy…',
    'Moonlight, fog, and a waltz for the dearly departed.',
    'Even spirits need a night off. This one is soft.',
  ],
  party: [
    'The pumpkins are dancing. The dead came to boogie!',
    'Somebody spiked the punch with ectoplasm. Let’s go!',
    'The graveyard shift just turned into a dance floor.',
  ],
  haunted: [
    'The fog is thick tonight. Can you hear the choir?',
    'Something hums in the walls… it wants an encore.',
    'The house itself is singing. Don’t answer back.',
  ],
};

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const app = Vue.createApp({
  data() {
    return {
      engine: new GhostAudioEngine(),
      tracks: window.GHOST_TRACKS,
      playlist: [],
      currentTrack: window.GHOST_TRACKS[0],
      isPlaying: false,
      volume: 80,
      eq: { low: 0, mid: 0, high: 0 },
      eqBands: [
        { key: 'low', label: 'LOW' },
        { key: 'mid', label: 'MID' },
        { key: 'high', label: 'HIGH' },
      ],
      moods: MOODS,
      mood: 'spooky',
      djLine: DJ_LINES.spooky[0],
      vizMode: 'SPECTRUM',
      apiKey: '',
      llmBusy: false,
      llmStatus: 'Local conjuring works fully offline — no key needed.',
      elapsed: 0,
      rafId: 0,
    };
  },
  computed: {
    marqueeText() {
      return `NOW HAUNTING: ${this.currentTrack.title.toUpperCase()} · ${this.currentTrack.artist.toUpperCase()} · GHOST DJ: “${this.djLine}” · `;
    },
    elapsedLabel() {
      const s = Math.floor(this.elapsed);
      return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    },
  },
  methods: {
    orderPlaylist(moodKey) {
      const order = MOOD_ORDER[moodKey];
      return order.map((id) => this.tracks.find((t) => t.id === id)).filter(Boolean);
    },
    setMood(key) {
      this.mood = key;
      this.playlist = this.orderPlaylist(key);
      this.djLine = pick(DJ_LINES[key]);
    },
    conjurePlaylist() {
      this.setMood(this.mood);
      this.playTrack(0);
    },
    playTrack(i) {
      this.currentTrack = this.playlist[i] || this.playlist[0];
      this.engine.startTrack(this.currentTrack);
      this.isPlaying = true;
    },
    togglePlay() {
      if (this.isPlaying) {
        this.engine.stop();
        this.isPlaying = false;
      } else {
        this.engine.startTrack(this.currentTrack);
        this.isPlaying = true;
      }
    },
    stopAll() {
      this.engine.stop();
      this.isPlaying = false;
      this.elapsed = 0;
    },
    nextTrack() {
      const i = this.playlist.findIndex((t) => t.id === this.currentTrack.id);
      this.playTrack((i + 1) % this.playlist.length);
    },
    prevTrack() {
      const i = this.playlist.findIndex((t) => t.id === this.currentTrack.id);
      this.playTrack((i - 1 + this.playlist.length) % this.playlist.length);
    },
    onVolume() { this.engine.setVolume(this.volume / 100); },
    onEq() { this.engine.setEq(this.eq.low, this.eq.mid, this.eq.high); },

    async askLLM() {
      if (!this.apiKey.trim() || this.llmBusy) return;
      this.llmBusy = true;
      this.llmStatus = 'Consulting the spirits…';
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 15000);
      try {
        const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          signal: ctrl.signal,
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + this.apiKey.trim(),
          },
          body: JSON.stringify({
            model: 'meta-llama/llama-3.1-8b-instruct:free',
            max_tokens: 220,
            messages: [{
              role: 'user',
              content: 'You are the Ghost DJ of GhostAmp, a haunted Winamp-style jukebox. ' +
                'The mood is ' + this.mood + '. Available tracks: Midnight Organ (spooky), ' +
                'Ghost Waltz (chill), Pumpkin Boogie (party), Fog Drone (haunted). ' +
                'Reply with one spooky-fun DJ line (under 140 characters) and then the best play order ' +
                'as a comma list of the exact track titles. Keep it playful.',
            }],
          }),
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        const text = (data.choices && data.choices[0] && data.choices[0].message.content) || '';
        const firstLine = text.split('\n').find((l) => l.trim().length > 10) || '';
        if (firstLine) this.djLine = firstLine.replace(/^["“]|["”]$/g, '').slice(0, 200);
        const mentioned = this.tracks.filter((t) => text.includes(t.title));
        if (mentioned.length >= 2) {
          const rest = this.tracks.filter((t) => !mentioned.includes(t));
          this.playlist = [...mentioned, ...rest];
        }
        this.llmStatus = 'The spirits have spoken — playlist re-conjured.';
      } catch (e) {
        this.llmStatus = 'The spirits are quiet (LLM unreachable) — local conjuring still works.';
      } finally {
        clearTimeout(timer);
        this.llmBusy = false;
      }
    },

    drawViz() {
      const canvas = this.$refs.vizCanvas;
      if (!canvas) return;
      const ctx2d = canvas.getContext('2d');
      const W = canvas.width, H = canvas.height;
      const data = this.engine.freqData();
      ctx2d.fillStyle = '#05030f';
      ctx2d.fillRect(0, 0, W, H);
      // Ghost grid
      ctx2d.strokeStyle = 'rgba(185,103,255,0.12)';
      ctx2d.beginPath();
      for (let x = 0; x < W; x += 32) { ctx2d.moveTo(x, 0); ctx2d.lineTo(x, H); }
      ctx2d.stroke();
      if (data && this.isPlaying) {
        const bars = 48, step = Math.floor(data.length / bars);
        let bass = 0;
        for (let i = 0; i < bars; i++) {
          const v = data[i * step] / 255;
          if (i < 8) bass += v;
          const h = Math.max(3, v * (H - 16));
          const x = (i * W) / bars + 2;
          const grad = ctx2d.createLinearGradient(0, H, 0, H - h);
          grad.addColorStop(0, '#39ff14');
          grad.addColorStop(0.6, '#b967ff');
          grad.addColorStop(1, '#ff8c1a');
          ctx2d.fillStyle = grad;
          ctx2d.fillRect(x, H - h, W / bars - 4, h);
          // Ghost eyes on the tallest bars
          if (v > 0.75) {
            ctx2d.fillStyle = '#fff';
            ctx2d.beginPath();
            ctx2d.arc(x + 3, H - h - 6, 2, 0, 7);
            ctx2d.arc(x + 8, H - h - 6, 2, 0, 7);
            ctx2d.fill();
          }
        }
        // Ghost speed follows the bass energy.
        const energy = Math.min(1, bass / 8);
        document.documentElement.style.setProperty('--ghost-speed', (11 - energy * 8).toFixed(1) + 's');
      } else {
        // Idle: a sleepy sine wave, the ghosts are resting.
        ctx2d.strokeStyle = '#39ff14';
        ctx2d.lineWidth = 2;
        ctx2d.beginPath();
        const t = Date.now() / 900;
        for (let x = 0; x <= W; x += 4) {
          const y = H / 2 + Math.sin(x / 46 + t) * 16 * Math.sin(t / 3);
          x === 0 ? ctx2d.moveTo(x, y) : ctx2d.lineTo(x, y);
        }
        ctx2d.stroke();
        ctx2d.fillStyle = '#8f86a8';
        ctx2d.font = '13px Courier New, monospace';
        ctx2d.fillText(this.isPlaying ? 'summoning audio…' : 'press ▶ to wake the ghosts', 14, 24);
      }
      this.elapsed = this.engine.elapsed();
      this.rafId = requestAnimationFrame(() => this.drawViz());
    },
  },
  mounted() {
    this.setMood('spooky');
    this.engine.setVolume(this.volume / 100);
    this.drawViz();
    // Demo mode for the walkthrough video: ?demo=1&mood=party
    const q = new URLSearchParams(location.search);
    if (q.get('demo') === '1') {
      const m = q.get('mood');
      if (m && MOOD_ORDER[m]) this.setMood(m);
      setTimeout(() => this.playTrack(0), 600);
    }
  },
  beforeUnmount() { cancelAnimationFrame(this.rafId); this.engine.stop(); },
});

app.mount('#app');
