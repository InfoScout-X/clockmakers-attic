// Scene backdrops, painted once per panel: wallpaper, shelves, platform,
// glass panes and the observatory dome. Backdrops never change between
// panels — only objects do — so every difference is findable by design.
import { PANEL_W, PANEL_H } from './config.js';
import { makeRng } from './random.js';

function gradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}
function shelfRows(ctx, color, edge) {
  for (let row = 0; row < 5; row++) {
    const y = 108 + row * 96;
    ctx.fillStyle = color;
    ctx.fillRect(14, y, PANEL_W - 28, 9);
    ctx.fillStyle = edge;
    ctx.fillRect(14, y + 9, PANEL_W - 28, 4);
    ctx.fillRect(20, y + 13, 8, 16);
    ctx.fillRect(PANEL_W - 28, y + 13, 8, 16);
  }
}
function dots(ctx, seed, color, count, rMax) {
  const rng = makeRng(seed);
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    ctx.beginPath();
    ctx.arc(rng() * PANEL_W, rng() * PANEL_H, 1 + rng() * rMax, 0, Math.PI * 2);
    ctx.fill();
  }
}
function archedWindow(ctx, x, y, w, h, sky, frame) {
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + w / 2);
  ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fillStyle = sky; ctx.fill();
  ctx.lineWidth = 7; ctx.strokeStyle = frame; ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h * 0.55); ctx.lineTo(x + w, y + h * 0.55);
  ctx.stroke();
}

function workshop(ctx) {
  gradient(ctx, [[0, '#f3d9b8'], [0.7, '#e8bd8d'], [1, '#c98f5f']]);
  ctx.fillStyle = 'rgba(160,90,50,.16)';
  for (let x = 0; x < PANEL_W; x += 58) ctx.fillRect(x, 0, 26, PANEL_H);
  archedWindow(ctx, 238, 6, 104, 150, '#ffe9b8', '#7a4a2b');
  ctx.beginPath(); ctx.arc(290, 62, 24, 0, Math.PI * 2);
  ctx.fillStyle = '#fff3c4'; ctx.fill();
  // hanging Edison bulbs along the top
  for (const x of [70, 170, 410, 510]) {
    ctx.strokeStyle = '#5b3a24'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 30); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, 42, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd97a'; ctx.fill(); ctx.stroke();
  }
  shelfRows(ctx, '#8a5a36', '#5f3c21');
  dots(ctx, 41, 'rgba(255,240,210,.5)', 60, 1.6);
}

function station(ctx) {
  gradient(ctx, [[0, '#bfe0f2'], [0.55, '#e8f3f8'], [1, '#f6fbff']]);
  // alpine peaks with snow caps
  const peaks = [[-30, 210, 190], [120, 150, 230], [300, 190, 210], [450, 140, 240]];
  for (const [x, top, w] of peaks) {
    ctx.beginPath();
    ctx.moveTo(x, 330); ctx.lineTo(x + w / 2, top); ctx.lineTo(x + w, 330); ctx.closePath();
    ctx.fillStyle = '#7d9bb8'; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + w / 2 - 34, top + 52); ctx.lineTo(x + w / 2, top);
    ctx.lineTo(x + w / 2 + 34, top + 52); ctx.lineTo(x + w / 2 + 12, top + 40);
    ctx.lineTo(x + w / 2, top + 54); ctx.lineTo(x + w / 2 - 14, top + 40);
    ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill();
  }
  ctx.beginPath(); ctx.arc(512, 58, 30, 0, Math.PI * 2);
  ctx.fillStyle = '#ffdf8e'; ctx.fill();
  // station canopy and platform
  ctx.fillStyle = '#a63d40';
  ctx.beginPath();
  ctx.moveTo(0, 96); ctx.lineTo(PANEL_W, 96); ctx.lineTo(PANEL_W - 26, 128); ctx.lineTo(26, 128);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (let x = 8; x < PANEL_W; x += 44) ctx.fillRect(x, 100, 20, 24);
  ctx.fillStyle = '#d9dee6'; ctx.fillRect(0, 404, PANEL_W, 96);
  ctx.fillStyle = '#8d99ae'; ctx.fillRect(0, 404, PANEL_W, 8);
  ctx.fillStyle = '#5b6779';
  for (let x = 10; x < PANEL_W; x += 52) ctx.fillRect(x, 452, 34, 7);
  ctx.fillRect(0, 448, PANEL_W, 4); ctx.fillRect(0, 466, PANEL_W, 4);
  shelfRows(ctx, 'rgba(255,255,255,.55)', 'rgba(120,140,165,.45)');
  dots(ctx, 97, 'rgba(255,255,255,.95)', 130, 2.4);
}

