// Procedural Web Audio Sound Synthesizer for crisp tactile RPG feedback (zero external MP3 needed)
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  _ensure() {
    if (this.muted) return false;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  step() {
    if (!this._ensure()) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(125, t);
    osc.frequency.exponentialRampToValueAtTime(48, t + 0.08);
    gain.gain.setValueAtTime(0.11, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.09);
  }

  slash(isCrit = false, heavy = false) {
    if (!this._ensure()) return;
    const t = this.ctx.currentTime;
    // Noise burst for blade whoosh
    const bufSize = this.ctx.sampleRate * 0.16;
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.32));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(heavy ? 650 : 1450, t);
    filter.Q.value = 1.4;
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.24, t);
    nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    noise.connect(filter).connect(nGain).connect(this.ctx.destination);
    noise.start(t);

    // Metallic ring impact
    const osc = this.ctx.createOscillator();
    const oGain = this.ctx.createGain();
    osc.type = isCrit ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(isCrit ? 880 : (heavy ? 210 : 520), t + 0.03);
    osc.frequency.exponentialRampToValueAtTime(heavy ? 70 : 180, t + 0.24);
    oGain.gain.setValueAtTime(isCrit ? 0.18 : 0.13, t + 0.03);
    oGain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    osc.connect(oGain).connect(this.ctx.destination);
    osc.start(t + 0.03);
    osc.stop(t + 0.26);
  }

  magicChime(freqs = [523.25, 659.25, 783.99, 1046.5]) {
    if (!this._ensure()) return;
    const now = this.ctx.currentTime;
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      const st = now + idx * 0.045;
      osc.frequency.setValueAtTime(f, st);
      g.gain.setValueAtTime(0.09, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.38);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(st);
      osc.stop(st + 0.4);
    });
  }

  rewind() {
    if (!this._ensure()) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, t);
    osc.frequency.exponentialRampToValueAtTime(760, t + 0.22);
    osc.frequency.exponentialRampToValueAtTime(380, t + 0.36);
    g.gain.setValueAtTime(0.14, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.39);
  }

  victory() {
    if (!this._ensure()) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = i === notes.length - 1 ? 'triangle' : 'sine';
      const st = now + i * 0.085;
      const dur = i === notes.length - 1 ? 0.85 : 0.42;
      osc.frequency.setValueAtTime(freq, st);
      g.gain.setValueAtTime(0.13, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + dur);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(st);
      osc.stop(st + dur + 0.02);
    });
  }
}

export const sfx = new SoundEngine();
