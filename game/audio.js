// All sound is synthesized with WebAudio — no audio files, no network.
// Gobbles, blips, an alarm sting when the farmer spots the turkey, a
// thud when it is hurt, and a small autumn bass-and-pluck tune that
// loops while the run is on. M toggles mute.

export function createAudio() {
  let ctx = null;
  let muted = false;
  let musicTimer = null;
  let step = 0;

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    const c = ensure();
    if (!c || muted) return;
    const t0 = c.currentTime + when;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, when = 0, lowpass = 1200) {
    const c = ensure();
    if (!c || muted) return;
    const t0 = c.currentTime + when;
    const len = Math.floor(c.sampleRate * dur);
    const buffer = c.createBuffer(1, len, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = c.createGain();
    gain.gain.value = vol;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(t0);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      if (muted) this.stopMusic();
      return muted;
    },
    isMuted() {
      return muted;
    },
    gobble() {
      // A turkey's gobble: four quick falling chirps.
      for (let i = 0; i < 4; i++) tone(520 - i * 90, 0.09, 'square', 0.12, i * 0.09, 300 - i * 50);
      noise(0.12, 0.05, 0, 900);
    },
    jump() {
      tone(280, 0.14, 'sine', 0.14, 0, 560);
    },
    corn() {
      tone(880, 0.08, 'triangle', 0.16);
      tone(1320, 0.1, 'triangle', 0.12, 0.07);
    },
    feather() {
      // A golden feather: a rising arpeggio, bright and quick.
      tone(880, 0.1, 'triangle', 0.16);
      tone(1174, 0.1, 'triangle', 0.16, 0.08);
      tone(1568, 0.16, 'triangle', 0.16, 0.16);
      noise(0.14, 0.03, 0, 4000);
    },
    comboUp() {
      // The combo multiplier climbs a step: a quick rising triplet.
      tone(1047, 0.09, 'triangle', 0.14);
      tone(1319, 0.09, 'triangle', 0.14, 0.07);
      tone(1568, 0.14, 'triangle', 0.14, 0.14);
    },
    splash() {
      // Cold river water: a low splash of noise under a falling note.
      noise(0.3, 0.2, 0, 900);
      tone(220, 0.2, 'sine', 0.1, 0, 110);
    },
    alert() {
      // The farmer spotted the turkey: two sharp brass stabs.
      tone(220, 0.16, 'sawtooth', 0.16, 0, 233);
      tone(233, 0.2, 'sawtooth', 0.16, 0.16, 220);
      noise(0.1, 0.06, 0, 2000);
    },
    hurt() {
      tone(160, 0.25, 'sawtooth', 0.2, 0, 70);
      noise(0.18, 0.16, 0, 500);
    },
    click() {
      tone(660, 0.06, 'triangle', 0.12);
    },
    win() {
      const notes = [523, 659, 784, 1047, 784, 1047];
      notes.forEach((n, i) => tone(n, 0.22, 'triangle', 0.16, i * 0.13));
    },
    caught() {
      const notes = [392, 370, 349, 311];
      notes.forEach((n, i) => tone(n, 0.3, 'sawtooth', 0.12, i * 0.22));
    },
    startMusic() {
      if (musicTimer || !ensure()) return;
      // A lazy autumn loop: root notes under a plucked fifth.
      const bass = [110, 98, 87, 110, 131, 110, 98, 87];
      const pluck = [220, 262, 330, 262, 294, 330, 392, 330];
      musicTimer = window.setInterval(() => {
        if (muted) return;
        const i = step % 8;
        tone(bass[i], 0.5, 'triangle', 0.07);
        if (step % 2 === 0) tone(pluck[i], 0.22, 'sine', 0.05);
        step += 1;
      }, 300);
    },
    stopMusic() {
      if (musicTimer) {
        window.clearInterval(musicTimer);
        musicTimer = null;
      }
    },
  };
}
