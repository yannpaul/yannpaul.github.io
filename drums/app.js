// First Beats: an intro-to-drumming trainer.
// Plays a metronome, listens through the mic for hits, and scores how close each
// hit lands to the beat. Progress lives in localStorage.

/* ------------------------------------------------------------------ *
 * Lessons
 * ------------------------------------------------------------------ */

const ON_BEAT_MS = 35;   // within this: "on beat"
const CLOSE_MS = 80;     // within this: "close"
const PERFECT_MS = 30;   // full credit up to here
const ZERO_MS = 150;     // no credit from here
const DAILY_GOAL = 15 * 60;
const QUICK = new URLSearchParams(location.search).has('quick'); // shortened exercises for previewing

const TIPS = {
  grip: 'Hold each stick about a third of the way up, between your thumb and first finger. The other fingers just wrap loosely around it.',
  bounce: 'Let the stick bounce back up after each hit, like dribbling a ball. Don’t press it into the pad.',
  count: 'Count “1, 2, 3, 4” out loud with the click. Saying the numbers is the fastest way to lock in.',
  relax: 'If your shoulders or wrists get tight, stop, shake them out, and start again more loosely.',
  listen: 'Try to make your hit and the click sound like one sound. If you can hear two, you’re off.',
  eighths: 'Two even hits per click: one exactly on the click, one exactly halfway between. Say “1 and 2 and 3 and 4 and”.',
  rest: 'Resting is part of the music. Keep counting in your head during the rest bars so you come back in on “1”.',
  gap: 'When the click disappears, keep going at the same speed. The click comes back to tell you how you did.',
};

const LESSONS = [
  {
    id: 'l1', title: 'Find the pulse',
    blurb: 'One hit on every click. First one hand, then the other, then both.',
    exercises: [
      { id: 'l1e1', title: 'Right hand on the beat', bpm: 60, sub: 1, hands: 'R', dur: 180, pattern: ['play'], tips: ['grip', 'bounce'] },
      { id: 'l1e2', title: 'Left hand on the beat', bpm: 60, sub: 1, hands: 'L', dur: 180, pattern: ['play'], tips: ['relax', 'listen'] },
      { id: 'l1e3', title: 'Alternate hands', bpm: 60, sub: 1, hands: 'RL', dur: 180, pattern: ['play'], tips: ['count'] },
      { id: 'l1e4', title: 'Alternate hands, a bit faster', bpm: 70, sub: 1, hands: 'RL', dur: 180, pattern: ['play'], tips: ['listen'] },
      { id: 'l1e5', title: 'Alternate hands at 80', bpm: 80, sub: 1, hands: 'RL', dur: 180, pattern: ['play'], tips: ['relax'] },
    ],
  },
  {
    id: 'l2', title: 'Steady at any speed',
    blurb: 'The same simple beat at slow, medium and quicker tempos. Slow is harder than it looks.',
    exercises: [
      { id: 'l2e1', title: 'Warm-up at 70', bpm: 70, sub: 1, hands: 'RL', dur: 180, pattern: ['play'], tips: ['bounce'] },
      { id: 'l2e2', title: 'Pick it up: 90', bpm: 90, sub: 1, hands: 'RL', dur: 180, pattern: ['play'], tips: ['relax'] },
      { id: 'l2e3', title: 'Slow and patient: 55', bpm: 55, sub: 1, hands: 'RL', dur: 180, pattern: ['play'], tips: ['listen'] },
      { id: 'l2e4', title: 'Moving along: 100', bpm: 100, sub: 1, hands: 'RL', dur: 180, pattern: ['play'], tips: ['bounce'] },
      { id: 'l2e5', title: 'Back to 75', bpm: 75, sub: 1, hands: 'RL', dur: 180, pattern: ['play'], tips: ['count'] },
    ],
  },
  {
    id: 'l3', title: 'Eighth notes',
    blurb: 'Two even hits for every click: “1 and 2 and…”.',
    exercises: [
      { id: 'l3e1', title: 'Warm-up: one per click', bpm: 70, sub: 1, hands: 'RL', dur: 180, pattern: ['play'], tips: ['count'] },
      { id: 'l3e2', title: 'Eighths at 50', bpm: 50, sub: 2, hands: 'RL', dur: 180, pattern: ['play'], tips: ['eighths'] },
      { id: 'l3e3', title: 'Eighths at 60', bpm: 60, sub: 2, hands: 'RL', dur: 180, pattern: ['play'], tips: ['eighths', 'bounce'] },
      { id: 'l3e4', title: 'Eighths at 70', bpm: 70, sub: 2, hands: 'RL', dur: 180, pattern: ['play'], tips: ['relax'] },
      { id: 'l3e5', title: 'Eighths at 80', bpm: 80, sub: 2, hands: 'RL', dur: 180, pattern: ['play'], tips: ['listen'] },
    ],
  },
  {
    id: 'l4', title: 'Play and rest',
    blurb: 'Stop cleanly, count through the silence, and come back in right on “1”.',
    exercises: [
      { id: 'l4e1', title: 'Two bars on, two bars off', bpm: 70, sub: 1, hands: 'RL', dur: 180, pattern: ['play', 'play', 'rest', 'rest'], tips: ['rest'] },
      { id: 'l4e2', title: 'One bar on, one bar off', bpm: 80, sub: 1, hands: 'RL', dur: 180, pattern: ['play', 'rest'], tips: ['count'] },
      { id: 'l4e3', title: 'Three on, one off', bpm: 90, sub: 1, hands: 'RL', dur: 180, pattern: ['play', 'play', 'play', 'rest'], tips: ['rest'] },
      { id: 'l4e4', title: 'Eighths: two on, two off', bpm: 60, sub: 2, hands: 'RL', dur: 180, pattern: ['play', 'play', 'rest', 'rest'], tips: ['eighths'] },
      { id: 'l4e5', title: 'One on, one off at 100', bpm: 100, sub: 1, hands: 'RL', dur: 180, pattern: ['play', 'rest'], tips: ['relax'] },
    ],
  },
  {
    id: 'l5', title: 'Your inner clock',
    blurb: 'The metronome drops out for a bar or two. Keep the beat going by yourself.',
    exercises: [
      { id: 'l5e1', title: 'Three bars with click, one without', bpm: 70, sub: 1, hands: 'RL', dur: 180, pattern: ['play', 'play', 'play', 'gap'], tips: ['gap'] },
      { id: 'l5e2', title: 'Two with, two without', bpm: 70, sub: 1, hands: 'RL', dur: 180, pattern: ['play', 'play', 'gap', 'gap'], tips: ['count'] },
      { id: 'l5e3', title: 'Two with, two without at 85', bpm: 85, sub: 1, hands: 'RL', dur: 180, pattern: ['play', 'play', 'gap', 'gap'], tips: ['gap'] },
      { id: 'l5e4', title: 'Eighths: two with, two without', bpm: 60, sub: 2, hands: 'RL', dur: 180, pattern: ['play', 'play', 'gap', 'gap'], tips: ['eighths'] },
      { id: 'l5e5', title: 'One with, three without', bpm: 75, sub: 1, hands: 'RL', dur: 180, pattern: ['play', 'gap', 'gap', 'gap'], tips: ['gap', 'relax'] },
    ],
  },
  {
    id: 'l6', title: 'Putting it together',
    blurb: 'A review of everything so far: tempos, eighths, rests and silent bars.',
    exercises: [
      { id: 'l6e1', title: 'Quarter notes at 85', bpm: 85, sub: 1, hands: 'RL', dur: 180, pattern: ['play'], tips: ['bounce'] },
      { id: 'l6e2', title: 'Eighths at 75', bpm: 75, sub: 2, hands: 'RL', dur: 180, pattern: ['play'], tips: ['eighths'] },
      { id: 'l6e3', title: 'Play and rest at 95', bpm: 95, sub: 1, hands: 'RL', dur: 180, pattern: ['play', 'play', 'rest', 'rest'], tips: ['rest'] },
      { id: 'l6e4', title: 'Silent bars at 80', bpm: 80, sub: 1, hands: 'RL', dur: 180, pattern: ['play', 'play', 'gap', 'gap'], tips: ['gap'] },
      { id: 'l6e5', title: 'Final: steady at 110', bpm: 110, sub: 1, hands: 'RL', dur: 180, pattern: ['play'], tips: ['relax', 'listen'] },
    ],
  },
];

