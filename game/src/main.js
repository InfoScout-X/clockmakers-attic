// The Clockmaker's Attic: game state and input. Two near-identical
// pictures side by side; click (or keyboard-mark) every difference the
// right-hand picture is hiding before the light runs out.
import { ROUNDS, SCORE, PANEL_W, PANEL_H, LEFT_X, RIGHT_X, PANEL_Y } from './config.js';
import { buildScene } from './objects.js';
import { chooseDifferences, mutatedItems, judgeClick, remainingCount } from './differences.js';
import { drawScene, prerenderPanel, BUTTONS, VIEW_W, VIEW_H } from './render.js';
import { playFind, playMiss, playHint, playClear, playTimeout, setMuted, isMuted } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261216;
const shot = params.get('shot');

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const state = {
  round: 0, scene: 0, mode: 'playing',
  items: [], differences: [], score: 0, combo: 0,
  secondsLeft: 0, secondsTotal: 1, hintsLeft: 0,
  hintDiff: null, hintUntil: 0, wrongFlash: null, lastFound: null,
  mouse: null, particles: [], stars: 0, lastBonus: 0,
  cursor: { panelX: LEFT_X, x: PANEL_W / 2, y: PANEL_H / 2 },
};
let panels = { left: null, right: null };
let lastTick = performance.now();

function announce(message) { status.textContent = message; }

function startRound(round) {
  const config = ROUNDS[round];
  state.round = round;
  state.scene = config.scene;
  state.mode = 'playing';
  state.combo = 0;
  state.hintDiff = null;
  state.wrongFlash = null;
  state.lastFound = null;
  state.particles = [];
  state.secondsLeft = config.seconds;
  state.secondsTotal = config.seconds;
  state.hintsLeft = config.hints;
  const roundSeed = seed + round * 1009;
  state.items = buildScene(config.scene, roundSeed);
  state.differences = chooseDifferences(state.items, config.diffs, roundSeed);
  panels = {
    left: prerenderPanel(config.scene, state.items),
    right: prerenderPanel(config.scene, mutatedItems(state.items, state.differences, roundSeed)),
  };
  announce(`Round ${round + 1}: ${config.diffs} differences to find.`);
}

function burst(panelX, x, y) {
  const colors = ['#ff4d5e', '#f2b134', '#3ae2c8', '#f7ead2'];
  for (let i = 0; i < 26; i++) {
    const angle = (i / 26) * Math.PI * 2;
    state.particles.push({
      x: panelX + x, y: PANEL_Y + y,
      vx: Math.cos(angle) * (60 + Math.random() * 130),
      vy: Math.sin(angle) * (60 + Math.random() * 130) - 40,
      r: 3 + Math.random() * 4, life: 1,
      color: colors[i % colors.length],
    });
  }
}

function markAt(panelX, x, y) {
  if (state.mode !== 'playing') return;
  const config = ROUNDS[state.round];
  const diff = judgeClick(state.differences, x, y, config.radius);
  if (!diff) {
    state.combo = 0;
    state.secondsLeft = Math.max(0, state.secondsLeft - SCORE.wrongSeconds);
    state.wrongFlash = { panelX, x, y, until: performance.now() / 1000 + 0.55 };
    playMiss();
    announce(`Not a difference. Minus ${SCORE.wrongSeconds} seconds.`);
    return;
  }
  diff.found = true;
  state.lastFound = diff;
  state.combo += 1;
  const gained = SCORE.find + (state.combo - 1) * SCORE.comboStep;
  state.score += gained;
  burst(panelX, diff.x, diff.y);
  playFind(state.combo);
  const left = remainingCount(state.differences);
  announce(`Found one, +${gained}. ${left} left to find.`);
  if (left === 0) finishRound();
}

function finishRound() {
  state.lastBonus = Math.floor(state.secondsLeft) * SCORE.timeBonusPerSecond;
  state.score += state.lastBonus;
  const frac = state.secondsLeft / state.secondsTotal;
  state.stars = frac > 0.45 ? 3 : frac > 0.2 ? 2 : 1;
  state.mode = state.round === ROUNDS.length - 1 ? 'won' : 'clear';
  playClear();
  announce(state.mode === 'won' ? 'You mastered the attic.' : 'Round clear.');
}

function useHint() {
  if (state.mode !== 'playing' || state.hintsLeft <= 0) return;
  const unfound = state.differences.filter((d) => !d.found);
  if (!unfound.length) return;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - SCORE.hintCost);
  state.hintDiff = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintUntil = performance.now() / 1000 + 2.6;
  playHint();
  announce('A gold ring closes around one remaining difference.');
}

