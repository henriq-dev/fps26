/* =====================================================================
   music.js — trilha sonora PROCEDURAL e ORIGINAL (Web Audio API, sem arquivos de áudio nem bibliotecas).
   Estrutura: partitura = dados (Arena.MUSIC_TRACKS) → Arena.musicEvents(faixa, passo) devolve o que toca naquele passo (função pura, testável)
              → createMusic agenda esses eventos no relógio do áudio com "lookahead" (agenda um pouco à frente para não falhar).
   Faixas: menu (calma) · combate (ondas, ritmada) · incursao (furtiva, pulso grave) · alarme (incursão com alarme, tensa)
   ===================================================================== */
(() => {
'use strict';
window.Arena = window.Arena || {};

// ---- acordes (notas MIDI): Am · F · C · G e uma versão sombria em Ré frígio ----
const CH = { Am: [57, 60, 64], F: [53, 57, 60], C: [60, 64, 67], G: [55, 59, 62], Dm: [50, 53, 57], Eb: [51, 55, 58], Cm: [48, 51, 55], Bb: [46, 50, 53] };
const R = (...p) => p;                                          // atalho: padrão de 16 passos (null = silêncio)
const _ = null;

Arena.MUSIC_TRACKS = {
  menu: {
    bpm: 78, chords: [CH.Am, CH.F, CH.C, CH.G],
    pad: true, padLevel: 0.5,
    arp: R(0, _, _, _, 2, _, _, _, 1, _, _, _, 2, _, 3, _), arpOct: 1, arpWave: 'triangle', arpLevel: 0.35, echo: true,
    bass: R(0, _, _, _, _, _, _, _, 0, _, _, _, _, _, _, _), bassLevel: 0.5,
    kick: [], hat: [], snare: []
  },
  combate: {
    bpm: 128, chords: [CH.Am, CH.F, CH.C, CH.G],
    pad: true, padLevel: 0.28,
    arp: R(0, 2, 1, 2, 0, 2, 1, 3, 0, 2, 1, 2, 0, 3, 2, 1), arpOct: 1, arpWave: 'square', arpLevel: 0.2,
    bass: R(0, _, 12, _, 0, _, 12, 0, 0, _, 12, _, 0, 7, 12, _), bassLevel: 0.62,
    kick: R(1, _, _, _, 1, _, _, _, 1, _, _, _, 1, _, _, 1), hat: R(_, _, 1, _, _, _, 1, _, _, _, 1, _, _, _, 1, 1), snare: R(_, _, _, _, 1, _, _, _, _, _, _, _, 1, _, _, _)
  },
  incursao: {
    bpm: 92, chords: [CH.Dm, CH.Dm, CH.Eb, CH.Dm],
    pad: true, padLevel: 0.42,
    arp: R(_, _, _, _, _, _, 2, _, _, _, _, _, _, _, 1, _), arpOct: 1, arpWave: 'sine', arpLevel: 0.3, echo: true,
    bass: R(0, _, _, _, _, _, _, 0, _, _, 0, _, _, _, _, _), bassLevel: 0.6,
    kick: R(1, _, _, _, _, _, _, _, _, _, 1, _, _, _, _, _), hat: R(_, _, _, _, _, _, 1, _, _, _, _, _, _, _, 1, _), snare: []
  },
  alarme: {
    bpm: 138, chords: [CH.Cm, CH.Cm, CH.Bb, CH.Eb],
    pad: true, padLevel: 0.22,
    arp: R(0, 0, _, 0, 2, _, 0, _, 0, 0, _, 0, 3, _, 2, _), arpOct: 1, arpWave: 'sawtooth', arpLevel: 0.17,
    bass: R(0, 0, _, 0, 0, _, 0, 0, 0, 0, _, 0, 0, _, 12, 0), bassLevel: 0.68,
    kick: R(1, _, _, 1, _, _, 1, _, 1, _, _, 1, _, _, 1, _), hat: R(1, _, 1, _, 1, _, 1, _, 1, _, 1, _, 1, _, 1, 1), snare: R(_, _, _, _, 1, _, _, _, _, _, _, _, 1, _, _, 1)
  }
};


// ---- P82: estilos novos — synthwave retrô · cyberpunk · punk cibernético (4 faixas cada: menu, combate, incursão, alarme) ----
// Acordes extras (MIDI): synthwave = Ré menor / Si♭ / Fá / Dó · cyberpunk = Fá menor / Ré♭ / Lá♭ / Mi♭ · punk = "power chords" E5 C5 G5 D5
const SW = [[50, 53, 57], [46, 50, 53], [53, 57, 60], [48, 52, 55]];
const CP = [[53, 56, 60], [49, 53, 56], [56, 60, 63], [51, 55, 58]];
const PK = [[52, 59, 64], [48, 55, 60], [55, 62, 67], [50, 57, 62]];
const T = Arena.MUSIC_TRACKS;
const UP = R(0, 1, 2, 3, 2, 1, 0, 1, 0, 1, 2, 3, 4, 3, 2, 1);                     // arpejo subindo e descendo (marca do synthwave)
const OCT = R(0, _, 12, _, 0, _, 12, _, 0, _, 12, _, 0, _, 12, _);                // baixo "oitava saltitante"
Object.assign(T, {
  'synthwave-menu':     { bpm: 96,  chords: SW, pad: true, padLevel: 0.5, arp: R(0, _, _, _, 2, _, _, _, 3, _, _, _, 2, _, 1, _), arpOct: 1, arpWave: 'triangle', arpLevel: 0.3, echo: true, bass: R(0, _, _, _, _, _, _, _, 0, _, _, _, _, _, _, _), bassLevel: 0.5, kick: [], hat: [], snare: [] },
  'synthwave-combate':  { bpm: 118, chords: SW, pad: true, padLevel: 0.3,  arp: UP, arpOct: 1, arpWave: 'sawtooth', arpLevel: 0.17, echo: true, bass: OCT, bassLevel: 0.62, kick: R(1, _, _, _, 1, _, _, _, 1, _, _, _, 1, _, _, _), hat: R(_, _, 1, _, _, _, 1, _, _, _, 1, _, _, _, 1, _), snare: R(_, _, _, _, 1, _, _, _, _, _, _, _, 1, _, _, _) },
  'synthwave-incursao': { bpm: 100, chords: SW, pad: true, padLevel: 0.42, arp: R(_, _, _, _, 2, _, _, _, _, _, 1, _, _, _, _, _), arpOct: 1, arpWave: 'sine', arpLevel: 0.3, echo: true, bass: R(0, _, _, 0, _, _, 0, _, _, _, 0, _, _, _, _, _), bassLevel: 0.58, kick: R(1, _, _, _, _, _, _, _, 1, _, _, _, _, _, _, _), hat: R(_, _, _, _, _, _, 1, _, _, _, _, _, _, _, 1, _), snare: [] },
  'synthwave-alarme':   { bpm: 150, chords: SW, pad: true, padLevel: 0.24, arp: UP, arpOct: 1, arpWave: 'square', arpLevel: 0.16, echo: true, bass: OCT, bassLevel: 0.66, kick: R(1, _, _, 1, _, _, 1, _, 1, _, _, 1, _, _, 1, _), hat: R(1, _, 1, _, 1, _, 1, _, 1, _, 1, _, 1, _, 1, 1), snare: R(_, _, _, _, 1, _, _, _, _, _, _, _, 1, _, _, 1) },
  'cyberpunk-menu':     { bpm: 84,  chords: CP, pad: true, padLevel: 0.5, arp: R(0, _, _, 2, _, _, 1, _, _, 3, _, _, 2, _, _, _), arpOct: 1, arpWave: 'square', arpLevel: 0.16, echo: true, bass: R(0, _, _, _, _, _, _, _, _, _, _, _, 0, _, _, _), bassLevel: 0.5, kick: [], hat: R(_, _, _, _, _, _, _, 1, _, _, _, _, _, _, _, 1), snare: [] },
  'cyberpunk-combate':  { bpm: 108, chords: CP, pad: true, padLevel: 0.24, arp: R(0, _, 2, _, 1, 2, _, 3, 0, _, 2, _, 3, _, 1, 2), arpOct: 1, arpWave: 'square', arpLevel: 0.17, echo: true, bass: R(0, 0, _, 0, _, 0, 0, _, 0, 0, _, 0, _, 12, 0, _), bassLevel: 0.66, kick: R(1, _, _, _, _, _, 1, _, 1, _, _, 1, _, _, _, _), hat: R(1, 1, 1, _, 1, 1, 1, _, 1, 1, 1, _, 1, 1, 1, 1), snare: R(_, _, _, _, 1, _, _, _, _, _, _, _, 1, _, _, 1) },
  'cyberpunk-incursao': { bpm: 90,  chords: CP, pad: true, padLevel: 0.46, arp: R(_, _, _, _, _, _, 3, _, _, _, _, _, _, 2, _, _), arpOct: 1, arpWave: 'triangle', arpLevel: 0.28, echo: true, bass: R(0, _, _, _, _, _, 0, _, _, _, _, _, _, _, 0, _), bassLevel: 0.6, kick: R(1, _, _, _, _, _, _, _, _, _, 1, _, _, _, _, _), hat: R(_, _, _, _, _, 1, _, _, _, _, _, _, _, 1, _, _), snare: [] },
  'cyberpunk-alarme':   { bpm: 144, chords: CP, pad: true, padLevel: 0.2,  arp: R(0, 0, 3, 0, 0, 3, 0, 3, 0, 0, 3, 0, 2, 3, 2, 0), arpOct: 1, arpWave: 'sawtooth', arpLevel: 0.15, echo: false, bass: R(0, 0, 0, _, 0, 0, _, 0, 0, 0, 0, _, 0, 0, 12, 0), bassLevel: 0.7, kick: R(1, _, 1, _, _, _, 1, _, 1, _, 1, _, _, _, 1, 1), hat: R(1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1), snare: R(_, _, _, _, 1, _, _, 1, _, _, _, _, 1, _, _, _) },
  'punk-menu':          { bpm: 100, chords: PK, pad: false, power: R(1, _, _, _, _, _, _, _, 1, _, _, _, _, _, _, _), powerLevel: 0.34, arp: R(_, _, _, _, 2, _, _, _, _, _, _, _, 1, _, _, _), arpOct: 1, arpWave: 'triangle', arpLevel: 0.26, bass: R(0, _, _, _, _, _, _, _, 0, _, _, _, _, _, _, _), bassLevel: 0.5, kick: R(1, _, _, _, _, _, _, _, 1, _, _, _, _, _, _, _), hat: R(_, _, 1, _, _, _, 1, _, _, _, 1, _, _, _, 1, _), snare: R(_, _, _, _, 1, _, _, _, _, _, _, _, 1, _, _, _) },
  'punk-combate':       { bpm: 172, chords: PK, pad: false, power: R(1, _, 1, _, 1, _, 1, _, 1, _, 1, _, 1, _, 1, 1), powerLevel: 0.4, arp: [], arpOct: 1, arpWave: 'square', arpLevel: 0.14, bass: R(0, _, 0, _, 0, _, 0, _, 0, _, 0, _, 0, _, 0, _), bassLevel: 0.62, kick: R(1, _, _, 1, _, _, 1, _, 1, _, _, 1, _, _, 1, _), hat: R(1, _, 1, _, 1, _, 1, _, 1, _, 1, _, 1, _, 1, _), snare: R(_, _, _, _, 1, _, _, _, _, _, _, _, 1, _, _, _) },
  'punk-incursao':      { bpm: 120, chords: PK, pad: false, power: R('m', _, 'm', _, 'm', 'm', _, _, 'm', _, 'm', _, 'm', 'm', _, _), powerLevel: 0.34, arp: [], arpOct: 1, arpWave: 'square', arpLevel: 0.14, bass: R(0, _, 0, _, 0, 0, _, _, 0, _, 0, _, 0, 0, _, _), bassLevel: 0.6, kick: R(1, _, _, _, _, _, 1, _, _, _, _, _, 1, _, _, _), hat: R(_, _, 1, _, _, _, 1, _, _, _, 1, _, _, _, 1, _), snare: R(_, _, _, _, 1, _, _, _, _, _, _, _, 1, _, _, _) },
  'punk-alarme':        { bpm: 184, chords: PK, pad: false, power: R(1, 1, 1, _, 1, 1, 1, _, 1, 1, 1, _, 1, 1, 1, 1), powerLevel: 0.42, arp: [], arpOct: 1, arpWave: 'square', arpLevel: 0.14, bass: R(0, 0, 0, _, 0, 0, 0, _, 0, 0, 0, _, 0, 0, 0, 0), bassLevel: 0.66, kick: R(1, _, 1, _, _, 1, _, _, 1, _, 1, _, _, 1, _, 1), hat: R(1, _, 1, _, 1, _, 1, _, 1, _, 1, _, 1, _, 1, 1), snare: R(_, _, _, _, 1, _, _, 1, _, _, _, _, 1, _, _, 1) }
});

// Estilos → qual faixa toca em cada estado. "mix" sorteia um estilo a cada vez que o estado muda.
Arena.MUSIC_STYLES = {
  classico: { menu: 'menu', combate: 'combate', incursao: 'incursao', alarme: 'alarme' },
  synthwave: { menu: 'synthwave-menu', combate: 'synthwave-combate', incursao: 'synthwave-incursao', alarme: 'synthwave-alarme' },
  cyberpunk: { menu: 'cyberpunk-menu', combate: 'cyberpunk-combate', incursao: 'cyberpunk-incursao', alarme: 'cyberpunk-alarme' },
  punk: { menu: 'punk-menu', combate: 'punk-combate', incursao: 'punk-incursao', alarme: 'punk-alarme' }
};
Arena.MUSIC_STYLE_ORDER = ['synthwave', 'cyberpunk', 'punk', 'classico'];
// Função pura: estado + estilo (+ semente do "mix") → nome da faixa
Arena.musicResolve = (style, state, seed = 0) => {
  const key = style === 'mix' || !Arena.MUSIC_STYLES[style] ? Arena.MUSIC_STYLE_ORDER[((seed % 4) + 4) % 4] : style;
  return Arena.MUSIC_STYLES[key][state];
};

Arena.midiFreq = m => 440 * Math.pow(2, (m - 69) / 12);

// O que toca no passo `step` (16 passos = 1 compasso, 1 acorde por compasso). Função pura.
Arena.musicEvents = (track, step) => {
  const t = typeof track === 'string' ? Arena.MUSIC_TRACKS[track] : track, out = [];
  if (!t) return out;
  const s = ((step % 16) + 16) % 16, bar = Math.floor(step / 16), chord = t.chords[((bar % t.chords.length) + t.chords.length) % t.chords.length];
  if (t.pad && s === 0) out.push({ type: 'pad', notes: chord.map(n => n), steps: 16, level: t.padLevel });
  if (t.kick && t.kick[s]) out.push({ type: 'kick' });
  if (t.snare && t.snare[s]) out.push({ type: 'snare' });
  if (t.hat && t.hat[s]) out.push({ type: 'hat' });
  if (t.bass && t.bass[s] !== null && t.bass[s] !== undefined) out.push({ type: 'bass', note: chord[0] - 24 + t.bass[s], steps: 2, level: t.bassLevel });
  if (t.power && t.power[s] !== null && t.power[s] !== undefined) { const r = chord[0] - 12; out.push({ type: 'power', notes: [r, r + 7, r + 12], steps: t.power[s] === 'm' ? 1 : 2, muted: t.power[s] === 'm', level: t.powerLevel }); }   // P82: power chord (fundamental + quinta + oitava)
  if (t.arp && t.arp[s] !== null && t.arp[s] !== undefined) { const i = t.arp[s]; out.push({ type: 'arp', note: chord[i % 3] + 12 * (t.arpOct + Math.floor(i / 3)), steps: 1, wave: t.arpWave, level: t.arpLevel, echo: !!t.echo }); }
  return out;
};
Arena.musicStepSeconds = track => 60 / (typeof track === 'string' ? Arena.MUSIC_TRACKS[track] : track).bpm / 4;   // duração de 1 passo (semicolcheia)

// Qual faixa deve tocar agora (função pura: o jogo só diz o estado)
Arena.musicTrackFor = ({ playing, incursion, alarmed }) => !playing ? 'menu' : incursion ? (alarmed ? 'alarme' : 'incursao') : 'combate';

// Eco por barramento: cria uma vez o atraso com realimentação ligado ao `out` e reaproveita
function getEcho(actx, out, stepSec) {
  if (!out._echo) {
    const d = actx.createDelay(1.5), fb = actx.createGain(), wet = actx.createGain(), lp = actx.createBiquadFilter();
    d.delayTime.value = Math.min(1.4, stepSec * 3); fb.gain.value = 0.36; wet.gain.value = 0.5; lp.type = 'lowpass'; lp.frequency.value = 2400;
    d.connect(lp).connect(fb).connect(d); d.connect(wet).connect(out); out._echo = d;
  }
  return out._echo;
}

// ---- síntese: cada função toca UM som no instante `t`, ligado ao nó `out` ----
function voices(actx, noiseBuf) {
  const env = (g, t, a, peak, d) => { g.gain.value = 0; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
  const noise = (t, dur, type, freq, peak, out) => {
    const s = actx.createBufferSource(); s.buffer = noiseBuf; const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; const g = actx.createGain();
    env(g, t, 0.002, peak, dur); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + dur + 0.05);
  };
  return {
    kick(t, out) { const o = actx.createOscillator(), g = actx.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); env(g, t, 0.002, 0.9, 0.2); o.connect(g).connect(out); o.start(t); o.stop(t + 0.3); },
    snare(t, out) { noise(t, 0.14, 'bandpass', 1800, 0.35, out); const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = 190; env(g, t, 0.002, 0.25, 0.09); o.connect(g).connect(out); o.start(t); o.stop(t + 0.15); },
    hat(t, out) { noise(t, 0.04, 'highpass', 7500, 0.16, out); },
    bass(t, dur, midi, level, out) {
      const o = actx.createOscillator(), f = actx.createBiquadFilter(), g = actx.createGain(); o.type = 'sawtooth'; o.frequency.value = Arena.midiFreq(midi);
      f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(220, t + dur); env(g, t, 0.005, level * 0.55, dur);
      o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + dur + 0.05);
    },
    arp(t, dur, midi, wave, level, out, echo, stepSec) {
      const o = actx.createOscillator(), f = actx.createBiquadFilter(), g = actx.createGain(); o.type = wave; o.frequency.value = Arena.midiFreq(midi);
      f.type = 'lowpass'; f.frequency.value = 2600; env(g, t, 0.004, level * 0.5, dur * 1.2); o.connect(f).connect(g).connect(out);
      if (echo) g.connect(getEcho(actx, out, stepSec));                           // P82: eco "de fita" (3 passos de atraso) — som retrô
      o.start(t); o.stop(t + dur * 1.4 + 0.05);
    },
    power(t, dur, notes, level, out, muted) {                                       // P82: guitarra distorcida (serra desafinada → saturador → filtro)
      const sh = actx.createWaveShaper(), f = actx.createBiquadFilter(), g = actx.createGain(), c = new Float32Array(257);                       // 257 pontos: o centro cai exatamente em 0 (sem nível DC que vazaria no filtro)
      for (let i = 0; i < 257; i++) { const x = i / 128 - 1; c[i] = Math.tanh(x * 5); }
      sh.curve = c; f.type = 'lowpass'; f.frequency.value = muted ? 1400 : 3200; const d = muted ? dur * 0.6 : dur;
      env(g, t, 0.003, level * 1.0, d); sh.connect(f).connect(g).connect(out);
      for (const n of notes) for (const det of [-9, 9]) { const o = actx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = Arena.midiFreq(n); o.detune.value = det; o.connect(sh); o.start(t); o.stop(t + d + 0.1); }
    },
    pad(t, dur, notes, level, out) {                              // 2 serras levemente desafinadas por nota, filtro suave, entrada e saída lentas
      const f = actx.createBiquadFilter(), g = actx.createGain(); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 1100;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(level * 0.16, t + dur * 0.25); g.gain.linearRampToValueAtTime(level * 0.12, t + dur * 0.75); g.gain.linearRampToValueAtTime(0.0001, t + dur);
      f.connect(g).connect(out);
      for (const n of notes) for (const det of [-6, 6]) { const o = actx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = Arena.midiFreq(n); o.detune.value = det; o.connect(f); o.start(t); o.stop(t + dur + 0.05); }
    }
  };
}