for (const l of LESSONS) for (const e of l.exercises) e.bars = barsFor(e);

function barsFor(ex) {
  const barSec = (4 * 60) / ex.bpm;
  const n = ex.pattern.length;
  const dur = QUICK ? Math.min(ex.dur, 20) : ex.dur;
  return Math.max(n, Math.round(dur / barSec / n) * n);
}
const exSeconds = (ex) => (ex.bars * 4 * 60) / ex.bpm;

/* ------------------------------------------------------------------ *
 * Storage
 * ------------------------------------------------------------------ */

const KEY = 'firstBeats.v1';
const DEFAULT_STATE = () => ({
  settings: { audible: true, volume: 0.6, sensitivity: 1, latencyMs: 0, threshold: null, calibratedAt: null },
  exercises: {},
  lessons: {},
  daily: {},
  history: [],
});

function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (raw && typeof raw === 'object') {
      const d = DEFAULT_STATE();
      return { ...d, ...raw, settings: { ...d.settings, ...(raw.settings || {}) } };
    }
  } catch (_) { /* fall through */ }
  return DEFAULT_STATE();
}
let state = loadState();
const save = () => localStorage.setItem(KEY, JSON.stringify(state));

const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function addPractice(seconds) {
  if (seconds <= 0) return;
  const k = dayKey();
  state.daily[k] = (state.daily[k] || 0) + seconds;
  save();
}

function streak() {
  let n = 0;
  const d = new Date();
  if (!state.daily[dayKey(d)]) d.setDate(d.getDate() - 1); // today not started yet doesn't break it
  while (state.daily[dayKey(d)] > 0) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

const lessonDone = (l) => l.exercises.every((e) => state.exercises[e.id]?.completed);
const lessonUnlocked = (i) => i === 0 || lessonDone(LESSONS[i - 1]);
function lessonAvg(l) {
  const s = l.exercises.map((e) => state.exercises[e.id]?.best ?? 0);
  return Math.round(s.reduce((a, b) => a + b, 0) / s.length);
}
const starsFor = (avg) => (avg >= 85 ? 3 : avg >= 70 ? 2 : avg >= 50 ? 1 : 0);
const starsHtml = (n) => `<span class="stars" aria-label="${n} of 3 stars">${'★'.repeat(n)}<span class="off">${'★'.repeat(3 - n)}</span></span>`;

/* ------------------------------------------------------------------ *
 * Audio: context, mic + onset detector, metronome click
 * ------------------------------------------------------------------ */

const audio = {
  ctx: null,
  node: null,
  stream: null,
  levelListeners: new Set(),
  onsetListeners: new Set(),
  level: 0,

  async ensureContext() {
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
    if (this.ctx.state !== 'running') await this.ctx.resume();
    return this.ctx;
  },

  initMic() {
    if (!this._init) this._init = this._initMic().catch((e) => { this._init = null; throw e; });
    return this._init;
  },

  async _initMic() {
    await this.ensureContext();
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    await this.ctx.audioWorklet.addModule('onset-worklet.js');
    const src = this.ctx.createMediaStreamSource(this.stream);
    this.node = new AudioWorkletNode(this.ctx, 'onset-processor', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1] });
    const sink = this.ctx.createGain();
    sink.gain.value = 0;
    src.connect(this.node).connect(sink).connect(this.ctx.destination);
    this.node.port.onmessage = (e) => {
      const m = e.data;
      if (m.type === 'level') { this.level = m.peak; this.levelListeners.forEach((f) => f(m)); }
      else if (m.type === 'onset') this.onsetListeners.forEach((f) => f(m));
    };
    this.applyThreshold();
    updateMicPill();
  },

  get ready() { return !!this.node; },

  effectiveThreshold() {
    const base = state.settings.threshold ?? 0.05;
    return base / state.settings.sensitivity;
  },
  setThreshold(v) { this.node?.port.postMessage({ threshold: v }); this.currentThreshold = v; },
  applyThreshold() { this.setThreshold(this.effectiveThreshold()); },

  outLatency() {
    const c = this.ctx;
    return c ? (c.outputLatency || c.baseLatency || 0) : 0;
  },

  click(t, kind) {
    const c = this.ctx;
    const vol = state.settings.volume;
    if (vol <= 0) return;
    const freq = kind === 'accent' ? 1760 : kind === 'count' ? 2200 : 1320;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.value = freq;
    const peak = vol * (kind === 'accent' ? 1 : 0.7);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + 0.07);
  },
};

const dbPct = (v) => Math.max(0, Math.min(100, ((20 * Math.log10(Math.max(v, 1e-5)) + 60) / 60) * 100));

audio.levelListeners.add((m) => {
  for (const el of document.querySelectorAll('[data-meter]')) el.style.width = `${dbPct(m.peak)}%`;
});
function updateThreshMarkers() {
  const p = dbPct(audio.currentThreshold ?? audio.effectiveThreshold());
  for (const el of document.querySelectorAll('[data-thresh]')) el.style.left = `${p}%`;
}
function updateMicPill() {
  const p = document.getElementById('mic-pill');
  p.textContent = audio.ready ? 'Mic listening' : 'Mic off';
  p.classList.toggle('on', audio.ready);
}

/* ------------------------------------------------------------------ *
 * Exercise runner: schedules clicks, matches hits to notes, drives UI
 * ------------------------------------------------------------------ */

class Run {
  constructor(ex, { calibration = false, onFinish }) {
    this.ex = ex;
    this.calibration = calibration;
    this.onFinish = onFinish;
    this.beatDur = 60 / ex.bpm;
    this.sub = ex.sub || 1;
    this.noteDur = this.beatDur / this.sub;
    this.countIn = 4;
    this.latency = calibration ? 0 : state.settings.latencyMs / 1000;
    this.onsets = [];
    this.extras = 0;
    this.restHits = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.missPtr = 0;
    this.lastHeard = 0;
    this.finished = false;
  }

  barType(bar) { return this.ex.pattern[bar % this.ex.pattern.length]; }

