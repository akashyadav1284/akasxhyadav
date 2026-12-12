/**
 * Optional synthesized Web Audio architectural elevator bell chime.
 * Strictly disabled by default; AudioContext is only created once enabled by user interaction.
 */
class ElevatorAudioEngine {
  constructor() {
    this.enabled = false;
    this.ctx = null;
  }

  setEnabled(next) {
    this.enabled = Boolean(next);
    if (this.enabled) {
      this._ensureContext();
      if (this.ctx?.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      // Gentle confirmation tick/chime when turning audio on
      this.playArriveChime('up');
    }
    return this.enabled;
  }

  isEnabled() {
    return this.enabled;
  }

  _ensureContext() {
    if (this.ctx) return this.ctx;
    if (typeof window === 'undefined') return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      this.ctx = new AC();
    } catch {
      this.ctx = null;
    }
    return this.ctx;
  }

  /**
   * Soft brushed two-tone luxury elevator arrival bell (up: E5 -> G#5, down: G#5 -> E5).
   */
  playArriveChime(direction = 'up') {
    if (!this.enabled) return;
    const ctx = this._ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const freqs = direction === 'down' ? [783.99, 587.33] : [659.25, 830.61];

    freqs.forEach((freq, idx) => {
      const start = now + idx * 0.14;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      const subGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.075, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.72);

      subGain.gain.setValueAtTime(0.0001, start);
      subGain.gain.exponentialRampToValueAtTime(0.014, start + 0.015);
      subGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.25);

      osc.connect(gain);
      overtone.connect(subGain);
      subGain.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      overtone.start(start);
      osc.stop(start + 0.76);
      overtone.stop(start + 0.3);
    });
  }

  /**
   * Subtle mechanical relay click when doors latch/close.
   */
  playRelayClick() {
    if (!this.enabled) return;
    const ctx = this._ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.045);
    gain.gain.setValueAtTime(0.032, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }
}

export const elevatorAudio = new ElevatorAudioEngine();