function togglePause() {
  if (state.mode === 'playing') state.mode = 'paused';
  else if (state.mode === 'paused') state.mode = 'playing';
}

function advance() {
  if (state.mode === 'clear') startRound(state.round + 1);
  else if (state.mode === 'timeout') startRound(state.round);
  else if (state.mode === 'won') { state.score = 0; startRound(0); }
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

canvas.addEventListener('pointermove', (event) => { state.mouse = canvasPoint(event); });
canvas.addEventListener('pointerleave', () => { state.mouse = null; });
canvas.addEventListener('pointerdown', (event) => {
  const point = canvasPoint(event);
  for (const button of BUTTONS) {
    if (point.x >= button.x && point.x <= button.x + button.w &&
        point.y >= button.y && point.y <= button.y + button.h) {
      if (button.id === 'hint') useHint();
      else if (button.id === 'pause') togglePause();
      else if (button.id === 'restart') startRound(state.round);
      else if (button.id === 'sound') setMuted(!isMuted());
      return;
    }
  }
  if (state.mode !== 'playing') { advance(); return; }
  const panelX = point.x >= RIGHT_X ? RIGHT_X : LEFT_X;
  const x = point.x - panelX;
  const y = point.y - PANEL_Y;
  if (x >= 0 && x <= PANEL_W && y >= 0 && y <= PANEL_H) markAt(panelX, x, y);
});

window.addEventListener('keydown', (event) => {
  const step = event.shiftKey ? 6 : 22;
  const key = event.key.toLowerCase();
  if (key === 'arrowleft') state.cursor.x = Math.max(0, state.cursor.x - step);
  else if (key === 'arrowright') state.cursor.x = Math.min(PANEL_W, state.cursor.x + step);
  else if (key === 'arrowup') state.cursor.y = Math.max(0, state.cursor.y - step);
  else if (key === 'arrowdown') state.cursor.y = Math.min(PANEL_H, state.cursor.y + step);
  else if (key === 'q') state.cursor.panelX = state.cursor.panelX === LEFT_X ? RIGHT_X : LEFT_X;
  else if (key === 'enter' || key === ' ') {
    if (state.mode === 'playing') markAt(state.cursor.panelX, state.cursor.x, state.cursor.y);
    else advance();
  } else if (key === 'h') useHint();
  else if (key === 'p') togglePause();
  else if (key === 'r') startRound(state.round);
  else if (key === 'm') setMuted(!isMuted());
  else return;
  event.preventDefault();
});

// Screenshot staging (?shot=...): the same rules, played partway —
// differences are found through judgeClick, never painted on by hand.
function stageShot(name) {
  const stage = (round, finds, secondsLeft, score) => {
    startRound(round);
    state.score = score;
    state.secondsLeft = secondsLeft;
    for (let i = 0; i < finds; i++) {
      const diff = state.differences.find((d) => !d.found);
      const hit = judgeClick(state.differences, diff.x, diff.y, ROUNDS[round].radius);
      if (hit) { hit.found = true; state.lastFound = hit; state.combo += 1; }
    }
    state.mouse = null;
    state.cursor = { panelX: LEFT_X, x: 180, y: 150 };
  };
  if (name === 'cover') stage(7, 5, 84, 2650);        // observatory, 7 left
  else if (name === 'workshop') {
    stage(0, 2, 112, 225);                            // 3 left, magnifier up
    state.mouse = { x: RIGHT_X + 430, y: PANEL_Y + 150 };
  } else if (name === 'glasshouse') {
    stage(6, 4, 96, 1980);                            // 7 left, hint showing
    state.hintsLeft = 1;
    state.hintDiff = state.differences.find((d) => !d.found && d.y > 90 && d.y < 340)
      || state.differences.find((d) => !d.found);
    state.hintUntil = performance.now() / 1000 + 2.6;
  } else if (name === 'station') {
    stage(5, 10, 47, 2410);                           // all found: clear card
    state.lastBonus = 188;
    state.stars = 2;
    state.mode = 'clear';
    state.mouse = null;
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTick) / 1000);
  lastTick = now;
  if (state.mode === 'playing' && !shot) {
    state.secondsLeft -= dt;
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      state.mode = 'timeout';
      playTimeout();
      announce('Time ran out.');
    }
  }
  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt * 1.4;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  drawScene(ctx, state, panels, now / 1000);
  requestAnimationFrame(frame);
}

if (shot) stageShot(shot); else startRound(0);
requestAnimationFrame(frame);
window.__shotReady = true;
