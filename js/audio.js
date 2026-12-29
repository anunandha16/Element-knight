(function (global) {
  "use strict";

  const EK = (global.ElementKnight = global.ElementKnight || {});
  const { ELEMENTS } = EK.CONFIG;

  class AudioManager {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.musicTimer = null;
      this.noteIndex = 0;
      this.scale = [293.66, 349.23, 440.0, 523.25, 440.0, 392.0, 349.23, 329.63];
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume();
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.muted) {
        this.stopMusic();
      } else {
        this.startMusic();
      }
      return this.muted;
    }

    _playTone(freq, duration, type = "sine", volume = 0.12, slideTo = null) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      }
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    }

    playAttack(element) {
      this.init();
      if (element === ELEMENTS.FIRE) {
        this._playTone(220, 0.16, "sawtooth", 0.09, 95);
      } else if (element === ELEMENTS.ICE) {
        this._playTone(760, 0.14, "triangle", 0.09, 1120);
      } else {
        this._playTone(540, 0.11, "square", 0.07, 180);
      }
    }

    playSwitch() {
      this.init();
      this._playTone(520, 0.08, "sine", 0.07, 680);
    }

    playHit(isEffective) {
      this.init();
      if (isEffective) {
        this._playTone(660, 0.14, "triangle", 0.12, 880);
      } else {
        this._playTone(160, 0.09, "sawtooth", 0.08, 90);
      }
    }

    startMusic() {
      this.init();
      if (this.muted || this.musicTimer || !this.ctx) return;
      this.musicTimer = setInterval(() => {
        if (this.muted || EK.state.screen !== EK.CONFIG.SCREENS.PLAYING) return;
        const freq = this.scale[this.noteIndex % this.scale.length];
        this._playTone(freq, 0.45, "sine", 0.035);
        this.noteIndex += 1;
      }, 480);
    }

    stopMusic() {
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    }
  }

  EK.Audio = new AudioManager();
})(window);