// Toca o evento no tempo `t` (segundos do relógio do áudio)
function play(v, ev, t, stepSec, out) {
  if (ev.type === 'kick') v.kick(t, out); else if (ev.type === 'snare') v.snare(t, out); else if (ev.type === 'hat') v.hat(t, out);
  else if (ev.type === 'bass') v.bass(t, ev.steps * stepSec, ev.note, ev.level, out);
  else if (ev.type === 'arp') v.arp(t, ev.steps * stepSec, ev.note, ev.wave, ev.level, out, ev.echo, stepSec);
  else if (ev.type === 'power') v.power(t, ev.steps * stepSec, ev.notes, ev.level, out, ev.muted);
  else if (ev.type === 'pad') v.pad(t, ev.steps * stepSec, ev.notes, ev.level, out);
}

// getCtx() devolve { actx, masterGain } (vindo do audio.js) — null antes do primeiro clique
Arena.createMusic = (getCtx, getVolume) => {
  let ctx = null, v = null, bus = null, musicGain = null, timer = 0, name = null, step = 0, nextT = 0, vol = getVolume();
  const LOOKAHEAD = 0.14, TICK = 30;
  function ensure() {
    if (ctx) return true; const c = getCtx(); if (!c || !c.actx) return false; ctx = c;
    const nb = ctx.actx.createBuffer(1, ctx.actx.sampleRate, ctx.actx.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    v = voices(ctx.actx, nb); musicGain = ctx.actx.createGain(); musicGain.gain.value = vol * 0.6; musicGain.connect(ctx.masterGain); return true;
  }
  function tick() {
    const now = ctx.actx.currentTime, sec = Arena.musicStepSeconds(name);
    if (nextT < now - 0.5) nextT = now + 0.05;                                     // aba ficou em segundo plano: recomeça sem "rajada" de notas atrasadas
    while (nextT < now + LOOKAHEAD) { for (const ev of Arena.musicEvents(name, step)) play(v, ev, nextT, sec, bus); nextT += sec; step++; }
  }
  function setTrack(n) {
    if (n === name || !Arena.MUSIC_TRACKS[n] || !ensure()) return;
    const now = ctx.actx.currentTime;
    if (bus) { const old = bus; old.gain.cancelScheduledValues(now); old.gain.setValueAtTime(old.gain.value, now); old.gain.linearRampToValueAtTime(0.0001, now + 0.8); setTimeout(() => { try { old.disconnect(); } catch (e) { /* já solto */ } }, 1500); }
    bus = ctx.actx.createGain(); bus.gain.setValueAtTime(0.0001, now); bus.gain.linearRampToValueAtTime(1, now + 1.0); bus.connect(musicGain);   // entrada suave (crossfade)
    name = n; step = 0; nextT = now + 0.06;
    if (!timer) timer = setInterval(tick, TICK);
  }
  const setVolume = x => { vol = Math.max(0, Math.min(1, +x || 0)); if (musicGain) musicGain.gain.value = vol * 0.6; };   // 0,6 = folga (headroom) para a trilha não estourar junto dos efeitos
  const stop = () => { if (timer) { clearInterval(timer); timer = 0; } name = null; if (bus) { try { bus.disconnect(); } catch (e) { /* ok */ } bus = null; } };
  // Renderiza uma faixa em um OfflineAudioContext (para gerar prévias e testar sem tocar no som do navegador)
  function renderOffline(trackName, seconds, OfflineCtx) {
    const sr = 22050, off = new OfflineCtx(1, Math.ceil(sr * seconds), sr), master = off.createGain(); master.gain.value = 0.55; master.connect(off.destination);
    const nb = off.createBuffer(1, sr, sr), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const vv = voices(off, nb), sec = Arena.musicStepSeconds(trackName); let t = 0, s = 0;
    while (t < seconds) { for (const ev of Arena.musicEvents(trackName, s)) play(vv, ev, t, sec, master); t += sec; s++; }
    return off.startRendering();
  }
  return { setTrack, setVolume, stop, renderOffline, current: () => name };
};
})();
