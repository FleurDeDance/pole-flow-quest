/* ==========================================================================
   POLE FLOW QUEST — Gentle Web Audio Studio Synthesizer
   Soft harmonic chimes for tempo, grip grading, flow timers & quest rewards
   ========================================================================== */

window.PFQ_AUDIO = (function () {
  let ctx = null;
  let enabled = true;

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration = 0.24, type = 'sine', volume = 0.075, delay = 0) {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  return {
    setEnabled(val) {
      enabled = !!val;
    },
    tick(soft = false) {
      playTone(soft ? 440 : 528, 0.09, 'triangle', soft ? 0.035 : 0.055);
    },
    phase(kind) {
      if (kind === 'up' || kind === 'high') {
        playTone(440, 0.32, 'sine', 0.07, 0);
        playTone(554.37, 0.32, 'sine', 0.05, 0.06);
      } else if (kind === 'hold' || kind === 'mid') {
        playTone(587.33, 0.28, 'sine', 0.055, 0);
      } else {
        playTone(493.88, 0.34, 'sine', 0.06, 0);
        playTone(369.99, 0.42, 'sine', 0.05, 0.07);
      }
    },
    cardSwap() {
      playTone(349.23, 0.1, 'triangle', 0.045, 0);
      playTone(466.16, 0.12, 'triangle', 0.045, 0.05);
    },
    setDone() {
      playTone(523.25, 0.26, 'sine', 0.07, 0);
      playTone(659.25, 0.34, 'sine', 0.07, 0.1);
    },
    questComplete() {
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((n, idx) => playTone(n, 0.46, 'sine', 0.07, idx * 0.1));
    }
  };
})();
