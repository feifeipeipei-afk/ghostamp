/* GhostAmp audio engine — all sound is synthesized live with the WebAudio API.
   No audio files, no copyrighted music. A lookahead step sequencer plays
   per-track patterns (lead / bass / pad) through a 3-band EQ and an analyser
   node that feeds the visualizer. */

const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

const TRACKS = [
  {
    id: 'midnight-organ', title: 'Midnight Organ', artist: 'The Crypt Keeper',
    bpm: 92, mood: 'spooky', moodLabel: 'SPOOKY', wave: 'sawtooth', bassWave: 'sine',
    lead: [81, 0, 0, 84, 0, 0, 81, 0, 79, 0, 0, 76, 0, 0, 79, 0],
    bass: [45, 0, 0, 0, 45, 0, 0, 0, 43, 0, 0, 0, 43, 0, 0, 0],
    pads: [[57, 60, 64], [57, 60, 64]],
  },
  {
    id: 'ghost-waltz', title: 'Ghost Waltz', artist: 'Lady Ectoplasm',
    bpm: 100, mood: 'chill', moodLabel: 'CHILL', wave: 'triangle', bassWave: 'sine',
    lead: [72, 0, 75, 0, 79, 0, 75, 0, 77, 0, 75, 0, 72, 0, 0, 0],
    bass: [48, 0, 0, 0, 46, 0, 0, 0, 43, 0, 0, 0, 43, 0, 0, 0],
    pads: [[60, 63, 67], [58, 62, 65]],
  },
  {
    id: 'pumpkin-boogie', title: 'Pumpkin Boogie', artist: 'Jack O’Lantern Band',
    bpm: 126, mood: 'party', moodLabel: 'PARTY', wave: 'square', bassWave: 'square',
    lead: [74, 0, 74, 77, 0, 74, 0, 79, 81, 0, 79, 77, 74, 0, 72, 0],
    bass: [38, 0, 38, 0, 38, 0, 41, 0, 38, 0, 38, 0, 43, 0, 41, 0],
    pads: [[62, 65, 69], [62, 65, 69]],
  },
  {
    id: 'fog-drone', title: 'Fog Drone', artist: 'The Hollow Choir',
    bpm: 70, mood: 'haunted', moodLabel: 'HAUNTED', wave: 'sawtooth', bassWave: 'sine',
    lead: [69, 0, 0, 0, 0, 0, 72, 0, 0, 0, 0, 0, 67, 0, 0, 0],
    bass: [33, 0, 0, 0, 0, 0, 0, 0, 31, 0, 0, 0, 0, 0, 0, 0],
    pads: [[57, 60, 64], [55, 59, 62]],
  },
];

// Seconds per 16-step loop, for honest playlist labels.
TRACKS.forEach((t) => { t.loopSecs = +((60 / t.bpm) * 4).toFixed(1); });

class GhostAudioEngine {
  constructor() {
    this.ctx = null;
    this.timer = null;
    this.track = null;
    this.step = 0;
    this.nextTime = 0;
    this.startedAt = 0;
    this.playing = false;
    this.volume = 0.8;
  }