  start() {
    const ctx = audio.ctx;
    this.t0 = ctx.currentTime + 0.5;
    this.tStart = this.t0 + this.countIn * this.beatDur;
    this.totalBeats = this.countIn + this.ex.bars * 4;
    this.tEnd = this.tStart + this.ex.bars * 4 * this.beatDur;
    this.notes = [];
    const perBar = 4 * this.sub;
    for (let i = 0; i < this.ex.bars * perBar; i++) {
      const bar = Math.floor(i / perBar);
      this.notes.push({ i, bar, pos: i % perBar, t: this.tStart + i * this.noteDur, type: this.barType(bar), hit: null });
    }
    this.lastHeard = this.tStart;
    this.nextBeat = 0;
    this.schedule();
    this.timer = setInterval(() => this.schedule(), 25);
    this.onOnset = (m) => this.handleOnset(m);
    audio.onsetListeners.add(this.onOnset);
    this.raf = requestAnimationFrame(() => this.frame());
    ui.playStart(this);
  }

  schedule() {
    const ctx = audio.ctx;
    while (this.nextBeat < this.totalBeats && this.t0 + this.nextBeat * this.beatDur < ctx.currentTime + 0.15) {
      const k = this.nextBeat;
      const t = this.t0 + k * this.beatDur;
      if (state.settings.audible && t >= ctx.currentTime - 0.01) {
        if (k < this.countIn) audio.click(t, 'count');
        else {
          const bar = Math.floor((k - this.countIn) / 4);
          if (this.barType(bar) !== 'gap') audio.click(t, (k - this.countIn) % 4 === 0 ? 'accent' : 'beat');
        }
      }
      this.nextBeat++;
    }
  }

  handleOnset(m) {
    if (this.finished) return;
    const tc = m.t - this.latency;
    this.onsets.push({ t: m.t, peak: m.peak });
    const n = Math.round((tc - this.tStart) / this.noteDur);
    if (!Number.isFinite(n) || n < 0 || n >= this.notes.length) return;
    const note = this.notes[n];
    const err = tc - note.t;
    this.lastHeard = tc;
    if (note.type === 'rest') {
      this.restHits++;
      ui.hitFeedback(null, 'rest');
      return;
    }
    if (!note.hit) {
      note.hit = { err, peak: m.peak };
      if (Math.abs(err) * 1000 <= CLOSE_MS) { this.streak++; this.bestStreak = Math.max(this.bestStreak, this.streak); }
      else this.streak = 0;
    } else {
      this.extras++;
      if (Math.abs(err) < Math.abs(note.hit.err)) note.hit = { err, peak: m.peak };
    }
    ui.hitFeedback(err, 'hit', this);
  }

  frame() {
    if (this.finished) return;
    const ctx = audio.ctx;
    const now = ctx.currentTime;
    // Notes whose window has closed with no hit break the streak.
    while (this.missPtr < this.notes.length && this.notes[this.missPtr].t + this.noteDur / 2 + this.latency < now) {
      const nt = this.notes[this.missPtr];
      if (nt.type !== 'rest' && !nt.hit) this.streak = 0;
      this.missPtr++;
    }
    ui.playFrame(this, now - audio.outLatency());
    if (now > this.tEnd + this.noteDur / 2 + this.latency + 0.15) { this.finish(true); return; }
    this.raf = requestAnimationFrame(() => this.frame());
  }

  stop() { this.finish(false); }

  finish(completed) {
    if (this.finished) return;
    this.finished = true;
    clearInterval(this.timer);
    cancelAnimationFrame(this.raf);
    audio.onsetListeners.delete(this.onOnset);
    const now = audio.ctx.currentTime;
    this.playedSeconds = Math.max(0, Math.min(now, this.tEnd) - this.tStart);
    this.onFinish(this, completed);
  }

  passedNotes(now) {
    return this.notes.filter((n) => n.type !== 'rest' && n.t + this.noteDur / 2 + this.latency < now);
  }
}

/* ------------------------------------------------------------------ *
 * Scoring
 * ------------------------------------------------------------------ */

function noteCredit(errMs) {
  const a = Math.abs(errMs);
  if (a <= PERFECT_MS) return 1;
  if (a >= ZERO_MS) return 0;
  return 1 - (a - PERFECT_MS) / (ZERO_MS - PERFECT_MS);
}
const gradeOf = (errMs) => (Math.abs(errMs) <= ON_BEAT_MS ? 'good' : Math.abs(errMs) <= CLOSE_MS ? 'close' : 'off');

function scoreRun(run) {
  const expected = run.notes.filter((n) => n.type !== 'rest');
  const hits = expected.filter((n) => n.hit);
  const errs = hits.map((n) => n.hit.err * 1000);
  const credit = errs.reduce((s, e) => s + noteCredit(e), 0);
  const denom = expected.length + run.extras + run.restHits;
  const score = denom ? Math.round((100 * credit) / denom) : 0;
  const mean = errs.length ? errs.reduce((a, b) => a + b, 0) / errs.length : 0;
  const sd = errs.length > 1 ? Math.sqrt(errs.reduce((s, e) => s + (e - mean) ** 2, 0) / (errs.length - 1)) : 0;
  const onBeat = expected.length ? errs.filter((e) => Math.abs(e) <= ON_BEAT_MS).length / expected.length : 0;

  // Drift: compare average timing in first and last third (did they speed up / slow down?).
  const third = Math.floor(hits.length / 3);
  let drift = 0;
  if (third >= 4) {
    const avg = (arr) => arr.reduce((s, n) => s + n.hit.err * 1000, 0) / arr.length;
    drift = avg(hits.slice(-third)) - avg(hits.slice(0, third));
  }
  // Inner clock: timing in silent bars vs click bars.
  const gapErrs = hits.filter((n) => n.type === 'gap').map((n) => Math.abs(n.hit.err * 1000));
  const clickErrs = hits.filter((n) => n.type === 'play').map((n) => Math.abs(n.hit.err * 1000));
  const avgAbs = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);

  return {
    score, expected: expected.length, hit: hits.length, missed: expected.length - hits.length,
    extras: run.extras, restHits: run.restHits, mean, sd, onBeat, drift, bestStreak: run.bestStreak,
    gapAbs: avgAbs(gapErrs), clickAbs: avgAbs(clickErrs),
  };
}

function verdict(score) {
  if (score >= 90) return 'Rock solid!';
  if (score >= 80) return 'Great timing';
  if (score >= 65) return 'Good — getting there';
  if (score >= 45) return 'Keep at it';
  return 'Early days — that’s fine';
}

function feedbackFor(r, ex) {
  const out = [];
  const hitRate = r.expected ? r.hit / r.expected : 0;
  if (hitRate < 0.6) out.push('Lots of beats went unheard. If you were playing them, raise <b>Hit sensitivity</b> in Settings or move closer to the mic. If you stopped after a mistake, try to keep going — jump back in on the next click.');
  if (r.mean < -20) out.push(`You’re <b>rushing</b>: on average ${Math.round(-r.mean)} ms ahead of the click. Relax and let the click come to you.`);
  else if (r.mean > 20) out.push(`You’re <b>dragging</b>: on average ${Math.round(r.mean)} ms behind the click. Get your stick moving a little earlier.`);
  if (r.sd > 55) out.push('Your timing wanders from hit to hit. Count out loud and keep your strokes the same height and speed.');
  else if (r.sd > 0 && r.sd <= 25 && hitRate > 0.8) out.push('Very consistent strokes — your hits are evenly spaced.');
  if (r.drift < -25) out.push('You sped up as you went. Notice when you get excited, and hold back.');
  else if (r.drift > 25) out.push('You slowed down as you went. Stay alert through the whole exercise.');
  if (r.restHits > 2) out.push(`You played ${r.restHits} times during rest bars. Lift your sticks and count through the silence.`);
  if (r.extras > r.expected * 0.1) out.push(`The app heard ${r.extras} extra hits. If you didn’t play them, the click may be leaking into the mic: try headphones or lower the sensitivity.`);
  if (r.gapAbs != null && r.clickAbs != null) {
    if (r.gapAbs > r.clickAbs + 25) out.push(`Without the click you were ${Math.round(r.gapAbs)} ms off on average, versus ${Math.round(r.clickAbs)} ms with it. Keep counting in your head during the silent bars.`);
    else out.push('Your inner clock held up well when the click went silent.');
  }
  if (!out.length || r.score >= 85) out.push(r.score >= 85 ? 'Excellent. Try the next exercise, or play this one again for a higher score.' : 'Solid effort. Repeat it once more and see if you can beat your score.');
  return out;
}

