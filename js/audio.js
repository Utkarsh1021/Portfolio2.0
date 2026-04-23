/* ============================================
   AUDIO — Subtle UI Sound Effects
   ============================================ */

const AudioManager = (() => {
  let enabled = false;
  let audioCtx = null;

  /**
   * Lazily create AudioContext (requires user gesture)
   */
  function getCtx() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtx;
  }

  /**
   * Generate a short synth beep
   * @param {number} freq - Frequency in Hz
   * @param {number} duration - Duration in seconds
   * @param {string} type - Oscillator type
   * @param {number} volume - Gain (0-1)
   */
  function beep(freq = 800, duration = 0.08, type = 'sine', volume = 0.06) {
    if (!enabled) return;
    try {
      const ctx = getCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) { /* silent fail */ }
  }

  return {
    /** Enable/disable sound */
    toggle() {
      enabled = !enabled;
      const btn = document.getElementById('sound-toggle');
      if (btn) {
        btn.textContent = enabled ? '🔊' : '🔇';
        btn.classList.toggle('active', enabled);
      }
      if (enabled) beep(1200, 0.1, 'sine', 0.08);
      return enabled;
    },

    get isEnabled() { return enabled; },

    /** Short UI click */
    click() { beep(1000, 0.05, 'sine', 0.04); },

    /** Panel hover */
    hover() { beep(600, 0.03, 'sine', 0.02); },

    /** Boot sequence typing */
    type() { beep(800 + Math.random() * 400, 0.03, 'square', 0.02); },

    /** Success / access granted */
    success() {
      beep(800, 0.1, 'sine', 0.06);
      setTimeout(() => beep(1200, 0.15, 'sine', 0.06), 120);
    },

    /** Error */
    error() { beep(200, 0.2, 'sawtooth', 0.05); },

    /** Transition whoosh */
    transition() {
      if (!enabled) return;
      try {
        const ctx = getCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(200, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1500, ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      } catch (e) { /* silent */ }
    }
  };
})();
