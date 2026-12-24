// Super Bud Bros. — Authentic NES 2A03 Chiptune & SFX Engine (Pure Web Audio)
// Zero external audio files; unlocks cleanly on first user interaction.

class NesAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.currentTrack = null;
    this.step = 0;
    this.noiseBuf = null;
    this.master = null;
    this.musicBus = null;
    this.sfxBus = null;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.72;
    this.master.connect(this.ctx.destination);

    this.musicBus = this.ctx.createGain();
    this.musicBus.gain.value = 0.28;
    this.musicBus.connect(this.master);

    this.sfxBus = this.ctx.createGain();
    this.sfxBus.gain.value = 0.62;
    this.sfxBus.connect(this.master);

    const sr = this.ctx.sampleRate;
    this.noiseBuf = this.ctx.createBuffer(1, Math.floor(sr * 1.0), sr);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  setMuted(m) {
    this.muted = m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(m ? 0 : 0.72, this.ctx.currentTime, 0.02);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  midi(n) {
    return 440 * Math.pow(2, (n - 69) / 12);
  }

  tone(freq, dur, type = 'square', vol = 0.24, dest = null, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(25, freq), t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(25, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(dest || this.sfxBus);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur, vol = 0.25, freq = 1400, filterType = 'bandpass', delay = 0) {
    if (!this.ctx || !this.noiseBuf || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = filterType;
    flt.frequency.setValueAtTime(freq, t0);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(this.sfxBus);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  }

  // ---- Classic NES Platformer SFX ----
  sfxJump(big = false) {
    this.tone(big ? 185 : 250, 0.16, 'square', 0.22, null, big ? 520 : 680);
  }

  sfxNug() {
    // Iconic crisp two-tone NES coin/nug sparkle!
    this.tone(988, 0.075, 'square', 0.24, null, null, 0);
    this.tone(1319, 0.22, 'square', 0.24, null, null, 0.07);
  }

  sfxBump() {
    this.tone(150, 0.09, 'triangle', 0.32, null, 72);
    this.noise(0.05, 0.14, 520, 'lowpass');
  }

  sfxBrickBreak() {
    this.noise(0.16, 0.34, 900, 'lowpass');
    this.tone(280, 0.11, 'square', 0.20, null, 95);
    this.tone(190, 0.12, 'square', 0.16, null, 65, 0.04);
  }

  sfxPowerupAppear() {
    [52, 56, 60, 64, 67, 72].forEach((n, i) =>
      this.tone(this.midi(n), 0.065, 'square', 0.20, null, null, i * 0.048)
    );
  }

  sfxPowerup() {
    [60, 64, 67, 72, 67, 72, 76, 79, 84].forEach((n, i) =>
      this.tone(this.midi(n), 0.08, 'square', 0.24, null, null, i * 0.055)
    );
  }

  sfx1Up() {
    [64, 67, 76, 72, 74, 79].forEach((n, i) =>
      this.tone(this.midi(n), 0.11, 'square', 0.26, null, null, i * 0.085)
    );
  }

  sfxStomp() {
    this.tone(420, 0.08, 'square', 0.24, null, 150);
    this.tone(580, 0.07, 'square', 0.18, null, 760, 0.045);
  }

  sfxKick() {
    this.tone(240, 0.09, 'sawtooth', 0.24, null, 580);
    this.noise(0.06, 0.20, 1400, 'bandpass');
  }

  sfxFireball() {
    this.tone(760, 0.08, 'square', 0.20, null, 240);
    this.noise(0.05, 0.14, 2400, 'bandpass');
  }

  sfxPipe() {
    // Classic three-step downward pipe warp!
    for (let k = 0; k < 3; k++) {
      this.tone(520, 0.12, 'square', 0.22, null, 155, k * 0.13);
    }
  }

  sfxHurt() {
    [55, 51, 47, 43].forEach((n, i) =>
      this.tone(this.midi(n), 0.08, 'sawtooth', 0.24, null, null, i * 0.06)
    );
  }

  sfxDie() {
    this.stopMusic();
    const notes = [[71, 0], [72, 0.09], [71, 0.18], [67, 0.28], [64, 0.40], [60, 0.54], [55, 0.68]];
    notes.forEach(([n, d]) => this.tone(this.midi(n), 0.16, 'square', 0.26, null, null, d));
  }

  sfxFlagpole() {
    this.stopMusic();
    this.tone(880, 0.45, 'square', 0.22, null, 330);
  }

  sfxStageClear() {
    this.stopMusic();
    const mel = [[60,0],[64,0.11],[67,0.22],[72,0.34],[76,0.46],[79,0.58],[76,0.74],[72,0.88],[79,1.04]];
    mel.forEach(([n, d]) => this.tone(this.midi(n), 0.18, 'square', 0.25, null, null, d));
  }

  sfxBossDrop() {
    this.stopMusic();
    this.noise(0.55, 0.45, 700, 'lowpass');
    this.tone(240, 0.50, 'sawtooth', 0.30, null, 45);
  }

  sfxVictory() {
    this.stopMusic();
    const mel = [60,64,67,72,71,72,74,76,79,76,74,76,84];
    mel.forEach((n, i) => this.tone(this.midi(n), 0.20, 'square', 0.25, null, null, i * 0.13));
  }

  sfxSecret() {
    [64, 67, 71, 76, 79, 83, 88].forEach((n, i) =>
      this.tone(this.midi(n), 0.12, 'square', 0.26, null, null, i * 0.06)
    );
  }

  // ---- Original Catchy NES Chiptunes (with upbeat reggae/ska groove!) ----
  playMusic(name) {
    if (this.currentTrack === name && this.musicTimer) return;
    this.stopMusic();
    this.currentTrack = name;
    this.step = 0;

    const TRACKS = {
      title: {
        bpm: 132,
        // Sunny cheerful NES reggae title groove
        lead: [72,0,76,0, 79,0,76,72, 74,0,77,0, 79,0,74,0, 76,0,79,0, 81,0,79,76, 74,76,74,72, 72,0,0,0],
        skank: [0,0,64,0, 0,0,64,0, 0,0,65,0, 0,0,67,0, 0,0,64,0, 0,0,65,0, 0,0,67,0, 0,0,64,0],
        bass: [48,0,55,48, 0,48,55,0, 50,0,55,50, 0,50,55,53, 52,0,55,52, 53,0,57,53, 55,0,59,55, 48,0,55,48],
      },
      overworld: {
        bpm: 144,
        // Joyful SMB-meets-reggae sunny meadow bounce!
        lead: [
          76,0,76,0, 0,76,0,72, 76,0,79,0, 0,0,67,0,
          72,0,0,67, 0,0,64,0, 69,0,71,0, 70,69,0,0,
          67,76,79,81, 0,77,79,0, 76,0,72,74, 71,0,0,0,
          72,0,76,79, 81,0,79,76, 74,0,71,74, 72,0,0,0,
        ],
        skank: [
          0,0,64,0, 0,0,64,0, 0,0,67,0, 0,0,62,0,
          0,0,60,0, 0,0,64,0, 0,0,65,0, 0,0,65,0,
          0,0,64,0, 0,0,65,0, 0,0,64,0, 0,0,62,0,
          0,0,60,0, 0,0,65,0, 0,0,62,0, 0,0,60,0,
        ],
        bass: [
          48,0,55,48, 52,0,55,0, 48,0,55,48, 55,0,50,0,
          48,0,52,48, 45,0,48,0, 41,0,45,41, 43,0,47,0,
          48,0,52,55, 41,0,45,48, 48,0,52,0, 43,0,47,50,
          48,0,52,48, 41,0,45,41, 43,0,47,43, 48,0,55,48,
        ],
      },
      underground: {
        bpm: 136,
        // Funky subterranean grow-room bassline!
        lead: [48,60,45,57, 46,58,0,0, 48,60,45,57, 46,58,0,0, 41,53,38,50, 39,51,0,0, 41,53,43,55, 48,0,0,0],
        skank: [0,0,0,0, 0,0,63,0, 0,0,0,0, 0,0,63,0, 0,0,0,0, 0,0,65,0, 0,0,0,0, 0,0,67,0],
        bass: [36,48,33,45, 34,46,0,0, 36,48,33,45, 34,46,0,0, 29,41,26,38, 27,39,0,0, 29,41,31,43, 36,0,43,0],
      },
      treetops: {
        bpm: 150,
        // Breezy sky-high athletic cloud-nine melody!
        lead: [79,0,81,79, 76,0,72,0, 74,76,79,76, 74,0,0,0, 76,0,79,81, 84,0,81,79, 76,74,72,74, 76,0,0,0],
        skank: [0,0,67,0, 0,0,64,0, 0,0,62,0, 0,0,67,0, 0,0,64,0, 0,0,69,0, 0,0,67,0, 0,0,64,0],
        bass: [48,55,52,55, 48,55,52,55, 50,55,53,55, 50,55,47,55, 48,55,52,55, 45,52,48,52, 43,50,47,50, 48,55,52,55],
      },
      castle: {
        bpm: 162,
        // Tense NES dungeon/castle fortress!
        lead: [62,61,62,65, 62,61,62,67, 62,61,62,68, 67,65,64,61, 65,64,65,69, 65,64,65,70, 69,67,65,64, 62,0,61,0],
        skank: [50,0,53,0, 50,0,55,0, 50,0,56,0, 55,0,52,0, 53,0,57,0, 53,0,58,0, 57,0,52,0, 50,0,49,0],
        bass: [38,38,44,38, 38,38,45,38, 38,38,46,38, 45,43,41,37, 41,41,47,41, 41,41,48,41, 45,43,41,40, 38,38,37,37],
      },
      star: {
        bpm: 184,
        // Hyper rainbow Dab Star invincibility riff!
        lead: [72,72,72,0, 72,72,72,0, 71,71,71,0, 71,71,71,0, 72,72,72,0, 74,74,74,0, 76,76,79,76, 72,0,0,0],
        skank: [64,0,64,0, 64,0,64,0, 62,0,62,0, 62,0,62,0, 64,0,64,0, 65,0,65,0, 67,0,67,0, 64,0,64,0],
        bass: [48,55,48,55, 48,55,48,55, 47,55,47,55, 47,55,47,55, 48,55,48,55, 50,57,50,57, 52,59,52,59, 48,55,48,55],
      },
    };

    const tr = TRACKS[name];
    if (!tr) return;
    const stepMs = (60 / tr.bpm / 2) * 1000;

    this.musicTimer = setInterval(() => {
      if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
      const i = this.step % tr.lead.length;
      const ln = tr.lead[i];
      const sk = tr.skank[i];
      const bn = tr.bass[i];
      const dur = (stepMs / 1000) * 0.86;
      if (ln) this.tone(this.midi(ln), dur, 'square', 0.21, this.musicBus);
      if (sk) this.tone(this.midi(sk), dur * 0.48, 'square', 0.11, this.musicBus);
      if (bn) this.tone(this.midi(bn), dur * 0.94, 'triangle', 0.36, this.musicBus);
      if (i % 4 === 2) this.noise(0.04, 0.08, 3200, 'highpass');
      else if (i % 4 === 0) this.tone(110, 0.055, 'sine', 0.22, this.musicBus, 42);
      this.step++;
    }, stepMs);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.currentTrack = null;
  }
}

window.NESAudio = new NesAudio();
