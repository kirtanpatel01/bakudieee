/**
 * Lightweight Web Audio procedural SFX + graceful mobile haptics.
 * Zero external audio files — works 100% offline inside the PWA.
 */
class GameAudio {
  private ctx: AudioContext | null = null;
  private muted = false;

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  isMuted() {
    return this.muted;
  }

  /** Must be called from a user gesture to satisfy browser autoplay rules. */
  unlock() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  private tone(
    freq: number,
    durationSec: number,
    type: OscillatorType = "triangle",
    gainPeak = 0.08,
    delaySec = 0,
    freqEnd?: number
  ) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delaySec;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + durationSec);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  private vibrate(pattern: number | number[]) {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore unsupported vibration calls
      }
    }
  }

  collectTreat() {
    this.tone(660, 0.11, "triangle", 0.08, 0, 880);
    this.tone(990, 0.12, "sine", 0.06, 0.055);
    this.vibrate(14);
  }

  collectBonus() {
    this.tone(587, 0.09, "triangle", 0.075, 0);
    this.tone(784, 0.09, "triangle", 0.075, 0.06);
    this.tone(1175, 0.18, "sine", 0.085, 0.12);
    this.vibrate([15, 25, 15]);
  }

  powerUp() {
    this.tone(440, 0.12, "sine", 0.08, 0, 660);
    this.tone(660, 0.12, "sine", 0.08, 0.08, 990);
    this.tone(880, 0.2, "triangle", 0.09, 0.16, 1320);
    this.vibrate([20, 30, 30]);
  }

  unlockGate() {
    this.tone(523, 0.14, "triangle", 0.09, 0);
    this.tone(659, 0.14, "triangle", 0.09, 0.09);
    this.tone(784, 0.16, "triangle", 0.09, 0.18);
    this.tone(1047, 0.28, "sine", 0.1, 0.28);
    this.vibrate([25, 35, 45]);
  }

  damage() {
    this.tone(220, 0.18, "sawtooth", 0.07, 0, 95);
    this.tone(140, 0.2, "square", 0.045, 0.06, 68);
    this.vibrate([60, 30, 60]);
  }

  wallBump() {
    this.tone(120, 0.055, "sine", 0.035, 0, 82);
  }

  levelComplete() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((n, i) => {
      this.tone(n, 0.2, "triangle", 0.09, i * 0.095);
    });
    this.vibrate([30, 40, 30, 40, 60]);
  }

  victory() {
    const notes = [523, 659, 784, 988, 1047, 1319];
    notes.forEach((n, i) => {
      this.tone(n, 0.24, "triangle", 0.095, i * 0.09);
    });
    this.vibrate([40, 30, 40, 30, 90]);
  }

  fail() {
    this.tone(330, 0.18, "triangle", 0.075, 0, 260);
    this.tone(260, 0.28, "triangle", 0.075, 0.16, 175);
    this.vibrate([80, 50, 80]);
  }
}

export const gameAudio = new GameAudio();