  ensureCtx() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AC();
    // Chain: bus -> EQ (low shelf / peaking / high shelf) -> analyser -> master -> out
    this.bus = this.ctx.createGain();
    this.eqLow = this.ctx.createBiquadFilter(); this.eqLow.type = 'lowshelf'; this.eqLow.frequency.value = 200;
    this.eqMid = this.ctx.createBiquadFilter(); this.eqMid.type = 'peaking'; this.eqMid.frequency.value = 1000; this.eqMid.Q.value = 0.9;
    this.eqHigh = this.ctx.createBiquadFilter(); this.eqHigh.type = 'highshelf'; this.eqHigh.frequency.value = 5000;
    this.analyser = this.ctx.createAnalyser(); this.analyser.fftSize = 256; this.analyser.smoothingTimeConstant = 0.82;
    this.master = this.ctx.createGain(); this.master.gain.value = this.volume;
    this.bus.connect(this.eqLow); this.eqLow.connect(this.eqMid); this.eqMid.connect(this.eqHigh);
    this.eqHigh.connect(this.analyser); this.analyser.connect(this.master); this.master.connect(this.ctx.destination);
    // Spooky echo send for lead notes.
    this.delay = this.ctx.createDelay(1); this.delay.delayTime.value = 0.29;
    this.delayFb = this.ctx.createGain(); this.delayFb.gain.value = 0.34;
    this.delayWet = this.ctx.createGain(); this.delayWet.gain.value = 0.22;
    this.delay.connect(this.delayFb); this.delayFb.connect(this.delay);
    this.delay.connect(this.delayWet); this.delayWet.connect(this.eqLow);
  }

  resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); }

  note(midi, time, dur, wave, vol, echo) {
    const osc = this.ctx.createOscillator();
    osc.type = wave; osc.frequency.value = midiToFreq(midi);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), time + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(dur, 0.05));
    osc.connect(g); g.connect(this.bus);
    if (echo) { const send = this.ctx.createGain(); send.gain.value = 0.5; g.connect(send); send.connect(this.delay); }
    osc.start(time); osc.stop(time + dur + 0.1);
  }

  padChord(midis, time, dur) {
    midis.forEach((m) => {
      [-6, 6].forEach((det) => {
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth'; osc.frequency.value = midiToFreq(m); osc.detune.value = det;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, time);
        g.gain.linearRampToValueAtTime(0.028, time + Math.min(0.6, dur / 3));
        g.gain.setValueAtTime(0.028, time + dur * 0.7);
        g.gain.linearRampToValueAtTime(0.0001, time + dur);
        const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
        osc.connect(g); g.connect(lp); lp.connect(this.bus);
        osc.start(time); osc.stop(time + dur + 0.1);
      });
    });
  }

  scheduleStep(step, time) {
    const t = this.track, stepDur = 60 / t.bpm / 4;
    const lead = t.lead[step], bass = t.bass[step];
    if (lead) this.note(lead, time, stepDur * 0.92, t.wave, t.id === 'fog-drone' ? 0.16 : 0.2, true);
    if (bass) this.note(bass, time, stepDur * 2.8, t.bassWave, 0.3, false);
    if (step === 0) {
      const bar = Math.floor(this.step / 16) % t.pads.length;
      this.padChord(t.pads[bar], time, stepDur * 16);
    }
  }

  tick() {
    if (!this.playing) return;
    const stepDur = 60 / this.track.bpm / 4;
    while (this.nextTime < this.ctx.currentTime + 0.12) {
      this.scheduleStep(this.step % 16, this.nextTime);
      this.step += 1;
      this.nextTime += stepDur;
    }
  }

  startTrack(track) {
    this.ensureCtx(); this.resume();
    this.stopScheduler();
    this.track = track; this.step = 0;
    this.nextTime = this.ctx.currentTime + 0.06;
    this.startedAt = this.ctx.currentTime;
    this.playing = true;
    this.timer = setInterval(() => this.tick(), 30);
  }

  stopScheduler() { if (this.timer) { clearInterval(this.timer); this.timer = null; } this.playing = false; }

  stop() { this.stopScheduler(); }

  setVolume(v) { this.volume = v; if (this.master) this.master.gain.value = v; }

  setEq(low, mid, high) {
    if (!this.ctx) return;
    this.eqLow.gain.value = low; this.eqMid.gain.value = mid; this.eqHigh.gain.value = high;
  }

  elapsed() { return this.playing && this.ctx ? Math.max(0, this.ctx.currentTime - this.startedAt) : 0; }

  freqData() {
    if (!this.analyser) return null;
    const arr = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(arr);
    return arr;
  }
}

window.GhostAudioEngine = GhostAudioEngine;
window.GHOST_TRACKS = TRACKS;
