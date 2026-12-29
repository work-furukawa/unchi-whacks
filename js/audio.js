// BGM と効果音。音源ファイルは使わず Web Audio で合成する。
globalThis.UT = globalThis.UT || {};

UT.audio = (() => {
  let ctx = null;
  let master = null;
  let noise = null;
  let muted = false;
  let bgm = null;
  let tempo = 1;

  // ブラウザの制限で、音はユーザー操作の中で初期化する必要がある
  function unlock() {
    const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Ctx) return;
    if (!ctx) {
      ctx = new Ctx();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.6;
      master.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    resume();
  }

  function resume() {
    if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
  }
  function suspend() {
    if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {});
  }

  function envelope(at, length, volume, out = master) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    gain.connect(out);
    return gain;
  }

  function tone({ from, to = from, length, volume = 0.2, type = 'sine', delay = 0, at = ctx.currentTime + delay, out }) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(to, at + length);
    osc.connect(envelope(at, length, volume, out));
    osc.start(at);
    osc.stop(at + length + 0.02);
  }

  function burst({ frequency, length, volume, at = ctx.currentTime, out }) {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    src.connect(filter).connect(envelope(at, length, volume, out));
    src.start(at);
    src.stop(at + length);
  }

  const sounds = {
    count: () => tone({ from: 523, length: 0.18, type: 'triangle', volume: 0.4 }),
    start: () => [784, 1047].forEach((f, i) => tone({ from: f, length: 0.35, type: 'triangle', volume: 0.4, delay: i * 0.09 })),
    spawn: () => tone({ from: 260, to: 720, length: 0.1, volume: 0.22 }),
    hide: () => tone({ from: 420, to: 130, length: 0.14, volume: 0.16 }),
    hit: () => {
      burst({ frequency: 900, length: 0.12, volume: 0.7 });
      tone({ from: 340, to: 80, length: 0.16, type: 'square', volume: 0.16 });
    },
    specialHit: () => {
      burst({ frequency: 1400, length: 0.12, volume: 0.6 });
      [1047, 1319, 1568, 2093].forEach((f, i) => tone({ from: f, length: 0.22, type: 'triangle', volume: 0.3, delay: i * 0.055 }));
    },
    alarm: () => [988, 740].forEach((f, i) => tone({ from: f, length: 0.24, type: 'square', volume: 0.11, delay: i * 0.22 })),
    finish: () => [784, 659, 784, 1047].forEach((f, i) => tone({ from: f, length: 0.3, type: 'triangle', volume: 0.35, delay: i * 0.13 })),
  };

  // 8分音符 8個 × 8小節。数字は MIDI ノート、0 は休符
  const MELODY = [
    [72, 0, 76, 0, 79, 76, 72, 0], [74, 0, 77, 0, 81, 77, 74, 0], [79, 79, 0, 77, 76, 0, 74, 0], [72, 0, 76, 74, 72, 0, 67, 0],
    [72, 0, 76, 0, 79, 76, 72, 0], [81, 0, 77, 0, 74, 77, 81, 0], [79, 0, 78, 79, 0, 74, 76, 74], [72, 0, 67, 0, 72, 0, 0, 0],
  ].flat();
  const BASS = [48, 50, 43, 48, 48, 53, 43, 48];
  const hz = (note) => 440 * 2 ** ((note - 69) / 12);

  function startBgm(bpm) {
    stopBgm();
    if (!ctx) return;
    const out = ctx.createGain();
    out.gain.value = 0.32;
    out.connect(master);
    tempo = 1;
    let index = 0;
    let at = ctx.currentTime + 0.05;
    // 少し先の音符まで予約しておき、タイマーの揺れを音に出さない
    const schedule = () => {
      while (at < ctx.currentTime + 0.25) {
        const beat = 30 / (bpm * tempo);
        const note = MELODY[index % MELODY.length];
        const root = BASS[Math.floor(index / 8) % BASS.length];
        if (note) tone({ from: hz(note), length: beat * 0.85, type: 'square', volume: 0.13, at, out });
        if (index % 2 === 0) tone({ from: hz(root + (index % 4 ? 7 : 0)), length: beat * 1.3, type: 'triangle', volume: 0.45, at, out });
        else burst({ frequency: 6000, length: 0.05, volume: 0.16, at, out });
        index += 1;
        at += beat;
      }
    };
    schedule();
    bgm = { out, timer: setInterval(schedule, 60) };
  }

  function stopBgm() {
    if (!bgm) return;
    clearInterval(bgm.timer);
    bgm.out.disconnect();
    bgm = null;
  }

  return {
    unlock, resume, suspend, startBgm, stopBgm,
    setBgmTempo(ratio) {
      tempo = ratio;
    },
    play(name) {
      if (ctx && !muted) sounds[name]();
    },
    setMuted(value) {
      muted = value;
      if (master) master.gain.value = muted ? 0 : 0.6;
    },
  };
})();