function glasshouse(ctx) {
  gradient(ctx, [[0, '#dff3d8'], [0.6, '#b7e3b0'], [1, '#7fb069']]);
  // glass panes
  ctx.strokeStyle = 'rgba(70,130,90,.5)'; ctx.lineWidth = 3;
  for (let x = 0; x <= PANEL_W; x += 72) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x - 40, PANEL_H); ctx.stroke();
  }
  for (let y = 0; y <= PANEL_H; y += 84) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PANEL_W, y); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(96, 66, 38, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,233,168,.9)'; ctx.fill();
  // leafy silhouettes at the edges
  const rng = makeRng(7);
  for (let i = 0; i < 46; i++) {
    const side = i % 2 === 0 ? rng() * 54 : PANEL_W - rng() * 54;
    ctx.save(); ctx.translate(side, rng() * PANEL_H); ctx.rotate(rng() * 6.28);
    ctx.beginPath(); ctx.ellipse(0, 0, 9, 26, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(46,110,64,${0.25 + rng() * 0.3})`; ctx.fill();
    ctx.restore();
  }
  shelfRows(ctx, '#6d8f5a', '#49663c');
  dots(ctx, 53, 'rgba(255,255,220,.7)', 70, 1.8);
}

function observatory(ctx) {
  gradient(ctx, [[0, '#141b3d'], [0.6, '#232c5c'], [1, '#3b2d5e']]);
  dots(ctx, 123, 'rgba(255,255,255,.95)', 190, 1.9);
  dots(ctx, 321, 'rgba(255,220,160,.9)', 40, 2.6);
  // crescent moon and a ringed planet in the dome opening
  ctx.beginPath(); ctx.arc(492, 70, 34, 0, Math.PI * 2);
  ctx.fillStyle = '#f7ead2'; ctx.fill();
  ctx.beginPath(); ctx.arc(512, 58, 30, 0, Math.PI * 2);
  ctx.fillStyle = '#1a2150'; ctx.fill();
  ctx.beginPath(); ctx.arc(84, 66, 22, 0, Math.PI * 2);
  ctx.fillStyle = '#e8a2c0'; ctx.fill();
  ctx.save(); ctx.translate(84, 66); ctx.rotate(-0.3);
  ctx.beginPath(); ctx.ellipse(0, 0, 40, 10, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#f2b134'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
  // dome ribs
  ctx.strokeStyle = 'rgba(150,170,255,.35)'; ctx.lineWidth = 4;
  for (const r of [150, 240, 330, 420]) {
    ctx.beginPath(); ctx.arc(PANEL_W / 2, 40, r, 0.25, Math.PI - 0.25); ctx.stroke();
  }
  // cloud sea at the bottom
  ctx.fillStyle = 'rgba(220,228,255,.85)';
  for (let x = -20; x < PANEL_W + 40; x += 64) {
    ctx.beginPath(); ctx.ellipse(x, 492, 58, 30, 0, 0, Math.PI * 2); ctx.fill();
  }
  shelfRows(ctx, 'rgba(70,60,130,.85)', 'rgba(40,34,90,.9)');
}

const BACKDROPS = [workshop, station, glasshouse, observatory];

export function paintBackdrop(ctx, sceneIndex) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, PANEL_W, PANEL_H); ctx.clip();
  BACKDROPS[sceneIndex % BACKDROPS.length](ctx);
  ctx.restore();
}
