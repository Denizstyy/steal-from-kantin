// Tüm sesler tarayıcıda üretilir; ses dosyası yoktur.
{
let ac, out, mus, timer = 0, vm = .6, vs = .9, on = true, mode = 'calm', beat = 0, next = 0;
const f = n => 440 * 2 ** ((n - 69) / 12);
function init() { if (ac) { ac.resume(); run(true); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = on ? .8 * vs : 0; out.connect(ac.destination); mus = ac.createGain(); mus.gain.value = on ? .42 * vm : 0; mus.connect(ac.destination); next = ac.currentTime + .1; run(true); } catch (e) { ac = null; } }
// Müzik zamanlayıcısı tektir; ses askıdayken durur.
function run(b) { if (b && !timer) timer = setInterval(music, 90); if (!b && timer) { clearInterval(timer); timer = 0; } }
function tone(fr, t, d, type = 'sine', v = .2, to, dst) { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(fr, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(dst || out); o.start(t); o.stop(t + d + .02); o.onended = () => { o.disconnect(); g.disconnect(); }; }
let nb; function noise(t, d, fq, v, type = 'bandpass', dst) { if (!ac) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; b.type = type; b.frequency.value = fq; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b).connect(g).connect(dst || out); s.start(t, Math.random() * .2, d); s.onended = () => { s.disconnect(); b.disconnect(); g.disconnect(); }; }
const BASS = [38, 0, 45, 0, 41, 0, 45, 43, 36, 0, 43, 0, 40, 41, 40, 37], LEAD = [0, 62, 0, 65, 0, 0, 64, 0, 0, 60, 0, 64, 0, 62, 0, 0];
function music() {
  if (!ac || ac.state !== 'running') return; if (next < ac.currentTime) next = ac.currentTime + .02;
  while (next < ac.currentTime + .2) {
    const c = mode === 'chase', i = beat % 16;
    if (mode === 'dark') { if (i % 8 === 0) { tone(55, next, 1.6, 'sawtooth', .1, 52, mus); tone(58.3, next, 1.6, 'triangle', .22, 0, mus); } if (i === 5 && Math.random() < .5) tone(1500, next, .5, 'sine', .03, 900, mus); } else if (mode !== 'off') { const b = BASS[i]; if (b) tone(f(b + (c ? 0 : 12)), next, c ? .16 : .24, c ? 'sawtooth' : 'triangle', c ? .16 : .3, 0, mus); if (c && i % 2) noise(next, .05, 6000, .12, 'highpass', mus); if (c && i % 4 === 0) tone(90, next, .12, 'sine', .5, 45, mus); if (!c && i % 4 === 2) noise(next, .03, 5000, .05, 'highpass', mus); const l = LEAD[i]; if (l && (beat >> 4) % 2) tone(f(l + (c ? 12 : 0)), next, .16, c ? 'square' : 'triangle', c ? .06 : .14, 0, mus); }
    beat++; next += c ? .125 : .21;
  }
}
const N = () => ac ? ac.currentTime + .01 : 0;
const sfx = {
  phone: () => { const t = N(); for (let j = 0; j < 2; j++) for (let i = 0; i < 8; i++) tone(i % 2 ? 1040 : 830, t + j * .9 + i * .055, .05, 'square', .08); },
  horn: () => { const t = N(); for (const d of [0, .22]) { tone(392, t + d, .16, 'square', .07); tone(494, t + d, .16, 'square', .07); } }, motor: (k, v = 0) => { const t = N(); tone(46 + v * 5, t, .24, 'sawtooth', .07 * k, 48 + v * 5); noise(t, .22, 160 + v * 30, .16 * k, 'lowpass'); },
  bird: () => { const t = N(), b = 2400 + Math.random() * 1400; for (let i = 0; i < 2 + Math.random() * 3; i++) tone(b, t + i * .13, .09, 'sine', .035, b * (1.15 + Math.random() * .3)); }, purr: () => { const t = N(); tone(620, t, .3, 'triangle', .1, 440); for (let i = 0; i < 9; i++) noise(t + .3 + i * .07, .05, 120, .3, 'lowpass'); },
  crunch: () => { const t = N(); for (let i = 0; i < 4; i++) noise(t + i * .14, .07, 1700 + i * 250, .2); }, alarm: () => { const t = N(); for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) tone(1320, t + j * .55 + i * .12, .07, 'square', .07); },
  step: k => { noise(N(), .07, 300 + Math.random() * 160, .16 * k, 'lowpass'); }, grab: () => { const t = N(); tone(520, t, .09, 'triangle', .25, 780); tone(980, t + .07, .14, 'triangle', .22); }, rustle: () => noise(N(), .08, 3200, .06),
  bank: n => { const t = N(); for (let i = 0; i < Math.min(8, 2 + n); i++) tone(f([72, 76, 79, 84, 88, 91, 96, 100][i]), t + i * .07, .2, 'triangle', .2); noise(t, .12, 6500, .1, 'highpass'); },
  spot: () => { const t = N(); tone(300, t, .12, 'square', .16, 620); tone(620, t + .12, .3, 'square', .16, 600); }, hm: () => tone(210, N(), .22, 'triangle', .22, 290), caught: () => { const t = N();[62, 61, 60, 59].forEach((n, i) => tone(f(n), t + i * .24, i === 3 ? .8 : .22, 'sawtooth', .16, f(n - (i === 3 ? 2 : 0)))); },
  door: () => { noise(N(), .1, 900, .3); tone(140, N(), .1, 'square', .1, 80); }, click: () => tone(660, N(), .06, 'triangle', .15), no: () => tone(180, N(), .16, 'square', .1, 130), win: () => { const t = N();[60, 64, 67, 72, 67, 72, 76].forEach((n, i) => tone(f(n), t + i * .12, .3, 'triangle', .24)); },
  scare: () => { const t = N(); for (const [a, b] of [[520, 1480], [566, 1610], [610, 1330], [740, 1900]]) tone(a, t, .75, 'sawtooth', .13, b); noise(t, .5, 2400, .5); noise(t, .12, 200, .6, 'lowpass'); tone(70, t, .6, 'sine', .5, 38); },
  whistle: () => { const t = N(); tone(1500, t, .16, 'sine', .16, 2300); tone(2300, t + .2, .3, 'sine', .16, 1500); },
  whisper: () => { const t = N(); for (let i = 0; i < 5; i++) noise(t + i * .16, .13, 1800 + Math.random() * 1600, .1); tone(98, t, 1.2, 'triangle', .12, 82); }, chalk: () => { const t = N(); for (let i = 0; i < 3; i++) noise(t + i * .13, .05, 3800, .05); },
  right: () => { const t = N(); tone(660, t, .1, 'triangle', .2); tone(990, t + .09, .2, 'triangle', .2); }, bell: () => { const t = N();[76, 75, 76, 75, 76, 71, 74, 72, 69].forEach((n, i) => { tone(f(n), t + i * .19, i === 8 ? .9 : .24, 'square', .07); tone(f(n + 12), t + i * .19, .2, 'sine', .08); }); }
};
const gains = () => { if (!ac) return; out.gain.setTargetAtTime(on ? .8 * vs : 0, ac.currentTime, .03); mus.gain.setTargetAtTime(on ? .42 * vm : 0, ac.currentTime, .03); };
SK.audio = { init, sfx, mode: m => mode = m, volume(m, e) { vm = m; vs = e; gains(); }, toggle() { on = !on; gains(); return on; }, suspend() { if (ac) { ac.suspend(); run(false); } }, resume() { if (ac) { ac.resume(); run(true); } }, get timers() { return timer ? 1 : 0; } };
}
