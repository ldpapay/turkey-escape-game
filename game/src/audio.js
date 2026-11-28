// All sound is synthesised with the Web Audio API: no audio files, no
// network, nothing to load. A tiny helper builds short blips, slides and
// noise bursts, and each named sound is a few of those in a row.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context === null) {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        context = new AudioContext();
      } catch {
        context = null;
      }
    }
    if (context !== null && context.state === 'suspended') context.resume();
    return context;
  }

  function tone(startFreq, endFreq, seconds, type, volume, when = 0) {
    const ctx = ensure();
    if (ctx === null || muted) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + seconds);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  function noise(seconds, volume, when = 0, lowpass = 1200) {
    const ctx = ensure();
    if (ctx === null || muted) return;
    const t0 = ctx.currentTime + when;
    const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start(t0);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    jump() {
      tone(320, 640, 0.14, 'sine', 0.16);
    },
    doubleJump() {
      tone(420, 840, 0.14, 'sine', 0.16);
      tone(640, 980, 0.12, 'triangle', 0.1, 0.05);
    },
    slide() {
      noise(0.18, 0.1, 0, 900);
    },
    dash() {
      noise(0.3, 0.2, 0, 2400);
      tone(180, 520, 0.25, 'sawtooth', 0.07);
    },
    corn() {
      tone(880, 1320, 0.09, 'sine', 0.16);
      tone(1320, 1760, 0.1, 'sine', 0.12, 0.07);
    },
    feather() {
      tone(660, 990, 0.1, 'triangle', 0.14);
      tone(990, 1320, 0.1, 'triangle', 0.14, 0.09);
      tone(1320, 1980, 0.16, 'triangle', 0.14, 0.18);
    },
    hit() {
      noise(0.22, 0.3, 0, 500);
      tone(160, 60, 0.25, 'sawtooth', 0.2);
    },
    caught() {
      tone(392, 370, 0.18, 'triangle', 0.18);
      tone(370, 349, 0.18, 'triangle', 0.18, 0.16);
      tone(349, 311, 0.18, 'triangle', 0.18, 0.32);
      tone(311, 233, 0.4, 'triangle', 0.2, 0.48);
    },
    gobble() {
      // The turkey's own greeting: three quick low gobbles.
      for (let i = 0; i < 3; i += 1) {
        tone(220, 110, 0.09, 'square', 0.08, i * 0.11);
        tone(180, 90, 0.07, 'square', 0.06, i * 0.11 + 0.05);
      }
    },
    stage() {
      tone(523, 523, 0.12, 'triangle', 0.16);
      tone(659, 659, 0.12, 'triangle', 0.16, 0.11);
      tone(784, 784, 0.22, 'triangle', 0.18, 0.22);
    },
    storm() {
      noise(0.5, 0.25, 0, 400);
      tone(120, 40, 0.4, 'sawtooth', 0.14);
    },
    medal() {
      tone(880, 880, 0.1, 'triangle', 0.14);
      tone(1175, 1175, 0.14, 'triangle', 0.14, 0.09);
      tone(1568, 1568, 0.2, 'triangle', 0.14, 0.18);
    },
    buy() {
      tone(660, 990, 0.1, 'sine', 0.16);
      tone(990, 1320, 0.12, 'sine', 0.14, 0.08);
    },
    decision() {
      tone(440, 440, 0.12, 'square', 0.1);
      tone(554, 554, 0.12, 'square', 0.1, 0.11);
    },
    escaped() {
      const notes = [523, 659, 784, 1047, 784, 1047];
      notes.forEach((note, i) => tone(note, note, 0.18, 'triangle', 0.16, i * 0.13));
    },
    click() {
      tone(700, 700, 0.05, 'sine', 0.1);
    },
  };
}