/* ------------------------------------------------------------------ *
 * UI
 * ------------------------------------------------------------------ */

const $ = (id) => document.getElementById(id);
const fmtTime = (s) => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const fmtMs = (ms) => (Math.abs(ms) < 1 ? '0 ms' : `${Math.round(Math.abs(ms))} ms ${ms < 0 ? 'early' : 'late'}`);
const handsText = { R: 'Right hand only', L: 'Left hand only', RL: 'Alternate R L R L' };
function patternText(p) {
  if (p.length === 1) return 'Play every bar';
  const runs = [];
  for (const t of p) { const last = runs[runs.length - 1]; if (last && last.t === t) last.n++; else runs.push({ t, n: 1 }); }
  const bars = (n) => `${n} bar${n > 1 ? 's' : ''}`;
  const txt = runs.map((r) => (r.t === 'play' ? `play ${bars(r.n)} with the click` : r.t === 'rest' ? `rest ${bars(r.n)}` : `${bars(r.n)} with no click`)).join(', ');
  return txt[0].toUpperCase() + txt.slice(1);
}

let current = null; // { lesson, index, sessionSeconds } or { free: true }
let activeRun = null;

function show(name) {
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== `screen-${name}`;
  window.scrollTo(0, 0);
  if (name === 'home') renderHome();
  if (name === 'setup') renderSetup();
}

document.addEventListener('click', (e) => {
  const go = e.target.closest('[data-go]');
  if (go) { if (activeRun) activeRun.stop(); show(go.dataset.go); }
});

/* ---------- Home ---------- */

function renderHome() {
  const today = state.daily[dayKey()] || 0;
  const mins = Math.floor(today / 60);
  $('goal-min').textContent = mins;
  const C = 2 * Math.PI * 52;
  const fg = $('goal-ring-fg');
  fg.setAttribute('stroke-dasharray', C);
  fg.setAttribute('stroke-dashoffset', C * (1 - Math.min(1, today / DAILY_GOAL)));
  fg.style.opacity = today > 0 ? 1 : 0;
  $('goal-text').textContent = today >= DAILY_GOAL
    ? 'Goal reached for today. Nice work — come back tomorrow!'
    : today > 0 ? `${fmtTime(DAILY_GOAL - today)} of drumming left to reach today’s goal.`
      : 'Play for 15 minutes a day. Short, regular practice beats long, rare sessions.';
  $('stat-streak').textContent = streak();
  const total = Object.values(state.daily).reduce((a, b) => a + b, 0);
  $('stat-total').textContent = total >= 3600 ? `${(total / 3600).toFixed(1)} h` : `${Math.round(total / 60)} min`;
  $('stat-lessons').textContent = `${LESSONS.filter(lessonDone).length} / ${LESSONS.length}`;

  const cal = state.settings.calibratedAt;
  $('setup-card').innerHTML = cal
    ? `<h2><span class="ok">✓</span> Microphone set up</h2>
       <p class="muted">Calibrated ${new Date(cal).toLocaleDateString()}. Redo it if you change rooms, devices or switch to headphones.</p>
       <button class="btn ghost" data-go="setup">Redo setup</button>`
    : `<h2>Start here: microphone setup</h2>
       <p class="muted">Takes about a minute. The app needs to hear your hits and measure your device’s audio delay before it can judge your timing.</p>
       <button class="btn" data-go="setup">Set up microphone</button>`;

  const list = $('lesson-list');
  list.innerHTML = LESSONS.map((l, i) => {
    const unlocked = lessonUnlocked(i);
    const done = lessonDone(l);
    const doneCount = l.exercises.filter((e) => state.exercises[e.id]?.completed).length;
    const meta = done ? `${starsHtml(starsFor(lessonAvg(l)))}<br>avg ${lessonAvg(l)}`
      : unlocked ? `${doneCount} / ${l.exercises.length} done<br>15 min` : '🔒 Finish the previous lesson';
    return `<li><button class="lesson ${done ? 'done' : ''}" data-lesson="${i}" ${unlocked ? '' : 'disabled'}>
      <span class="lesson-num">${done ? '✓' : i + 1}</span>
      <span><span class="lesson-title">${l.title}</span><br><span class="lesson-blurb">${l.blurb}</span></span>
      <span class="lesson-meta">${meta}</span></button></li>`;
  }).join('');

  const tbody = $('history-table').querySelector('tbody');
  const recent = state.history.slice(-12).reverse();
  $('history-empty').hidden = recent.length > 0;
  $('history-table').hidden = recent.length === 0;
  tbody.innerHTML = recent.map((h) => `<tr><td>${new Date(h.ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</td>
    <td>${h.title}</td><td class="num">${h.bpm}${h.sub === 2 ? ' ×2' : ''}</td><td class="num">${Math.round(h.onBeat * 100)}%</td><td class="num"><b>${h.score}</b></td></tr>`).join('');

  renderSettings();
}

$('lesson-list').addEventListener('click', (e) => {
  const b = e.target.closest('[data-lesson]');
  if (b && !b.disabled) openLesson(+b.dataset.lesson);
});

function renderSettings() {
  const s = state.settings;
  $('set-audible').checked = s.audible;
  $('set-volume').value = s.volume; $('set-volume-out').textContent = `${Math.round(s.volume * 100)}%`;
  $('set-sens').value = s.sensitivity; $('set-sens-out').textContent = `${s.sensitivity.toFixed(2)}×`;
  $('set-lat').value = s.latencyMs; $('set-lat-out').textContent = `${Math.round(s.latencyMs)} ms`;
}
$('set-audible').addEventListener('change', (e) => { state.settings.audible = e.target.checked; save(); });
$('set-volume').addEventListener('input', (e) => { state.settings.volume = +e.target.value; save(); renderSettings(); });
$('set-sens').addEventListener('input', (e) => { state.settings.sensitivity = +e.target.value; save(); audio.applyThreshold(); updateThreshMarkers(); renderSettings(); });
$('set-lat').addEventListener('input', (e) => { state.settings.latencyMs = +e.target.value; save(); renderSettings(); });
$('reset-progress').addEventListener('click', () => {
  if (!confirm('Erase all lesson progress, practice time and results? Your microphone setup is kept.')) return;
  const settings = state.settings;
  state = DEFAULT_STATE();
  state.settings = settings;
  save();
  renderHome();
});

$('free-bpm').addEventListener('input', (e) => { $('free-bpm-out').textContent = e.target.value; });
$('free-start').addEventListener('click', () => {
  const bpm = +$('free-bpm').value, sub = +$('free-sub').value, min = +$('free-min').value;
  const ex = { id: 'free', title: `Free practice at ${bpm}`, bpm, sub, hands: 'RL', dur: min * 60, pattern: ['play'], tips: ['listen'] };
  ex.bars = barsFor(ex);
  current = { free: true, ex, sessionSeconds: 0 };
  openReady();
});

