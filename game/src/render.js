// Rendering: panels are pre-painted to offscreen canvases once per
// round; each frame blits them and draws markers, the magnifier, HUD
// and overlays. The remaining counter is the biggest thing on screen —
// it is the state the whole game is about.
import { PANEL_W, PANEL_H, LEFT_X, RIGHT_X, PANEL_Y, SCENE_NAMES } from './config.js';
import { paintBackdrop } from './backgrounds.js';
import { drawObject } from './painters.js';
import { remainingCount } from './differences.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const BUTTONS = [
  { id: 'hint', label: 'Hint (H)', x: 386, y: 648, w: 150, h: 46 },
  { id: 'pause', label: 'Pause (P)', x: 548, y: 648, w: 150, h: 46 },
  { id: 'restart', label: 'Restart (R)', x: 710, y: 648, w: 170, h: 46 },
  { id: 'sound', label: 'Sound (M)', x: 892, y: 648, w: 150, h: 46 },
];

export function prerenderPanel(sceneIndex, items) {
  const canvas = document.createElement('canvas');
  canvas.width = PANEL_W;
  canvas.height = PANEL_H;
  const ctx = canvas.getContext('2d');
  paintBackdrop(ctx, sceneIndex);
  for (const item of items) drawObject(ctx, item);
  return canvas;
}

function roundRect(ctx, x, y, w, h, r, fill, stroke) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function text(ctx, value, x, y, size, color, align = 'center', weight = 700) {
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

function drawMarker(ctx, x, y, radius, time, fresh) {
  const pulse = fresh ? 1 + Math.sin(time * 10) * 0.12 : 1;
  ctx.beginPath(); ctx.arc(x, y, radius * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = '#ff4d5e'; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, radius * pulse + 4, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2; ctx.stroke();
  const bx = x + radius * 0.72;
  const by = y - radius * 0.72;
  ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#f2b134'; ctx.fill();
  ctx.strokeStyle = '#2b2135'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 6, by); ctx.lineTo(bx - 2, by + 5); ctx.lineTo(bx + 7, by - 5);
  ctx.strokeStyle = '#2b2135'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.stroke();
}

function drawPanel(ctx, state, panel, originX, label, time) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.45)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  roundRect(ctx, originX - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 16, '#f7ead2');
  ctx.restore();
  ctx.save();
  ctx.beginPath(); ctx.roundRect(originX, PANEL_Y, PANEL_W, PANEL_H, 12); ctx.clip();
  ctx.drawImage(panel, originX, PANEL_Y);
  for (const diff of state.differences) {
    if (diff.found) {
      drawMarker(ctx, originX + diff.x, PANEL_Y + diff.y, 34, time, diff === state.lastFound);
    }
  }
  if (state.hintDiff && time < state.hintUntil) {
    const t = 1 - (state.hintUntil - time) / 2.6;
    const r = 78 - t * 40;
    ctx.beginPath(); ctx.arc(originX + state.hintDiff.x, PANEL_Y + state.hintDiff.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#f2b134'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(originX + state.hintDiff.x, PANEL_Y + state.hintDiff.y, r + 9, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(242,177,52,.45)'; ctx.lineWidth = 3; ctx.stroke();
  }
  if (state.wrongFlash && time < state.wrongFlash.until &&
      state.wrongFlash.panelX === originX) {
    const { x, y } = state.wrongFlash;
    ctx.strokeStyle = '#ff4d5e'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(originX + x - 16, PANEL_Y + y - 16); ctx.lineTo(originX + x + 16, PANEL_Y + y + 16);
    ctx.moveTo(originX + x + 16, PANEL_Y + y - 16); ctx.lineTo(originX + x - 16, PANEL_Y + y + 16);
    ctx.stroke();
  }
  ctx.restore();
  text(ctx, label, originX + PANEL_W / 2, PANEL_Y - 13, 16, '#e8ddff');
}

