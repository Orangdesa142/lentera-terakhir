// Lentera Terakhir — semua suara disintesis WebAudio, tanpa file audio.
// AudioContext dibuat malas (setelah interaksi pertama, sesuai autoplay policy).

export function createAudio() {
  const api = {
    ctx: null,
    muted: false,
    windNodes: null,
  };

  function ensure() {
    if (api.ctx) {
      if (api.ctx.state === 'suspended') api.ctx.resume().catch(() => {});
      return api.ctx;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      api.ctx = new AC();
    } catch {
      return null;
    }
    return api.ctx;
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    const ctx = ensure();
    if (!ctx || api.muted) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noiseBurst(dur, vol, filterFreq) {
    const ctx = ensure();
    if (!ctx || api.muted) return;
    const t0 = ctx.currentTime;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(t0);
  }

  return {
    get muted() {
      return api.muted;
    },
    setMuted(m) {
      api.muted = m;
      if (api.windNodes) api.windNodes.gain.gain.value = m ? 0 : 0.05;
    },
    unlock() {
      ensure();
    },
    click() {
      tone(660, 0.07, 'sine', 0.12);
    },
    pickup() {
      tone(523.25, 0.12, 'sine', 0.14);
      tone(659.25, 0.12, 'sine', 0.14, 0.08);
      tone(783.99, 0.2, 'sine', 0.16, 0.16);
    },
    use() {
      tone(392, 0.1, 'triangle', 0.14);
      tone(523.25, 0.16, 'triangle', 0.14, 0.09);
    },
    error() {
      tone(196, 0.18, 'sawtooth', 0.05);
      tone(155.56, 0.22, 'sawtooth', 0.05, 0.1);
    },
    talk() {
      tone(440, 0.06, 'sine', 0.08);
      tone(493.88, 0.06, 'sine', 0.08, 0.07);
    },
    step() {
      noiseBurst(0.09, 0.1, 900);
    },
    gull() {
      tone(1250, 0.12, 'sine', 0.1, 0, 2100);
      tone(1250, 0.12, 'sine', 0.09, 0.16, 1900);
    },
    fanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      notes.forEach((n, i) => tone(n, 0.28, 'triangle', 0.16, i * 0.13));
      tone(1318.5, 0.6, 'sine', 0.12, notes.length * 0.13);
    },
    startWind() {
      const ctx = ensure();
      if (!ctx || api.windNodes) return;
      try {
        const len = ctx.sampleRate * 2;
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 420;
        const gain = ctx.createGain();
        gain.gain.value = api.muted ? 0 : 0.05;
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.09;
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = 0.02;
        lfo.connect(lfoGain).connect(gain.gain);
        src.connect(filter).connect(gain).connect(ctx.destination);
        src.start();
        lfo.start();
        api.windNodes = { gain, src, lfo };
      } catch {
        // Angin gagal mulai: permainan tetap jalan tanpa suara ambient.
      }
    },
  };
}