/* ---------- Setup / calibration ---------- */

const setupState = { roomThreshold: null };

function renderSetup() {
  const mic = audio.ready;
  $('btn-mic').textContent = mic ? '✓ Microphone on' : 'Allow microphone';
  $('btn-mic').disabled = mic;
  $('step-mic').className = mic ? 'donestep' : 'active';
  $('step-room').className = !mic ? 'disabled' : setupState.roomThreshold ? 'donestep' : 'active';
  $('btn-room').disabled = !mic;
  $('step-tap').className = setupState.roomThreshold ? 'active' : 'disabled';
  $('btn-tap').disabled = !setupState.roomThreshold;
  updateThreshMarkers();
}

$('btn-mic').addEventListener('click', async () => {
  try {
    await audio.initMic();
    renderSetup();
  } catch (err) {
    $('btn-mic').insertAdjacentHTML('afterend', `<p class="warn">Couldn’t open the microphone (${err.name || err}). Check your browser’s permission settings and try again.</p>`);
  }
});

$('btn-room').addEventListener('click', async () => {
  const btn = $('btn-room');
  btn.disabled = true;
  $('room-result').textContent = 'Listening… stay quiet.';
  const ctx = await audio.ensureContext();
  audio.setThreshold(10); // no onsets during this step
  const levels = [];
  const clicks = [];
  const listen = (m) => levels.push(m);
  audio.levelListeners.add(listen);
  const t0 = ctx.currentTime + 0.4;
  if (state.settings.audible && state.settings.volume > 0) {
    for (let i = 0; i < 5; i++) { const t = t0 + 0.5 + i * 0.5; audio.click(t, i === 0 ? 'accent' : 'beat'); clicks.push(t); }
  }
  await new Promise((r) => setTimeout(r, 3400));
  audio.levelListeners.delete(listen);

  const nearClick = (t) => clicks.some((c) => t >= c && t <= c + 0.3);
  const quiet = levels.filter((m) => m.t > t0 && !nearClick(m.t)).map((m) => m.peak).sort((a, b) => a - b);
  const bleed = levels.filter((m) => nearClick(m.t)).reduce((mx, m) => Math.max(mx, m.peak), 0);
  const noise = quiet.length ? quiet[Math.floor(quiet.length * 0.9)] : 0.001;
  setupState.noise = noise;
  setupState.bleed = bleed;
  setupState.roomThreshold = Math.min(0.3, Math.max(0.006, noise * 4, bleed * 1.8));
  audio.setThreshold(setupState.roomThreshold);

  const db = (v) => `${Math.round(20 * Math.log10(Math.max(v, 1e-5)))} dB`;
  let msg = `Background noise ${db(noise)}.`;
  if (noise > 0.05) msg += ' That’s loud — if you were playing or talking, press “Measure again” and stay quiet.';
  if (clicks.length) msg += bleed > noise * 2 ? ` The click reaches the mic at ${db(bleed)} — hits will need to be louder than that.` : ' The click barely reaches the mic. 👍';
  $('room-result').textContent = msg;
  btn.textContent = 'Measure again';
  btn.disabled = false;
  renderSetup();
});

$('btn-tap').addEventListener('click', async () => {
  await audio.ensureContext();
  audio.setThreshold(setupState.roomThreshold);
  const ex = { id: 'calibration', title: 'Hit once on each click', bpm: 80, sub: 1, hands: 'R', bars: 2, pattern: ['play'] };
  current = { calibration: true, ex, sessionSeconds: 0 };
  activeRun = new Run(ex, { calibration: true, onFinish: finishCalibration });
  show('play');
  activeRun.start();
});

function finishCalibration(run, completed) {
  activeRun = null;
  show('setup');
  if (!completed) { $('tap-result').textContent = 'Stopped. Press Start to try again.'; audio.applyThreshold(); return; }
  const hits = run.notes.filter((n) => n.hit);
  if (hits.length < 5) {
    $('tap-result').innerHTML = `<span class="warn">Only heard ${hits.length} of 8 hits. Play a little louder or move closer to the mic, then try again.</span>`;
    audio.applyThreshold();
    return;
  }
  const offs = hits.map((n) => n.hit.err).sort((a, b) => a - b);
  const median = offs[Math.floor(offs.length / 2)];
  const peaks = hits.map((n) => n.hit.peak).sort((a, b) => a - b);
  const hitLevel = peaks[Math.floor(peaks.length / 2)];
  const threshold = Math.min(Math.max(setupState.roomThreshold, hitLevel * 0.25), hitLevel * 0.6);

  state.settings.latencyMs = Math.round(Math.max(-30, Math.min(400, median * 1000)));
  state.settings.threshold = threshold;
  state.settings.sensitivity = 1;
  state.settings.calibratedAt = Date.now();
  save();
  audio.applyThreshold();
  updateThreshMarkers();

  let msg = `Heard ${hits.length} of 8 hits. Measured delay: ${state.settings.latencyMs} ms.`;
  if (hitLevel < setupState.roomThreshold * 1.6) msg += ' Your hits are only a little louder than the background or the click; headphones (or a lower click volume) will make scoring more reliable.';
  $('tap-result').textContent = msg;
  $('step-tap').className = 'donestep';
  $('setup-done').hidden = false;
}

/* ---------- Lesson detail ---------- */

function openLesson(i) {
  const l = LESSONS[i];
  const done = lessonDone(l);
  const sum = l.exercises.reduce((s, e) => s + exSeconds(e), 0);
  $('lesson-detail').innerHTML = `
    <div class="eyebrow">Lesson ${i + 1} of ${LESSONS.length}</div>
    <h1>${l.title}</h1>
    <p class="lead">${l.blurb} About ${Math.max(1, Math.round(sum / 60))} minute${Math.round(sum / 60) > 1 ? 's' : ''} of drumming, in ${l.exercises.length} short exercises with breaks in between.</p>
    <ol class="ex-list">${l.exercises.map((e, j) => {
      const st = state.exercises[e.id];
      return `<li class="ex-row"><span class="${st?.completed ? 'ex-check' : 'ex-num'}">${st?.completed ? '✓' : j + 1}</span>
        <span>${e.title}<br><span class="ex-sub">${e.bpm} BPM · ${e.sub === 2 ? '2 hits per click' : '1 hit per click'} · ${fmtTime(exSeconds(e))}</span></span>
        <span class="score">${st ? `best ${st.best}` : ''}</span>
        <button class="btn ghost" data-ex="${j}">Play</button></li>`;
    }).join('')}</ol>
    <div class="lesson-actions">
      <button class="btn big" data-ex="0">${done ? 'Play the whole lesson again' : 'Start lesson'}</button>
      ${done ? `<span>${starsHtml(starsFor(lessonAvg(l)))} average ${lessonAvg(l)}</span>` : ''}
    </div>`;
  current = { lesson: i, index: 0, sessionSeconds: 0 };
  show('lesson');
}

$('lesson-detail').addEventListener('click', (e) => {
  const b = e.target.closest('[data-ex]');
  if (!b) return;
  current.index = +b.dataset.ex;
  current.sessionSeconds = 0;
  openReady();
});

/* ---------- Ready ---------- */

function currentEx() {
  return current.free || current.calibration ? current.ex : LESSONS[current.lesson].exercises[current.index];
}

