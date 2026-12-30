/* =========================================================================
   SOUND ENGINE — Web Audio API Interactive SFX (Zero External Assets)
   ========================================================================= */
const SoundEngine = (function () {
  'use strict';

  let ctx = null;

  function getContext() {
    if (typeof window === 'undefined') return null;
    if (typeof state !== 'undefined' && state.settings && state.settings.sound_enabled === false) {
      return null;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      try { ctx = new AudioCtx(); } catch { return null; }
    }
    if (ctx.state === 'suspended') {
      try { ctx.resume(); } catch {}
    }
    return ctx;
  }

  function playTone(freq, startOffset, duration, type = 'sine', gainPeak = 0.14, freqEnd = null) {
    const audio = getContext();
    if (!audio) return;
    try {
      const now = audio.currentTime + startOffset;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (freqEnd) {
        osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {}
  }

  // Crisp coin-pop + soft confirm when logging an expense
  function playExpense() {
    playTone(587.33, 0, 0.09, 'triangle', 0.15, 783.99);   // D5 -> G5
    playTone(880.0, 0.07, 0.16, 'sine', 0.13, 1046.5);    // A5 -> C6
  }

  // Cheerful cash-register arpeggio when logging income & splitting 6 JARS
  function playIncome() {
    playTone(523.25, 0, 0.1, 'triangle', 0.14);           // C5
    playTone(659.25, 0.07, 0.1, 'triangle', 0.14);        // E5
    playTone(783.99, 0.14, 0.12, 'triangle', 0.14);       // G5
    playTone(1046.5, 0.21, 0.22, 'sine', 0.16);           // C6
  }

  // Snappy double-pop for instant 1-line Quick-Log
  function playQuickLog() {
    playTone(698.46, 0, 0.08, 'sine', 0.14, 880);
    playTone(1046.5, 0.06, 0.15, 'triangle', 0.15, 1318.5);
  }

  // Subtle tactile tap for navigation, theme changes, switches
  function playClick() {
    playTone(420, 0, 0.045, 'sine', 0.07, 520);
  }

  // Cute bubbly chirp when feeding or petting the companion pet
  function playPetFeed() {
    playTone(523.25, 0, 0.07, 'sine', 0.12, 659.25);
    playTone(783.99, 0.08, 0.12, 'sine', 0.13, 987.77);
  }

  // Celebratory fanfare when pet levels up or evolves
  function playLevelUp() {
    playTone(523.25, 0, 0.11, 'triangle', 0.15);          // C5
    playTone(659.25, 0.09, 0.11, 'triangle', 0.15);       // E5
    playTone(783.99, 0.18, 0.11, 'triangle', 0.15);       // G5
    playTone(1046.5, 0.27, 0.28, 'sine', 0.18);           // C6
    playTone(1318.5, 0.36, 0.32, 'sine', 0.14);           // E6
  }

  // Gentle two-tone alert for budget / FFA warning
  function playWarning() {
    playTone(440, 0, 0.12, 'sawtooth', 0.06);
    playTone(349.23, 0.13, 0.16, 'sawtooth', 0.06);
  }

  return {
    playExpense,
    playIncome,
    playQuickLog,
    playClick,
    playPetFeed,
    playLevelUp,
    playWarning,
  };
})();
