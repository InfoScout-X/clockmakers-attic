// Every object in the four scenes, drawn from code: no image assets.
// A painter draws one object centred on the origin; the caller applies
// position, mirroring and tilt. `extra` is the object's ribbon — one of
// the mutation kinds toggles it, so it must read at a glance.
import { PALETTE } from './objects.js';

const INK = '#2b2135';
const CREAM = '#f7ead2';
const GOLD = '#f2b134';

function outline(ctx, width = 2.4) {
  ctx.lineWidth = width;
  ctx.strokeStyle = INK;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  outline(ctx); ctx.stroke();
}
function box(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  outline(ctx); ctx.stroke();
}
function line(ctx, x1, y1, x2, y2, color = INK, width = 2.4) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  outline(ctx); ctx.stroke();
}
function starPath(ctx, x, y, r, points = 5) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

const PAINTERS = {
  clock(ctx, s, c) {
    circle(ctx, 0, 0, s * 0.82, c);
    circle(ctx, 0, 0, s * 0.62, CREAM);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      line(ctx, Math.cos(a) * s * 0.5, Math.sin(a) * s * 0.5,
        Math.cos(a) * s * 0.58, Math.sin(a) * s * 0.58, INK, 2);
    }
    line(ctx, 0, 0, s * 0.34, -s * 0.2, INK, 3.4);
    line(ctx, 0, 0, -s * 0.1, -s * 0.46, '#c0392b', 3);
    circle(ctx, 0, 0, s * 0.09, GOLD);
    line(ctx, -s * 0.4, s * 0.72, -s * 0.55, s * 0.95, INK, 3.4);
    line(ctx, s * 0.4, s * 0.72, s * 0.55, s * 0.95, INK, 3.4);
  },
  gear(ctx, s, c) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const x = Math.cos(a) * s * 0.78;
      const y = Math.sin(a) * s * 0.78;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      ctx.rect(-s * 0.16, -s * 0.16, s * 0.34, s * 0.32);
      ctx.restore();
    }
    ctx.fillStyle = c; ctx.fill(); outline(ctx); ctx.stroke();
    circle(ctx, 0, 0, s * 0.62, c);
    circle(ctx, 0, 0, s * 0.3, CREAM);
    circle(ctx, 0, 0, s * 0.13, INK);
  },
  book(ctx, s, c) {
    box(ctx, -s * 0.55, -s * 0.8, s * 1.1, s * 1.6, 4, c);
    box(ctx, -s * 0.55, -s * 0.8, s * 0.22, s * 1.6, 3, INK);
    box(ctx, -s * 0.12, -s * 0.52, s * 0.5, s * 0.34, 2, CREAM);
    line(ctx, -s * 0.12, s * 0.08, s * 0.38, s * 0.08, CREAM, 3);
    line(ctx, -s * 0.12, s * 0.34, s * 0.38, s * 0.34, CREAM, 3);
    tri(ctx, s * 0.2, s * 0.8, s * 0.42, s * 0.8, s * 0.31, s * 0.55, GOLD);
  },
  bottle(ctx, s, c) {
    box(ctx, -s * 0.42, -s * 0.1, s * 0.84, s * 0.95, 7, c);
    box(ctx, -s * 0.17, -s * 0.72, s * 0.34, s * 0.66, 3, c);
    box(ctx, -s * 0.2, -s * 0.88, s * 0.4, s * 0.2, 2, GOLD);
    box(ctx, -s * 0.28, s * 0.14, s * 0.56, s * 0.44, 2, CREAM);
    starPath(ctx, 0, s * 0.36, s * 0.16); ctx.fillStyle = c; ctx.fill();
    line(ctx, -s * 0.3, -s * 0.02, -s * 0.3, s * 0.72, 'rgba(255,255,255,.65)', 4);
  },
  lamp(ctx, s, c) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.66, -s * 0.16); ctx.lineTo(-s * 0.34, -s * 0.85);
    ctx.lineTo(s * 0.34, -s * 0.85); ctx.lineTo(s * 0.66, -s * 0.16);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill(); outline(ctx); ctx.stroke();
    line(ctx, -s * 0.66, -s * 0.16, s * 0.66, -s * 0.16, GOLD, 4);
    circle(ctx, 0, -s * 0.02, s * 0.2, '#ffe9a8');
    line(ctx, 0, -s * 0.02, 0, s * 0.66, INK, 4);
    box(ctx, -s * 0.42, s * 0.66, s * 0.84, s * 0.16, 3, INK);
    line(ctx, s * 0.34, -s * 0.1, s * 0.34, s * 0.3, GOLD, 2.6);
    circle(ctx, s * 0.34, s * 0.38, s * 0.08, GOLD);
  },
  key(ctx, s, c) {
    circle(ctx, -s * 0.42, 0, s * 0.4, 'none');
    ctx.beginPath(); ctx.arc(-s * 0.42, 0, s * 0.4, 0, Math.PI * 2);
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.2; ctx.stroke();
    line(ctx, -s * 0.05, 0, s * 0.85, 0, c, s * 0.2);
    line(ctx, s * 0.55, 0, s * 0.55, s * 0.42, c, s * 0.17);
    line(ctx, s * 0.85, 0, s * 0.85, s * 0.55, c, s * 0.17);
    circle(ctx, -s * 0.42, 0, s * 0.12, GOLD);
  },
  mug(ctx, s, c) {
    box(ctx, -s * 0.55, -s * 0.5, s * 1.0, s * 1.15, 6, c);
    ctx.beginPath(); ctx.arc(s * 0.58, s * 0.05, s * 0.34, -1.2, 1.2);
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.17; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-s * 0.05, -s * 0.5, s * 0.5, s * 0.14, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#6f4e37'; ctx.fill(); outline(ctx); ctx.stroke();
    starPath(ctx, -s * 0.05, s * 0.12, s * 0.26); ctx.fillStyle = CREAM; ctx.fill();
    line(ctx, -s * 0.25, -s * 0.82, -s * 0.18, -s * 1.0, 'rgba(90,90,110,.7)', 3);
    line(ctx, s * 0.12, -s * 0.82, s * 0.19, -s * 1.0, 'rgba(90,90,110,.7)', 3);
  },
  candle(ctx, s, c) {
    box(ctx, -s * 0.34, -s * 0.18, s * 0.68, s * 1.0, 4, c);
    line(ctx, -s * 0.34, s * 0.12, s * 0.34, s * 0.12, CREAM, 3);
    line(ctx, -s * 0.34, s * 0.44, s * 0.34, s * 0.44, CREAM, 3);
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.92);
    ctx.quadraticCurveTo(s * 0.3, -s * 0.5, 0, -s * 0.28);
    ctx.quadraticCurveTo(-s * 0.3, -s * 0.5, 0, -s * 0.92);
    ctx.fillStyle = '#ffb703'; ctx.fill(); outline(ctx, 2); ctx.stroke();
    circle(ctx, 0, -s * 0.48, s * 0.09, '#fff3c4');
    box(ctx, -s * 0.52, s * 0.82, s * 1.04, s * 0.14, 3, GOLD);
  },
  teapot(ctx, s, c) {
    ctx.beginPath(); ctx.ellipse(0, s * 0.18, s * 0.68, s * 0.55, 0, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.fill(); outline(ctx); ctx.stroke();
    tri(ctx, s * 0.55, -s * 0.05, s * 1.0, -s * 0.5, s * 0.62, s * 0.34, c);
    ctx.beginPath(); ctx.arc(-s * 0.68, s * 0.12, s * 0.32, 1.1, 4.6);
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.16; ctx.stroke();
    box(ctx, -s * 0.3, -s * 0.48, s * 0.6, s * 0.16, 3, INK);
    circle(ctx, 0, -s * 0.58, s * 0.13, GOLD);
    circle(ctx, -s * 0.22, s * 0.2, s * 0.1, CREAM);
    circle(ctx, s * 0.2, s * 0.34, s * 0.1, CREAM);
  },
  hat(ctx, s, c) {
    box(ctx, -s * 0.48, -s * 0.72, s * 0.96, s * 0.95, 5, c);
    box(ctx, -s * 0.48, -s * 0.05, s * 0.96, s * 0.24, 2, GOLD);
    ctx.beginPath(); ctx.ellipse(0, s * 0.32, s * 0.92, s * 0.2, 0, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.fill(); outline(ctx); ctx.stroke();
    circle(ctx, s * 0.3, 0.06 * s, s * 0.11, '#ef476f');
  },
  cat(ctx, s, c) {
    ctx.beginPath(); ctx.ellipse(0, s * 0.42, s * 0.55, s * 0.48, 0, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.fill(); outline(ctx); ctx.stroke();
    tri(ctx, -s * 0.42, -s * 0.34, -s * 0.36, -s * 0.85, -s * 0.05, -s * 0.52, c);
    tri(ctx, s * 0.42, -s * 0.34, s * 0.36, -s * 0.85, s * 0.05, -s * 0.52, c);
    circle(ctx, 0, -s * 0.28, s * 0.46, c);
    circle(ctx, -s * 0.17, -s * 0.32, s * 0.06, INK);
    circle(ctx, s * 0.17, -s * 0.32, s * 0.06, INK);
    tri(ctx, -s * 0.07, -s * 0.16, s * 0.07, -s * 0.16, 0, -s * 0.06, '#ef476f');
    line(ctx, -s * 0.45, -s * 0.14, -s * 0.72, -s * 0.2, INK, 2);
    line(ctx, s * 0.45, -s * 0.14, s * 0.72, -s * 0.2, INK, 2);
    ctx.beginPath(); ctx.arc(s * 0.62, s * 0.55, s * 0.34, -0.4, 2.2);
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.16; ctx.stroke();
  },
  sign(ctx, s, c) {
    line(ctx, 0, -s * 0.1, 0, s * 0.95, '#6f4e37', s * 0.16);
    box(ctx, -s * 0.85, -s * 0.85, s * 1.7, s * 0.72, 5, c);
    tri(ctx, s * 0.85, -s * 0.85, s * 1.08, -s * 0.49, s * 0.85, -s * 0.13, c);
    line(ctx, -s * 0.62, -s * 0.62, s * 0.45, -s * 0.62, CREAM, 4);
    line(ctx, -s * 0.62, -s * 0.36, s * 0.2, -s * 0.36, CREAM, 4);
    circle(ctx, -s * 0.7, -s * 0.49, s * 0.07, GOLD);
  },
  pine(ctx, s, c) {
    box(ctx, -s * 0.13, s * 0.55, s * 0.26, s * 0.42, 2, '#6f4e37');
    tri(ctx, -s * 0.72, s * 0.62, s * 0.72, s * 0.62, 0, -s * 0.05, c);
    tri(ctx, -s * 0.58, s * 0.12, s * 0.58, s * 0.12, 0, -s * 0.52, c);
    tri(ctx, -s * 0.42, -s * 0.34, s * 0.42, -s * 0.34, 0, -s * 0.95, c);
    circle(ctx, -s * 0.28, s * 0.3, s * 0.09, '#ef476f');
    circle(ctx, s * 0.24, -s * 0.05, s * 0.09, GOLD);
    circle(ctx, 0, -s * 0.95, s * 0.1, '#fff');
  },
  bird(ctx, s, c) {
    ctx.beginPath(); ctx.ellipse(0, s * 0.12, s * 0.62, s * 0.46, -0.25, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.fill(); outline(ctx); ctx.stroke();
    circle(ctx, s * 0.48, -s * 0.34, s * 0.34, c);
    tri(ctx, s * 0.76, -s * 0.4, s * 1.05, -s * 0.26, s * 0.74, -s * 0.14, GOLD);
    circle(ctx, s * 0.56, -s * 0.42, s * 0.06, INK);
    ctx.beginPath(); ctx.ellipse(-s * 0.08, s * 0.08, s * 0.36, s * 0.22, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fill(); outline(ctx, 2); ctx.stroke();
    tri(ctx, -s * 0.55, s * 0.02, -s * 0.95, -s * 0.3, -s * 0.82, s * 0.34, c);
    line(ctx, -s * 0.05, s * 0.55, -s * 0.05, s * 0.85, INK, 2.6);
    line(ctx, s * 0.22, s * 0.52, s * 0.22, s * 0.85, INK, 2.6);
  },
  suitcase(ctx, s, c) {
    box(ctx, -s * 0.82, -s * 0.42, s * 1.64, s * 1.1, 8, c);
    line(ctx, -s * 0.82, s * 0.12, s * 0.82, s * 0.12, INK, 3);
    box(ctx, -s * 0.3, -s * 0.72, s * 0.6, s * 0.32, 6, 'none');
    line(ctx, -s * 0.52, -s * 0.42, -s * 0.52, s * 0.68, GOLD, 5);
    line(ctx, s * 0.52, -s * 0.42, s * 0.52, s * 0.68, GOLD, 5);
    box(ctx, -s * 0.16, -s * 0.02, s * 0.32, s * 0.28, 3, GOLD);
    circle(ctx, -s * 0.62, -s * 0.18, s * 0.1, CREAM);
  },
  lantern(ctx, s, c) {
    box(ctx, -s * 0.2, -s * 0.95, s * 0.4, s * 0.18, 3, INK);
    box(ctx, -s * 0.46, -s * 0.72, s * 0.92, s * 1.35, 9, c);
    box(ctx, -s * 0.32, -s * 0.55, s * 0.64, s * 1.0, 6, '#ffe9a8');
    circle(ctx, 0, -s * 0.05, s * 0.2, '#ffb703');
    line(ctx, -s * 0.46, -s * 0.72, s * 0.46, s * 0.63, INK, 2);
    line(ctx, s * 0.46, -s * 0.72, -s * 0.46, s * 0.63, INK, 2);
    box(ctx, -s * 0.34, s * 0.66, s * 0.68, s * 0.16, 3, INK);
  },
  umbrella(ctx, s, c) {
    ctx.beginPath(); ctx.arc(0, s * 0.05, s * 0.88, Math.PI, 0);
    ctx.quadraticCurveTo(s * 0.44, -s * 0.22, 0, s * 0.05);
    ctx.quadraticCurveTo(-s * 0.44, -s * 0.22, -s * 0.88, s * 0.05);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill(); outline(ctx); ctx.stroke();
    line(ctx, 0, -s * 0.83, -s * 0.44, -s * 0.1, CREAM, 3);
    line(ctx, 0, -s * 0.83, s * 0.44, -s * 0.1, CREAM, 3);
    line(ctx, 0, s * 0.05, 0, s * 0.78, INK, 4);
    ctx.beginPath(); ctx.arc(s * 0.18, s * 0.78, s * 0.18, 0, Math.PI);
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  },
  plant(ctx, s, c) {
    tri(ctx, -s * 0.48, s * 0.18, s * 0.48, s * 0.18, s * 0.34, s * 0.88, '#b56545');
    tri(ctx, -s * 0.48, s * 0.18, -s * 0.34, s * 0.88, s * 0.34, s * 0.88, '#b56545');
    box(ctx, -s * 0.56, s * 0.02, s * 1.12, s * 0.2, 3, '#8a4b32');
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
      ctx.save(); ctx.rotate(a);
      ctx.beginPath(); ctx.ellipse(0, -s * 0.48, s * 0.17, s * 0.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = c; ctx.fill(); outline(ctx, 2); ctx.stroke();
      ctx.restore();
    }
    circle(ctx, 0, s * 0.52, s * 0.1, GOLD);
  },
  flower(ctx, s, c) {
    line(ctx, 0, s * 0.15, 0, s * 0.92, '#3e7c4f', 4);
    ctx.beginPath(); ctx.ellipse(-s * 0.28, s * 0.55, s * 0.3, s * 0.14, -0.6, 0, Math.PI * 2);
    ctx.fillStyle = '#7fb069'; ctx.fill(); outline(ctx, 2); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * s * 0.42, -s * 0.28 + Math.sin(a) * s * 0.42,
        s * 0.3, s * 0.2, a, 0, Math.PI * 2);
      ctx.fillStyle = c; ctx.fill(); outline(ctx, 2); ctx.stroke();
    }
    circle(ctx, 0, -s * 0.28, s * 0.24, GOLD);
  },
  butterfly(ctx, s, c) {
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(side * s * 0.45, -s * 0.3, s * 0.48, s * 0.34, side * 0.6, 0, Math.PI * 2);
      ctx.fillStyle = c; ctx.fill(); outline(ctx); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(side * s * 0.4, s * 0.32, s * 0.4, s * 0.28, side * -0.5, 0, Math.PI * 2);
      ctx.fillStyle = c; ctx.fill(); outline(ctx); ctx.stroke();
      circle(ctx, side * s * 0.52, -s * 0.34, s * 0.11, CREAM);
      line(ctx, side * s * 0.08, -s * 0.55, side * s * 0.42, -s * 0.92, INK, 2.6);
      circle(ctx, side * s * 0.45, -s * 0.95, s * 0.07, GOLD);
    }
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.14, s * 0.58, 0, 0, Math.PI * 2);
    ctx.fillStyle = INK; ctx.fill();
  },
  mushroom(ctx, s, c) {
    box(ctx, -s * 0.26, s * 0.05, s * 0.52, s * 0.8, 8, CREAM);
    ctx.beginPath(); ctx.arc(0, s * 0.12, s * 0.82, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = c; ctx.fill(); outline(ctx); ctx.stroke();
    circle(ctx, -s * 0.38, -s * 0.3, s * 0.13, CREAM);
    circle(ctx, s * 0.3, -s * 0.42, s * 0.16, CREAM);
    circle(ctx, s * 0.05, -s * 0.12, s * 0.1, CREAM);
    line(ctx, -s * 0.6, s * 0.9, s * 0.6, s * 0.9, '#3e7c4f', 4);
  },
  can(ctx, s, c) {
    box(ctx, -s * 0.5, -s * 0.28, s * 0.95, s * 0.95, 7, c);
    tri(ctx, s * 0.42, -s * 0.05, s * 0.98, -s * 0.62, s * 0.5, s * 0.35, c);
    circle(ctx, s * 0.98, -s * 0.62, s * 0.15, GOLD);
    ctx.beginPath(); ctx.arc(-s * 0.52, s * 0.15, s * 0.34, 1.2, 4.9);
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.16; ctx.stroke();
    line(ctx, -s * 0.5, s * 0.2, s * 0.45, s * 0.2, CREAM, 4);
    circle(ctx, 0, s * 0.45, s * 0.12, CREAM);
  },
  planet(ctx, s, c) {
    circle(ctx, 0, 0, s * 0.58, c);
    ctx.beginPath(); ctx.arc(-s * 0.18, -s * 0.12, s * 0.5, 0.6, 2.2);
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = s * 0.14; ctx.stroke();
    circle(ctx, s * 0.22, s * 0.24, s * 0.13, 'rgba(43,33,53,.35)');
    ctx.save(); ctx.rotate(-0.32);
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.98, s * 0.26, 0, 0, Math.PI * 2);
    ctx.strokeStyle = GOLD; ctx.lineWidth = s * 0.13; ctx.stroke();
    ctx.restore();
    starPath(ctx, s * 0.78, -s * 0.72, s * 0.14); ctx.fillStyle = '#fff'; ctx.fill();
  },
  star(ctx, s, c) {
    starPath(ctx, 0, 0, s * 0.85);
    ctx.fillStyle = c; ctx.fill(); outline(ctx); ctx.stroke();
    circle(ctx, -s * 0.14, -s * 0.08, s * 0.06, INK);
    circle(ctx, s * 0.16, -s * 0.08, s * 0.06, INK);
    ctx.beginPath(); ctx.arc(0, s * 0.08, s * 0.18, 0.25, Math.PI - 0.25);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
  },
  globe(ctx, s, c) {
    circle(ctx, 0, -s * 0.18, s * 0.62, c);
    ctx.beginPath(); ctx.ellipse(0, -s * 0.18, s * 0.3, s * 0.62, 0, 0, Math.PI * 2);
    outline(ctx, 2); ctx.stroke();
    line(ctx, -s * 0.62, -s * 0.18, s * 0.62, -s * 0.18, INK, 2);
    circle(ctx, -s * 0.28, -s * 0.42, s * 0.16, '#7fb069');
    circle(ctx, s * 0.3, s * 0.02, s * 0.13, '#7fb069');
    line(ctx, 0, s * 0.44, 0, s * 0.78, INK, 4);
    box(ctx, -s * 0.45, s * 0.78, s * 0.9, s * 0.15, 3, GOLD);
  },
  sailboat(ctx, s, c) {
    tri(ctx, 0, -s * 0.9, 0, s * 0.25, s * 0.62, s * 0.25, CREAM);
    tri(ctx, -s * 0.08, -s * 0.62, -s * 0.08, s * 0.25, -s * 0.55, s * 0.25, c);
    line(ctx, 0, -s * 0.95, 0, s * 0.4, INK, 3.4);
    tri(ctx, -s * 0.78, s * 0.38, s * 0.78, s * 0.38, s * 0.5, s * 0.82, c);
    tri(ctx, -s * 0.78, s * 0.38, -s * 0.5, s * 0.82, s * 0.5, s * 0.82, c);
  },
};

function drawRibbon(ctx, s) {
  const x = s * 0.66;
  const y = -s * 0.78;
  tri(ctx, x, y, x - s * 0.34, y - s * 0.2, x - s * 0.3, y + s * 0.24, '#ef476f');
  tri(ctx, x, y, x + s * 0.34, y - s * 0.2, x + s * 0.3, y + s * 0.24, '#ef476f');
  circle(ctx, x, y, s * 0.13, GOLD);
}

export function drawObject(ctx, item) {
  const painter = PAINTERS[item.kind] || PAINTERS.star;
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.spin || 0);
  if (item.flip) ctx.scale(-1, 1);
  // soft contact shadow so objects sit in the scene instead of floating
  ctx.beginPath();
  ctx.ellipse(0, item.s * 0.98, item.s * 0.62, item.s * 0.14, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(30,20,45,.18)';
  ctx.fill();
  painter(ctx, item.s, PALETTE[item.c % PALETTE.length]);
  if (item.extra) drawRibbon(ctx, item.s);
  ctx.restore();
}

export function painterKinds() {
  return Object.keys(PAINTERS);
}