function openReady() {
  if (!state.settings.calibratedAt) { show('setup'); return; }
  const ex = currentEx();
  const l = current.free ? null : LESSONS[current.lesson];
  $('ready-card').innerHTML = `
    <div class="eyebrow">${l ? `Lesson ${current.lesson + 1} · Exercise ${current.index + 1} of ${l.exercises.length}` : 'Free practice'}</div>
    <h1>${ex.title}</h1>
    <div class="facts">
      <span class="fact">${ex.bpm} BPM</span>
      <span class="fact">${ex.sub === 2 ? '2 even hits per click' : '1 hit per click'}</span>
      <span class="fact">${handsText[ex.hands]}</span>
      ${ex.pattern.length > 1 ? `<span class="fact">${patternText(ex.pattern)}</span>` : ''}
      <span class="fact">${fmtTime(exSeconds(ex))}</span>
    </div>
    ${ex.tips.map((t) => `<div class="tip"><strong>Tip:</strong> ${TIPS[t]}</div>`).join('')}
    <p class="muted">You’ll get 4 count-in clicks first. Watch the ball: hit when it lands.</p>
    <button class="btn big" id="btn-go">Start <kbd>Space</kbd></button>
    ${state.settings.audible ? '' : '<p class="muted small">The click is muted — follow the visual metronome.</p>'}`;
  $('btn-go').addEventListener('click', startExercise);
  show('ready');
  $('btn-go').focus();
}

$('ready-back').addEventListener('click', () => (current.free ? show('home') : openLesson(current.lesson)));

let starting = false;
async function startExercise() {
  if (activeRun || starting) return;
  starting = true;
  try {
    await audio.initMic();
  } catch (err) {
    alert(`Couldn’t open the microphone (${err.name || err}).`);
    return;
  } finally {
    starting = false;
  }
  audio.applyThreshold();
  activeRun = new Run(currentEx(), { onFinish: finishExercise });
  show('play');
  activeRun.start();
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && activeRun) { activeRun.stop(); return; }
  if ((e.key === ' ' || e.key === 'Enter') && !$('screen-ready').hidden && document.activeElement?.id !== 'btn-go') {
    e.preventDefault();
    startExercise();
  }
});
$('btn-stop').addEventListener('click', () => activeRun?.stop());

/* ---------- Play screen ---------- */

const ui = {
  playStart(run) {
    const ex = run.ex;
    const l = current.free || current.calibration ? null : LESSONS[current.lesson];
    $('play-eyebrow').textContent = run.calibration ? 'Setup' : l ? `Lesson ${current.lesson + 1} · ${current.index + 1}/${l.exercises.length} · ${ex.bpm} BPM` : `Free practice · ${ex.bpm} BPM`;
    $('play-title').textContent = ex.title;
    $('metro').classList.toggle('eighths', run.sub === 2);
    $('hit-msg').textContent = ' ';
    $('hit-msg').className = 'hit-msg';
    for (const d of $('strip-bar').querySelectorAll('.strip-dot')) d.remove();
    $('live-onbeat').textContent = '–';
    $('live-streak').textContent = '0';
    $('live-hits').textContent = '0';
    $('play-warn').hidden = true;
    $('session-bar').hidden = !l;
    this.beatEls = [...$('beats').querySelectorAll('.beat')];
    this.andEls = [...$('beats').querySelectorAll('.and')];
    this.lastStatsUpdate = 0;
    updateThreshMarkers();
  },

  playFrame(run, vt) {
    const kf = (vt - run.t0) / run.beatDur;
    const metro = $('metro');
    const cue = $('cue');

    if (kf < 0) {
      cue.textContent = 'Get ready…';
      cue.className = 'cue';
      this.placeBall(0, 0);
      return;
    }
    const k = Math.min(Math.floor(kf), run.totalBeats - 1);
    const phase = kf - Math.floor(kf);
    const counting = k < run.countIn;
    const bar = Math.floor((k - run.countIn) / 4);
    const type = counting ? 'count' : run.barType(bar);
    const beatInBar = counting ? k : (k - run.countIn) % 4;
    const ended = kf >= run.totalBeats;

    // Cue text
    const nextType = run.barType(bar + 1);
    const lastBar = bar === run.ex.bars - 1;
    if (ended) { cue.textContent = 'Done!'; cue.className = 'cue'; }
    else if (counting) { cue.textContent = `Count-in: ${k + 1}`; cue.className = 'cue'; }
    else if (type === 'rest') { cue.textContent = beatInBar === 3 && nextType !== 'rest' && !lastBar ? 'Rest… back in on 1!' : 'Rest — don’t play'; cue.className = 'cue rest'; }
    else if (type === 'gap') { cue.textContent = 'Silent bar — keep the beat yourself!'; cue.className = 'cue gap'; }
    else if (!lastBar && beatInBar === 3 && nextType === 'rest') { cue.textContent = 'Rest next bar'; cue.className = 'cue rest'; }
    else if (!lastBar && beatInBar === 3 && nextType === 'gap') { cue.textContent = 'Click goes silent next bar…'; cue.className = 'cue gap'; }
    else { cue.textContent = run.calibration ? 'Hit on every click' : 'Play!'; cue.className = 'cue'; }

    metro.classList.toggle('hide-ball', type === 'gap' || ended);
    metro.classList.toggle('dim', type === 'gap');
    metro.classList.toggle('rest-bar', type === 'rest');

    // Beat lights
    const flash = !ended && phase < 0.35;
    this.beatEls.forEach((el, i) => {
      const lit = flash && i === beatInBar && type !== 'gap';
      el.classList.toggle('lit', lit);
      el.classList.toggle('rest', lit && type === 'rest');
      el.classList.toggle('count', lit && type === 'count');
    });
    this.andEls.forEach((el, i) => el.classList.toggle('lit', run.sub === 2 && !ended && !counting && type === 'play' && i === beatInBar && phase >= 0.5 && phase < 0.75));

    // Ball: arcs from the current beat circle to the next, landing on each click.
    if (!ended) this.placeBall(beatInBar, phase);

    // Hand to use for the next note
    const noteIdx = Math.max(0, Math.ceil((vt - run.tStart) / run.noteDur - 0.5));
    const h = run.ex.hands === 'RL' ? (noteIdx % 2 === 0 ? 'R' : 'L') : run.ex.hands;
    $('hand-now').textContent = type === 'rest' ? '–' : h;

    // Timers
    const left = run.tEnd - vt;
    $('play-left').textContent = fmtTime(Math.min(left, run.tEnd - run.tStart));
    if (current && !current.free && !current.calibration) {
      const l = LESSONS[current.lesson];
      const total = l.exercises.reduce((s, e) => s + exSeconds(e), 0);
      const done = current.sessionSeconds + Math.max(0, Math.min(vt, run.tEnd) - run.tStart);
      $('session-fill').style.width = `${Math.min(100, (done / total) * 100)}%`;
      $('session-text').textContent = `Lesson drumming time ${fmtTime(done)} / ${fmtTime(total)}`;
    }

    // Live stats (4×/s)
    const now = audio.ctx.currentTime;
    if (now - this.lastStatsUpdate > 0.25) {
      this.lastStatsUpdate = now;
      const passed = run.passedNotes(now);
      const good = passed.filter((n) => n.hit && Math.abs(n.hit.err * 1000) <= ON_BEAT_MS).length;
      $('live-onbeat').textContent = passed.length ? `${Math.round((good / passed.length) * 100)}%` : '–';
      $('live-streak').textContent = run.streak;
      $('live-hits').textContent = run.onsets.length;
      const silentFor = (vt - run.latency) - Math.max(run.lastHeard, run.tStart);
      const playing = !counting && type !== 'rest';
      const warn = $('play-warn');
      if (playing && silentFor > Math.max(4, 6 * run.beatDur)) {
        warn.hidden = false;
        warn.textContent = 'Not hearing any hits. Play a little louder, move closer to the mic, or raise Hit sensitivity in Settings.';
      } else if (!warn.hidden && silentFor < 1) warn.hidden = true;
    }
  },

  placeBall(from, phase, to = (from + 1) % 4) {
    const metro = $('metro');
    const box = metro.getBoundingClientRect();
    const a = this.beatEls[from].getBoundingClientRect();
    const b = this.beatEls[to].getBoundingClientRect();
    const xa = a.left + a.width / 2 - box.left;
    const xb = b.left + b.width / 2 - box.left;
    const baseY = a.top - box.top - 12;
    const h = Math.min(110, baseY - 14);
    const x = xa + (xb - xa) * phase;
    const y = baseY - h * 4 * phase * (1 - phase);
    $('ball').style.transform = `translate(${x}px, ${y}px)`;
  },

  hitFeedback(err, kind) {
    const msg = $('hit-msg');
    if (kind === 'rest') {
      msg.textContent = 'Shh — it’s a rest bar!';
      msg.className = 'hit-msg off';
      return;
    }
    const ms = err * 1000;
    const g = gradeOf(ms);
    msg.textContent = g === 'good' ? 'On the beat!' : `${g === 'close' ? 'Close — ' : ''}${fmtMs(ms)}`;
    msg.className = `hit-msg ${g}`;
    const bar = $('strip-bar');
    const dots = bar.querySelectorAll('.strip-dot');
    dots.forEach((d, i) => { d.classList.remove('latest'); d.style.opacity = String(Math.max(0.15, 0.8 - (dots.length - i) * 0.1)); });
    if (dots.length >= 8) dots[0].remove();
    const d = document.createElement('div');
    d.className = 'strip-dot latest';
    d.style.left = `${50 + Math.max(-150, Math.min(150, ms)) / 3}%`;
    d.style.background = `var(--${g === 'good' ? 'good' : g === 'close' ? 'warning' : 'critical'})`;
    bar.appendChild(d);
  },
};