function drawMagnifier(ctx, state, panels) {
  const m = state.mouse;
  if (!m || state.mode !== 'playing') return;
  const originX = m.x >= RIGHT_X ? RIGHT_X : LEFT_X;
  const px = m.x - originX;
  const py = m.y - PANEL_Y;
  if (px < 0 || px > PANEL_W || py < 0 || py > PANEL_H) return;
  const panel = originX === LEFT_X ? panels.left : panels.right;
  const lensR = 68;
  const zoom = 1.9;
  ctx.save();
  ctx.beginPath(); ctx.arc(m.x, m.y, lensR, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#f7ead2'; ctx.fillRect(m.x - lensR, m.y - lensR, lensR * 2, lensR * 2);
  ctx.drawImage(panel, px - lensR / zoom, py - lensR / zoom,
    (lensR * 2) / zoom, (lensR * 2) / zoom,
    m.x - lensR, m.y - lensR, lensR * 2, lensR * 2);
  for (const diff of state.differences) {
    if (!diff.found) continue;
    const lx = m.x + (diff.x - px) * zoom;
    const ly = m.y + (diff.y - py) * zoom;
    if (Math.hypot(lx - m.x, ly - m.y) < lensR + 30) drawMarker(ctx, lx, ly, 34 * zoom, 0, false);
  }
  ctx.restore();
  ctx.beginPath(); ctx.arc(m.x, m.y, lensR, 0, Math.PI * 2);
  ctx.strokeStyle = '#f2b134'; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.arc(m.x, m.y, lensR + 4, 0, Math.PI * 2);
  ctx.strokeStyle = '#2b2135'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(m.x + lensR * 0.72, m.y + lensR * 0.72);
  ctx.lineTo(m.x + lensR * 1.08, m.y + lensR * 1.08);
  ctx.strokeStyle = '#8a5a36'; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.stroke();
}

function drawHud(ctx, state) {
  const remaining = remainingCount(state.differences);
  const found = state.differences.length - remaining;
  text(ctx, "THE CLOCKMAKER'S ATTIC", 36, 34, 25, '#f7ead2', 'left', 800);
  text(ctx, `Round ${state.round + 1} of 8 · ${SCENE_NAMES[state.scene]}`, 36, 64, 17, '#cbbcf5', 'left', 600);
  // the remaining counter, centre stage
  roundRect(ctx, 470, 12, 340, 66, 33, '#ff4d5e', '#f7ead2');
  text(ctx, `${remaining} left to find`, 640, 38, 34, '#ffffff', 'center', 800);
  text(ctx, `found ${found} of ${state.differences.length}`, 640, 64, 15, '#ffe3e7', 'center', 600);
  const mins = Math.floor(Math.max(0, state.secondsLeft) / 60);
  const secs = Math.floor(Math.max(0, state.secondsLeft) % 60);
  const urgent = state.secondsLeft <= 20 && state.mode === 'playing';
  text(ctx, `${mins}:${String(secs).padStart(2, '0')}`, 1244, 34, 32,
    urgent ? '#ff6b7a' : '#f7ead2', 'right', 800);
  text(ctx, `score ${state.score} · combo x${state.combo} · hints ${state.hintsLeft}`,
    1244, 64, 16, '#cbbcf5', 'right', 600);
  // timer bar
  const frac = Math.max(0, Math.min(1, state.secondsLeft / state.secondsTotal));
  roundRect(ctx, 36, 84, 1208, 7, 4, 'rgba(255,255,255,.16)');
  if (frac > 0) {
    roundRect(ctx, 36, 84, Math.max(10, 1208 * frac), 7, 4,
      urgent ? '#ff4d5e' : '#f2b134');
  }
}

function drawButtons(ctx, state) {
  for (const button of BUTTONS) {
    const label = button.id === 'hint' ? `Hint (H) · ${state.hintsLeft}`
      : button.id === 'pause' ? (state.mode === 'paused' ? 'Resume (P)' : 'Pause (P)')
      : button.label;
    const dim = button.id === 'hint' && state.hintsLeft <= 0;
    roundRect(ctx, button.x, button.y, button.w, button.h, 12,
      dim ? 'rgba(255,255,255,.08)' : 'rgba(247,234,210,.14)', 'rgba(247,234,210,.5)');
    text(ctx, label, button.x + button.w / 2, button.y + button.h / 2 + 1, 18,
      dim ? '#8d84a8' : '#f7ead2');
  }
  text(ctx, 'Click either picture', 36, 671, 17, '#a99cc9', 'left', 600);
}

function drawOverlay(ctx, state) {
  if (state.mode === 'playing') return;
  ctx.fillStyle = 'rgba(18,12,34,.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  roundRect(ctx, 390, 226, 500, 252, 22, '#fff8ea', '#f2b134');
  if (state.mode === 'paused') {
    text(ctx, 'Paused', 640, 300, 46, '#2b2135', 'center', 800);
    text(ctx, 'The attic waits. Press P to keep hunting.', 640, 352, 19, '#5b4a72', 'center', 600);
  } else if (state.mode === 'clear' || state.mode === 'won') {
    const won = state.mode === 'won';
    text(ctx, won ? 'Attic Mastered!' : 'Every Difference Found!', 640, 282, 38, '#2b2135', 'center', 800);
    const stars = '★'.repeat(state.stars) + '☆'.repeat(3 - state.stars);
    text(ctx, stars, 640, 330, 42, '#f2b134');
    text(ctx, `time bonus +${state.lastBonus} · score ${state.score}`, 640, 376, 20, '#5b4a72', 'center', 600);
    text(ctx, won ? 'Press Enter to play the eight rounds again'
      : 'Press Enter for the next round', 640, 424, 19, '#2b2135', 'center', 700);
  } else if (state.mode === 'timeout') {
    const left = remainingCount(state.differences);
    text(ctx, 'The Light Ran Out', 640, 292, 40, '#2b2135', 'center', 800);
    text(ctx, `${left} difference${left === 1 ? '' : 's'} still hiding in the picture.`,
      640, 348, 20, '#5b4a72', 'center', 600);
    text(ctx, 'Press Enter to try this round again', 640, 406, 19, '#2b2135', 'center', 700);
  }
}

export function drawScene(ctx, state, panels, time) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#241a42');
  g.addColorStop(1, '#171226');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawHud(ctx, state);
  drawPanel(ctx, state, panels.left, LEFT_X, 'THE PICTURE AS IT WAS', time);
  drawPanel(ctx, state, panels.right, RIGHT_X, 'THE PICTURE, QUIETLY CHANGED', time);
  // keyboard cursor
  if (state.mode === 'playing') {
    const cx = state.cursor.panelX + state.cursor.x;
    const cy = PANEL_Y + state.cursor.y;
    ctx.strokeStyle = '#3ae2c8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 28, cy); ctx.lineTo(cx - 10, cy);
    ctx.moveTo(cx + 10, cy); ctx.lineTo(cx + 28, cy);
    ctx.moveTo(cx, cy - 28); ctx.lineTo(cx, cy - 10);
    ctx.moveTo(cx, cy + 10); ctx.lineTo(cx, cy + 28);
    ctx.stroke();
  }
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawMagnifier(ctx, state, panels);
  drawButtons(ctx, state);
  drawOverlay(ctx, state);
}
