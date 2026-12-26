// 8-bit Chiptune Web Audio Synthesizer for Super Mario 2D Platformer

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = (() => {
    try { return localStorage.getItem('mario-muted') === 'true'; } catch { return false; }
  })();

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    try { localStorage.setItem('mario-muted', String(muted)); } catch { /* Storage unavailable */ }
  }

  public suspend() {
    if (this.ctx?.state === 'running') void this.ctx.suspend().catch(() => {});
  }

  public isMuted(): boolean {
    return this.muted;
  }

  // Classic rising square wave jump sound
  public playJump() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.18);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.19);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.19);
  }

  // Classic B5 -> E6 two-tone coin chime
  public playCoin() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(987.77, now); // B5
    osc.frequency.setValueAtTime(1318.51, now + 0.075); // E6

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.setValueAtTime(0.12, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.008, now + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.35);
  }

  // Goomba stomp squish + bounce sound
  public playStomp() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.07);
    osc.frequency.exponentialRampToValueAtTime(580, now + 0.16);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.17);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.17);
  }

  // Block bump thud
  public playBump() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.09);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.095);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.095);
  }

  // Classic Game Over descending arpeggio
  public playGameOver() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const notes = [493.88, 698.46, 698.46, 659.25, 587.33, 523.25, 329.63, 261.63];
    const times = [0, 0.12, 0.24, 0.34, 0.44, 0.54, 0.66, 0.80];
    const durations = [0.1, 0.1, 0.08, 0.08, 0.08, 0.1, 0.12, 0.25];

    const now = ctx.currentTime;
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now + times[i]);

      gain.gain.setValueAtTime(0.12, now + times[i]);
      gain.gain.exponentialRampToValueAtTime(0.008, now + times[i] + durations[i]);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + times[i]);
      osc.stop(now + times[i] + durations[i]);
    });
  }

  // Classic Stage Clear fanfare
  public playWin() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const melody = [
      { f: 392.0, t: 0.0, d: 0.1 },   // G4
      { f: 523.25, t: 0.11, d: 0.1 }, // C5
      { f: 659.25, t: 0.22, d: 0.1 }, // E5
      { f: 783.99, t: 0.33, d: 0.18 },// G5
      { f: 659.25, t: 0.53, d: 0.14 },// E5
      { f: 1046.5, t: 0.70, d: 0.42 },// C6
    ];

    const now = ctx.currentTime;
    melody.forEach((note) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(note.f, now + note.t);

      gain.gain.setValueAtTime(0.13, now + note.t);
      gain.gain.exponentialRampToValueAtTime(0.008, now + note.t + note.d);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + note.t);
      osc.stop(now + note.t + note.d);
    });
  }
}

export const soundEngine = new SoundEngine();