/* ---------- Finishing an exercise ---------- */

function finishExercise(run, completed) {
  activeRun = null;
  const played = run.playedSeconds;
  addPractice(played);
  current.sessionSeconds += played;
  if (!completed) { openReady(); return; }

  const r = scoreRun(run);
  const ex = run.ex;
  state.history.push({ ts: Date.now(), ex: ex.id, title: ex.title, bpm: ex.bpm, sub: ex.sub, score: r.score, onBeat: r.onBeat, mean: Math.round(r.mean), sd: Math.round(r.sd) });
  if (state.history.length > 300) state.history.splice(0, state.history.length - 300);
  let newBest = false;
  let lessonJustDone = false;
  if (!current.free) {
    const l = LESSONS[current.lesson];
    const wasDone = lessonDone(l);
    const st = state.exercises[ex.id] || { best: 0, attempts: 0 };
    newBest = st.attempts > 0 && r.score > st.best;
    state.exercises[ex.id] = { best: Math.max(st.best, r.score), last: r.score, attempts: st.attempts + 1, completed: true };
    if (!wasDone && lessonDone(l)) { state.lessons[l.id] = { completedAt: Date.now() }; lessonJustDone = true; }
  }
  save();
  renderResults(run, r, { newBest, lessonJustDone });
}

function renderResults(run, r, { newBest, lessonJustDone }) {
  const ex = run.ex;
  const l = current.free ? null : LESSONS[current.lesson];
  const isLast = l && current.index === l.exercises.length - 1;
  const rushDrag = Math.abs(r.mean) < 8 ? 'right on it' : fmtMs(r.mean);
  const nextBtn = l
    ? isLast ? '<button class="btn big" id="res-next">Finish lesson</button>' : '<button class="btn big" id="res-next">Next exercise →</button>'
    : '<button class="btn big" data-go="home">Done</button>';
  $('results').innerHTML = `
    <div class="eyebrow">${l ? `Lesson ${current.lesson + 1} · Exercise ${current.index + 1} of ${l.exercises.length}` : 'Free practice'} · ${ex.bpm} BPM</div>
    <h1>${ex.title}</h1>
    <div class="results-head">
      <div class="big-score">${r.score}<small> / 100</small></div>
      <div><div class="verdict">${verdict(r.score)}</div>${newBest ? '<div class="ok">New personal best!</div>' : ''}</div>
    </div>
    <div class="tiles">
      <div class="tile"><div class="v">${Math.round(r.onBeat * 100)}%</div><div class="k">hits on the beat (±${ON_BEAT_MS} ms)</div></div>
      <div class="tile"><div class="v">${rushDrag}</div><div class="k">average timing</div></div>
      <div class="tile"><div class="v">±${Math.round(r.sd)} ms</div><div class="k">steadiness (lower is better)</div></div>
      <div class="tile"><div class="v">${r.missed}</div><div class="k">beats missed of ${r.expected}</div></div>
      <div class="tile"><div class="v">${r.extras + r.restHits}</div><div class="k">extra hits${r.restHits ? ` (${r.restHits} in rests)` : ''}</div></div>
      <div class="tile"><div class="v">${r.bestStreak}</div><div class="k">longest streak</div></div>
    </div>
    <div class="card"><h2>What to work on</h2><ul class="feedback">${feedbackFor(r, ex).map((f) => `<li>${f}</li>`).join('')}</ul></div>
    <div class="card chart-card" style="margin-top:1rem">${timingChart(run)}</div>
    <div class="results-actions">
      ${nextBtn}
      <button class="btn ghost" id="res-again">Try again</button>
      ${l ? '<button class="btn ghost" id="res-lesson">Back to lesson</button>' : ''}
    </div>`;
  show('results');
  wireChart();
  $('res-again').addEventListener('click', openReady);
  $('res-lesson')?.addEventListener('click', () => openLesson(current.lesson));
  $('res-next')?.addEventListener('click', () => {
    if (isLast) renderLessonDone(lessonJustDone);
    else { current.index++; openReady(); }
  });
}

function renderLessonDone(justDone) {
  const i = current.lesson;
  const l = LESSONS[i];
  const done = lessonDone(l);
  const avg = lessonAvg(l);
  const next = LESSONS[i + 1];
  $('lessondone').innerHTML = `
    <div class="eyebrow">Lesson ${i + 1} ${done ? 'complete' : 'finished'}</div>
    <h1>${done ? (justDone ? 'Lesson complete!' : 'Nice session!') : 'Session finished'}</h1>
    ${done ? `<div class="done-stars">${starsHtml(starsFor(avg))}</div><p class="lead">Average best score: <b>${avg}</b>. You drummed for ${fmtTime(current.sessionSeconds)} this session.</p>`
      : `<p class="lead">You drummed for ${fmtTime(current.sessionSeconds)}. Finish every exercise in this lesson to unlock the next one.</p>`}
    <ol class="ex-list">${l.exercises.map((e) => { const st = state.exercises[e.id]; return `<li class="ex-row"><span class="ex-check">${st?.completed ? '✓' : '·'}</span><span>${e.title}</span><span class="score">${st ? st.best : '–'}</span><span></span></li>`; }).join('')}</ol>
    <p class="muted">${starsFor(avg) < 3 && done ? 'Want more stars? Replay any exercise — your best score counts.' : ''}</p>
    <div class="results-actions">
      ${done && next ? `<button class="btn big" id="ld-next">Next: ${next.title} →</button>` : ''}
      <button class="btn ghost" id="ld-lesson">Back to lesson</button>
      <button class="btn ghost" data-go="home">Home</button>
    </div>`;
  show('lessondone');
  $('ld-next')?.addEventListener('click', () => openLesson(i + 1));
  $('ld-lesson').addEventListener('click', () => openLesson(i));
}

