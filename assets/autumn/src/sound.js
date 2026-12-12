/* 秋日森林 · 程序合成的林地声景。只在用户打开声音时创建 AudioContext。 */
(() => {
  'use strict';
  const { random } = Math;
  const rand = (a, b) => a + (b - a) * random();
  const bound = (v, lo = -1, hi = 1) => Math.max(lo, Math.min(hi, Number(v) || 0));
  const pick = a => a[Math.floor(random() * a.length)];
  const freq = midi => 440 * 2 ** ((midi - 69) / 12);
  let ac, output, mix, room, noise;
  const beds = [];
  let enabled = false, paused = false, dusk = 0, raining = false;
  let scheduler, release, birdAt = 0, melodyAt = 0, dropAt = 0, phraseIndex = 0;
  const voices = new Set();
  const last = new Map();
  const on = () => enabled && !paused && !document.hidden;
  const gain = amount => {
    const g = ac.createGain();
    g.gain.value = amount;
    return g;
  };
  function panNode(pan, wet = 0) {
    const p = ac.createStereoPanner ? ac.createStereoPanner() : gain(1);
    if (p.pan) p.pan.value = bound(pan);
    p.connect(mix);
    if (wet) p.connect(gain(wet)).connect(room);
    return p;
  }
  function filter(f, q, type = 'bandpass') {
    const n = ac.createBiquadFilter();
    n.type = type;
    n.frequency.value = f;
    n.Q.value = q;
    return n;
  }
  function noiseSource(rate) {
    const n = ac.createBufferSource();
    n.buffer = noise;
    n.loop = true;
    n.playbackRate.value = rate;
    return n;
  }
  function lfo(target, hz, depth) {
    const mod = ac.createOscillator();
    mod.frequency.value = hz;
    mod.connect(gain(depth)).connect(target);
    mod.start();
  }
  function bed(pan, center, q, amp, rate, drift) {
    const source = noiseSource(rate);
    const band = filter(center, q);
    const volume = gain(amp);
    const level = gain(0);
    source.connect(band).connect(volume).connect(level).connect(panNode(pan));
    lfo(volume.gain, drift, amp * .32);
    lfo(band.frequency, drift * .71, center * .23);
    source.start(0, rand(0, noise.duration));
    return level.gain;
  }
  // A shared stereo reflection tail and one noise buffer keep the scene offline.
  function setup() {
    output = gain(0);
    mix = ac.createDynamicsCompressor();
    mix.threshold.value = -17;
    mix.knee.value = 9;
    mix.ratio.value = 4;
    mix.attack.value = .005;
    mix.release.value = .26;
    mix.connect(output).connect(ac.destination);
    room = ac.createConvolver();
    const tail = ac.createBuffer(2, Math.floor(ac.sampleRate * 1.8), ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const data = tail.getChannelData(c);
      for (let i = Math.floor(ac.sampleRate * .026); i < data.length; i++)
        data[i] = rand(-1, 1) * (1 - i / data.length) ** 3.4;
    }
    room.buffer = tail;
    room.connect(filter(4700, .6, 'lowpass')).connect(mix);
    noise = ac.createBuffer(1, Math.ceil(ac.sampleRate * 5.7), ac.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = rand(-1, 1);
    beds.length = 0;
    for (const side of [-1, 1]) {
      const pan = side * .74;
      // Each side has an independent playback rate and breathing cycle.
      beds.push({
        wind: bed(pan, 355, .86, .085, .78 + side * .04, .083 + side * .024),
        brook: bed(side * .4 - .18, 1260, .83, .035, 1.01 + side * .06, .16 + side * .022),
        rain: bed(pan, 2860, .66, .059, 1.17 + side * .09, .195 + side * .063)
      });
    }
    environment();
  }
  function environment() {
    if (!ac) return;
    for (const { wind, brook, rain } of beds) {
      wind.setTargetAtTime(.92 - .35 * dusk, ac.currentTime, .55);
      brook.setTargetAtTime(.96 - .42 * dusk, ac.currentTime, .65);
      rain.setTargetAtTime(raining ? 1 : 0, ac.currentTime, .42);
    }
  }

  // Each short voice has its own envelope. Pending bursts count against the cap.
  function voice(src, sound, dest, t, len, peak, rise, hold = 0) {
    const env = gain(0);
    const g = env.gain;
    g.setValueAtTime(0, t);
    g.linearRampToValueAtTime(peak, t + rise);
    if (hold) g.setValueAtTime(peak, t + rise + hold);
    g.exponentialRampToValueAtTime(.00001, t + len);
    g.linearRampToValueAtTime(0, t + len + .012);
    sound.connect(env).connect(dest);
    voices.add(src);
    src.onended = () => { voices.delete(src); src.disconnect(); env.disconnect(); };
    if (src.buffer) src.start(t, rand(0, noise.duration));
    else src.start(t);
    src.stop(t + len + .018);
  }
  function note(dest, t, hz, len, amp, rise = .008, hold = 0) {
    if (voices.size >= 88) return;
    const o = ac.createOscillator();
    if (Array.isArray(hz)) {
      o.frequency.setValueAtTime(hz[0], t);
      for (let i = 1; i < hz.length; i++)
        o.frequency.exponentialRampToValueAtTime(hz[i], t + len * i / (hz.length - 1));
    } else o.frequency.value = hz;
    voice(o, o, dest, t, len, amp, rise, hold);
  }
  function rustle(dest, t, center, len, amp, rise = .018, q = .92) {
    if (voices.size >= 88) return;
    const src = noiseSource(rand(.74, 1.19));
    const band = filter(center, q);
    src.connect(band);
    voice(src, band, dest, t, len, amp, rise);
  }
  function key(dest, t, midi, amp, len = 2.3, metal = false) {
    const f = freq(midi);
    note(dest, t, f, len, amp, .009);
    note(dest, t, f * (metal ? 2.73 : 2.003), len * .56, amp * (metal ? .24 : .27));
    note(dest, t, f * (metal ? 4.16 : 3.987), len * .22, amp * .105, .005);
    if (!metal) rustle(dest, t, 920, .06, amp * .54, .003);
  }
  function warble(dest, t, amp, scale = 1) {
    const f = rand(1450, 1990) * scale;
    const calls = pick([
      [[0, 1, 1.41, 1.2], [.16, 1.2, 1.57, 1], [.35, 1.35, 1.2, .85]],
      [[0, 1.15, 1.08, 1.57], [.24, 1.12, 1.52, 1.46]],
      [[0, .96, 1.48, 1.57], [.2, 1.47, 1.28, 1.14], [.31, 1.3, 1.18, 1.04]]
    ]);
    for (const [d, a, b, c] of calls) {
      const len = rand(.097, .17);
      note(dest, t + d, [f*a, f*b, f*c], len, amp * rand(.75, 1), .023, len * .38);
    }
  }
  function drop(dest, t, amp) {
    const f = rand(440, 1060);
    note(dest, t, [f, f * 1.85, f * 2.1], rand(.061, .109), amp, .006, .011);
  }
  const minGap = { birds: .32, leaves: .13, water: .14, fish: .2, horn: 1.55,
    bell: .29, lantern: .26, deer: .43, fox: .38, mushroom: .1, wind: .85,
    chime: .33, finish: 1.75, rain: .42 };
  function play(name, pan = 0) {
    if (!ac || !on() || !Object.hasOwn(minGap, name)) return;
    const t = ac.currentTime + .009;
    if (t - (last.get(name) ?? -100) < minGap[name] || voices.size > 73) return;
    last.set(name, t);
    const p = bound(pan) * .83;
    const d = panNode(p, .27);
    switch (name) {
      case 'birds':
        for (let i = 0; i < 6; i++)
          rustle(d, t + i * .068, rand(530, 1830), .18, .103 - i * .011, .019);
        warble(d, t + .06, .033);
        warble(panNode(p * .46, .46), t + rand(.43, .81), .019, 1.15);
        break;
      case 'leaves':
      case 'wind': {
        const gust = name === 'wind';
        rustle(d, t, gust ? 630 : 1820, gust ? 3.7 : .76, .162, gust ? .68 : .103);
        const other = panNode(gust ? -.74 : p * .68, .16);
        for (let i = 0; i < 9; i++)
          rustle(i < 5 ? d : other, t + i * (gust ? .135 : .053), rand(1120, 4820),
            rand(.09, .26), rand(.028, .071), .011);
        break;
      }
      case 'water':
      case 'fish': {
        const jump = name === 'fish';
        rustle(d, t, jump ? 1460 : 1960, jump ? .85 : .38, jump ? .21 : .094, .024);
        note(d, t, jump ? [264, 129, 90] : [334, 193, 125], .29, .068, .011);
        for (let i = 0; i < (jump ? 7 : 3); i++) drop(d, t + .04 + i * rand(.038, .069), .03);
        break;
      }
      case 'horn':
        for (const f of [293.66, 367, 441]) {
          const curve = [.88, 1.006, 1, 1.004, .993, .87].map(x => x * f);
          note(d, t, curve, 1.24, f < 300 ? .078 : .04, .169, .56);
          note(d, t, curve.map(x => x * 2.01), 1.13, .013, .16, .54);
        }
        rustle(d, t, 1290, 1.61, .154, .185);
        for (let i = 0; i < 5; i++)
          rustle(d, t + .67 + i * .32, 392, .34, .21 - .022 * i, .037);
        break;
      case 'bell':
        key(d, t, 81, .092, 3.6, true);
        key(d, t + .08, 69, .049, 2.9);
        break;
      case 'lantern':
        rustle(d, t, 2780, .29, .12, .008);
        key(d, t + .035, 66, .067);
        key(d, t + .177, 73, .04, 2.46, true);
        break;
      case 'deer':
      case 'fox': {
        const fox = name === 'fox';
        const steps = fox ? [0, .09, .23, .36, .44] : [0, .115, .44, .52];
        steps.forEach((s, i) => {
          const volume = 1 - i * .131;
          note(d, t + s, fox ? [250, 168, 106] : [187, 127, 73], .151, volume * .062, .005);
          rustle(d, t + s, rand(520, 1700), .235, volume * .143, .01);
        });
        rustle(d, t + .27, 2110, .88, .078, .09);
        break;
      }
      case 'mushroom': {
        const f = freq(pick([62, 64, 66, 69, 71, 74]));
        note(d, t, [f * .59, f, f], .155, .104, .017, .033);
        note(d, t + .06, f * 2, .34, .035);
        break;
      }
      case 'chime':
      case 'finish': {
        const finish = name === 'finish';
        const chord = finish ? [50, 57, 62, 66, 69, 76, 81, 86] : [81, 86, 88];
        chord.forEach((m, i) => key(d, t + i * (finish ? .172 : .145),
          m, (finish ? .084 : .042) * .901 ** i, finish ? 3.45 : 2, m > 74));
        if (finish) melodyAt = t + 8;
        break;
      }
      case 'rain':
        rustle(d, t, 3220, 1.57, .095, .19);
        for (let i = 0; i < 6; i++) drop(d, t + .035 + i * rand(.084, .16), .019);
        break;
    }
  }
  const phrases = [
    [[0,50],[.8,69],[1.32,71],[2.35,76],[3.42,74]],
    [[0,57],[.56,66],[1.17,64],[2.73,62]],
    [[0,47],[1.15,62],[1.76,69],[3.02,66],[3.73,64]],
    [[0,50],[.67,57],[1.61,69],[2.38,76],[3.58,74],[4.22,62]]
  ];
  function tick() {
    if (!on() || ac.state !== 'running' || voices.size > 44) return;
    const t = ac.currentTime + .094;
    if (t >= melodyAt) {
      const d = panNode(rand(-.23, .23), .63);
      for (const [offset, midi] of phrases[phraseIndex++ % phrases.length]) {
        const low = midi < 60;
        key(d, t + offset * (1.04 + .27 * dusk), midi, low ? .04 : rand(.021, .031), low ? 5.3 : 3.45);
      }
      melodyAt = t + rand(11, 17);
    }
    if (t >= birdAt) {
      const d = panNode(rand(-.96, .96), .54);
      if (random() < dusk) {
        const f = rand(3370, 3920);
        for (let i = 0; i < 5; i++) note(d, t + i * .087, [f, f * 1.032], .079, .007, .017, .02);
      } else warble(d, t, raining ? .009 : .014);
      birdAt = t + rand(4.2, 9.6);
    }
    if (t >= dropAt) {
      drop(panNode(rand(-.9,.9), .26), t, raining ? .011 : .007);
      dropAt = t + (raining ? rand(.37, 1) : rand(2.2, 5.2));
    }
  }
  function sync() {
    if (!ac || ac.state === 'closed') return;
    clearTimeout(release);
    clearInterval(scheduler);
    const active = on(), now = ac.currentTime;
    output.gain.setTargetAtTime(active ? .88 : 0, now, active ? .12 : .035);
    if (active) {
      if (ac.state !== 'running') ac.resume().catch(() => {});
      scheduler = setInterval(tick, 325);
    } else {
      release = setTimeout(() => {
        if (!on() && ac.state === 'running') ac.suspend().catch(() => {});
      }, 240);
    }
  }
  window.WoodsAudio = {
    setEnabled(value) {
      if (value && !ac) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return false;
        try {
          ac = new Audio();
          setup();
          birdAt = ac.currentTime + 1.7;
          melodyAt = ac.currentTime + .4;
          dropAt = ac.currentTime + 3.2;
        } catch (_) {
          if (ac) ac.close().catch(() => {});
          ac = null;
          return false;
        }
      }
      enabled = !!value;
      sync();
      return enabled;
    },
    setPaused(value) { if (paused !== !!value) { paused = !!value; sync(); } },
    setDusk(value) {
      const next = bound(value, 0, 1);
      if (next !== dusk) { dusk = next; environment(); }
    },
    setRain(value) { if (raining !== !!value) { raining = !!value; environment(); } },
    play
  };
  document.addEventListener('visibilitychange', sync);
})();
