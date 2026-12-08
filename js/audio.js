(function () {
  window.AnatomyWorld = window.AnatomyWorld || {};

  const MUTE_STORAGE_KEY = "anatomy_world_muted_v1";

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      try {
        this.muted = localStorage.getItem(MUTE_STORAGE_KEY) === "1";
      } catch (_) {}
      this.ambientNodes = null;
      this.started = false;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      try {
        this.ctx = new AudioCtx();
        this.started = true;
        if (!this.muted) this.startAmbient();
      } catch (e) {
        this.ctx = null;
      }
    }

    setMuted(mute) {
      this.muted = Boolean(mute);
      try {
        localStorage.setItem(MUTE_STORAGE_KEY, this.muted ? "1" : "0");
      } catch (_) {}
      if (this.muted) {
        this.stopAmbient();
      } else if (this.ctx) {
        if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
        this.startAmbient();
      }
    }

    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }

    startAmbient() {
      if (!this.ctx || this.muted || this.ambientNodes) return;
      try {
        const now = this.ctx.currentTime;
        const master = this.ctx.createGain();
        master.gain.setValueAtTime(0.001, now);
        master.gain.exponentialRampToValueAtTime(0.032, now + 2.0);

        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(340, now);

        const osc1 = this.ctx.createOscillator();
        osc1.type = "sine";
        osc1.frequency.setValueAtTime(110, now); // A2

        const osc2 = this.ctx.createOscillator();
        osc2.type = "triangle";
        osc2.frequency.setValueAtTime(164.81, now); // E3

        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.frequency.setValueAtTime(0.14, now);
        lfoGain.gain.setValueAtTime(90, now);
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(master);
        master.connect(this.ctx.destination);

        osc1.start(now);
        osc2.start(now);
        lfo.start(now);

        this.ambientNodes = { master, osc1, osc2, lfo };
      } catch (e) {
        this.ambientNodes = null;
      }
    }

    stopAmbient() {
      if (!this.ambientNodes || !this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        this.ambientNodes.master.gain.cancelScheduledValues(now);
        this.ambientNodes.master.gain.setValueAtTime(this.ambientNodes.master.gain.value || 0.01, now);
        this.ambientNodes.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
        const nodes = this.ambientNodes;
        setTimeout(() => {
          try {
            nodes.osc1.stop();
            nodes.osc2.stop();
            nodes.lfo.stop();
            nodes.osc1.disconnect();
            nodes.osc2.disconnect();
            nodes.lfo.disconnect();
            nodes.master.disconnect();
          } catch (_) {}
        }, 420);
      } catch (_) {}
      this.ambientNodes = null;
    }

    playTone(freq, duration, type = "sine", volume = 0.08, delay = 0) {
      if (!this.ctx || this.muted) return;
      try {
        const now = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(volume, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch (_) {}
    }

    playStep() {
      this.playTone(130 + Math.random() * 25, 0.045, "triangle", 0.02);
    }

    playInteract() {
      this.playTone(523.25, 0.11, "sine", 0.06, 0);
      this.playTone(659.25, 0.14, "sine", 0.055, 0.06);
    }

    playLantern() {
      this.playTone(440, 0.16, "triangle", 0.06, 0);
      this.playTone(659.25, 0.22, "sine", 0.06, 0.07);
      this.playTone(880, 0.28, "sine", 0.045, 0.14);
    }

    playCorrect() {
      this.playTone(440, 0.16, "triangle", 0.075, 0);
      this.playTone(554.37, 0.18, "triangle", 0.075, 0.08);
      this.playTone(659.25, 0.28, "sine", 0.08, 0.16);
      this.playTone(880, 0.36, "sine", 0.06, 0.25);
    }

    playWrong() {
      this.playTone(220, 0.18, "sawtooth", 0.045, 0);
      this.playTone(185, 0.28, "triangle", 0.055, 0.12);
    }

    playSealUnlocked() {
      const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
      notes.forEach((n, idx) => {
        this.playTone(n, 0.34, "triangle", 0.08, idx * 0.09);
      });
    }

    playZoneTransition() {
      this.playTone(293.66, 0.24, "sine", 0.045, 0);
      this.playTone(349.23, 0.32, "sine", 0.04, 0.1);
    }
  }

  window.AnatomyWorld.SoundEngine = SoundEngine;
})();