/* ---------- Timing chart (SVG) ---------- */

const STATUS = { good: '#0aac23', close: '#fbb315', off: '#dc3c3d' };
const GRADE_LABEL = { good: 'On beat', close: 'Close', off: 'Off' };

function timingChart(run) {
  const W = 720, H = 240, L = 52, R = 12, T = 14, B = 30;
  const pw = W - L - R, ph = H - T - B;
  const lim = Math.min(200, Math.round((run.noteDur * 1000) / 2));
  const n = run.notes.length;
  const x = (i) => L + ((i + 0.5) / n) * pw;
  const y = (ms) => T + ph / 2 + (Math.max(-lim, Math.min(lim, ms)) / lim) * (ph / 2);
  const perBar = 4 * run.sub;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Timing of each hit: distance from the beat in milliseconds, early above the line, late below">`;

  // Rest / silent bar backgrounds
  for (let b = 0; b < run.ex.bars; b++) {
    const t = run.barType(b);
    if (t === 'play') continue;
    const x0 = L + ((b * perBar) / n) * pw, x1 = L + (((b + 1) * perBar) / n) * pw;
    s += `<rect class="${t === 'rest' ? 'rest-bg' : 'gap-bg'}" x="${x0}" y="${T}" width="${x1 - x0}" height="${ph}"/>`;
  }
  s += `<rect class="band" x="${L}" y="${y(-ON_BEAT_MS)}" width="${pw}" height="${y(ON_BEAT_MS) - y(-ON_BEAT_MS)}"/>`;
  const step = lim >= 150 ? 100 : 50;
  for (let v = -Math.floor(lim / step) * step; v <= lim; v += step) {
    if (v !== 0) s += `<line class="grid" x1="${L}" x2="${L + pw}" y1="${y(v)}" y2="${y(v)}"/>`;
    s += `<text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v === 0 ? '0' : `${Math.abs(v)}`}</text>`;
  }
  s += `<line class="axis" x1="${L}" x2="${L + pw}" y1="${y(0)}" y2="${y(0)}"/>`;
  s += `<text x="${L + 6}" y="${T + 12}">↑ early</text><text x="${L + 6}" y="${T + ph - 6}">↓ late</text>`;
  // Bar labels
  const barEvery = Math.max(1, Math.ceil(run.ex.bars / 12));
  for (let b = 0; b < run.ex.bars; b += barEvery) s += `<text x="${L + ((b * perBar) / n) * pw}" y="${H - 8}">${b + 1}</text>`;
  s += `<text x="${L + pw}" y="${H - 8}" text-anchor="end">bar →</text>`;

  const r = Math.max(3, Math.min(5, pw / n / 2.2));
  const hitR = Math.max(8, pw / n / 2);
  for (const note of run.notes) {
    if (note.type === 'rest') continue;
    const beatLbl = `Bar ${note.bar + 1}, ${run.sub === 2 ? `${Math.floor(note.pos / 2) + 1}${note.pos % 2 ? ' &' : ''}` : `beat ${note.pos + 1}`}`;
    if (!note.hit) {
      const cx = x(note.i), cy = y(0);
      s += `<path class="miss" d="M${cx - 3} ${cy - 3}l6 6m0 -6l-6 6"/>`;
      s += `<circle class="hit" cx="${cx}" cy="${cy}" r="${hitR}" data-tip="${beatLbl} · missed"/>`;
      continue;
    }
    const ms = note.hit.err * 1000;
    const g = gradeOf(ms);
    s += `<circle class="dot" cx="${x(note.i)}" cy="${y(ms)}" r="${r}" fill="${STATUS[g]}"/>`;
    s += `<circle class="hit" cx="${x(note.i)}" cy="${y(ms)}" r="${hitR}" data-tip="${beatLbl} · ${fmtMs(ms)} · ${GRADE_LABEL[g]}"/>`;
  }
  s += '</svg>';

  const rows = run.notes.filter((nt) => nt.type !== 'rest').map((nt) => {
    const lbl = `${nt.bar + 1}.${run.sub === 2 ? `${Math.floor(nt.pos / 2) + 1}${nt.pos % 2 ? '&' : ''}` : nt.pos + 1}`;
    return `<tr><td>${lbl}</td><td>${nt.type === 'gap' ? 'silent' : ''}</td><td>${nt.hit ? fmtMs(nt.hit.err * 1000) : 'missed'}</td><td>${nt.hit ? GRADE_LABEL[gradeOf(nt.hit.err * 1000)] : '–'}</td></tr>`;
  }).join('');

  return `<h2>Every hit, beat by beat</h2>
    <div class="legend">
      <span><i style="background:${STATUS.good}"></i>On beat (within ${ON_BEAT_MS} ms)</span>
      <span><i style="background:${STATUS.close}"></i>Close (within ${CLOSE_MS} ms)</span>
      <span><i style="background:${STATUS.off}"></i>Off</span>
      <span><i class="x">✕</i>Missed</span>
      ${run.ex.pattern.includes('rest') ? '<span><i style="background:rgba(138,180,255,0.35);border-radius:2px"></i>Rest bars</span>' : ''}
      ${run.ex.pattern.includes('gap') ? '<span><i style="background:rgba(251,179,21,0.35);border-radius:2px"></i>Silent bars</span>' : ''}
    </div>
    <div class="chart">${s}</div>
    <details class="chart-table"><summary>Show as a table</summary><div class="scroll"><table><thead><tr><th>Bar.beat</th><th></th><th>Timing</th><th>Result</th></tr></thead><tbody>${rows}</tbody></table></div></details>`;
}

function wireChart() {
  const tip = $('tooltip');
  for (const c of document.querySelectorAll('.chart .hit')) {
    c.addEventListener('pointerenter', () => { tip.textContent = c.dataset.tip; tip.hidden = false; });
    c.addEventListener('pointermove', (e) => {
      tip.style.left = `${Math.min(e.clientX + 12, innerWidth - tip.offsetWidth - 8)}px`;
      tip.style.top = `${e.clientY - tip.offsetHeight - 10}px`;
    });
    c.addEventListener('pointerleave', () => { tip.hidden = true; });
  }
}

/* ---------- Boot ---------- */

if (!navigator.mediaDevices?.getUserMedia || !window.AudioWorkletNode) {
  document.querySelector('.hero').insertAdjacentHTML('beforeend', '<p class="warn">This browser can’t listen to the microphone the way First Beats needs. Try a recent Chrome, Edge, Firefox or Safari.</p>');
}
show('home');

// Handle for debugging from the console.
window.firstBeats = { audio, LESSONS, get state() { return state; }, get run() { return activeRun; } };
