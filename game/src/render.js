// Canvas rendering: race camera, garage, codex and results screens.
// HUD numbers are drawn in code so every screenshot speaks for itself.
import { CUPS, ITEMS, KARTS, TOTAL_CORNERS, TRACKS } from './data.js';
import { formatTime, playerPlace, resultsTable, standings } from './race.js';
import { pointAt } from './track.js';

function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
}

function label(ctx, text, x, y, size, color, align = 'left', weight = 800) {
  ctx.font = weight + ' ' + size + 'px system-ui, sans-serif';
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function drawKart(ctx, x, y, angle, color, scale = 1, name = '') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(3, 6, 30, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#191b20';
  for (const [wx, wy] of [[16, -17], [16, 17], [-16, -17], [-16, 17]]) {
    ctx.beginPath();
    ctx.roundRect(wx - 8, wy - 6, 16, 12, 4);
    ctx.fill();
  }
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(-26, -16, 54, 32, 12);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.roundRect(8, -11, 18, 22, 7);
  ctx.fill();
  ctx.fillStyle = '#26303c';
  ctx.beginPath();
  ctx.roundRect(-12, -10, 18, 20, 6);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(-3, 0, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (name) label(ctx, name, x, y - 34 * scale, 15, '#ffffff', 'center');
}

function drawTrackWorld(ctx, race, camX, camY, zoom, w, h) {
  const def = race.track.def;
  ctx.fillStyle = def.ground;
  ctx.fillRect(0, 0, w, h);
  // orchard speckle, seeded by position so it never flickers
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-camX, -camY);
  const view = 1500 / zoom;
  for (let gx = Math.floor((camX - view) / 190); gx < (camX + view) / 190; gx++) {
    for (let gy = Math.floor((camY - view) / 190); gy < (camY + view) / 190; gy++) {
      const seed = Math.sin(gx * 127.1 + gy * 311.7) * 43758.5453;
      const frac = seed - Math.floor(seed);
      if (frac < 0.42) continue;
      const tx = gx * 190 + frac * 120;
      const ty = gy * 190 + ((frac * 7) % 1) * 120;
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.beginPath();
      ctx.arc(tx + 5, ty + 7, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'hsl(' + def.hue + ',55%,' + (30 + frac * 18) + '%)';
      ctx.beginPath();
      ctx.arc(tx, ty, 27, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e63b2e';
      for (let a = 0; a < 5; a++) {
        ctx.beginPath();
        ctx.arc(tx + Math.cos(a * 2.5 + frac * 9) * 16, ty + Math.sin(a * 2.5 + frac * 9) * 16, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const pts = race.track.points;
  const ribbon = (width, style) => {
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    ctx.stroke();
  };
  ribbon(race.track.halfWidth * 2 + 34, '#f4f1e6');
  ribbon(race.track.halfWidth * 2 + 18, '#d94f3d');
  ribbon(race.track.halfWidth * 2, def.road);
  // centre dashes
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 6;
  ctx.setLineDash([34, 42]);
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
  ctx.stroke();
  ctx.setLineDash([]);
  // start/finish checker band
  const start = pointAt(race.track, 0);
  ctx.save();
  ctx.translate(start.x, start.y);
  ctx.rotate(start.heading);
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 12; col++) {
      ctx.fillStyle = (row + col) % 2 ? '#14161a' : '#ffffff';
      ctx.fillRect(-14 + row * 14, -race.track.halfWidth + col * (race.track.halfWidth * 2 / 12), 14, race.track.halfWidth * 2 / 12);
    }
  }
  ctx.restore();
  // boost pads
  for (const pad of race.pads) {
    ctx.save();
    ctx.translate(pad.x, pad.y);
    ctx.rotate(pad.heading);
    ctx.fillStyle = '#ffb020';
    ctx.beginPath();
    ctx.moveTo(34, 0);
    ctx.lineTo(-22, -30);
    ctx.lineTo(-8, 0);
    ctx.lineTo(-22, 30);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  for (const coin of race.coins) {
    if (coin.taken) continue;
    ctx.fillStyle = '#ffd83a';
    ctx.strokeStyle = '#c9930a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(coin.x, coin.y, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    label(ctx, '$', coin.x, coin.y + 6, 16, '#8a6400', 'center');
  }
  for (const box of race.boxes) {
    if (box.takenUntil > race.time) continue;
    const bob = Math.sin(race.time * 4 + box.x * 0.01) * 4;
    panel(ctx, box.x - 21, box.y - 21 + bob, 42, 42, '#37b6ff');
    label(ctx, '?', box.x, box.y + 11 + bob, 30, '#ffffff', 'center');
  }
  for (const peel of race.peels) {
    label(ctx, peel.slick ? '🍯' : '🍌', peel.x, peel.y + 12, 34, '#fff', 'center');
  }
  for (const shell of race.shells) {
    ctx.fillStyle = shell.homing ? '#e63b2e' : '#3fae5a';
    ctx.beginPath();
    ctx.arc(shell.x, shell.y, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(shell.x - 4, shell.y - 4, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  const order = standings(race);
  for (const racer of race.racers) {
    if (racer.boostUntil > race.time) {
      ctx.save();
      ctx.translate(racer.x, racer.y);
      ctx.rotate(racer.angle);
      const flame = 46 + Math.sin(race.time * 40) * 12;
      ctx.fillStyle = '#ff8a1d';
      ctx.beginPath();
      ctx.moveTo(-28, -11);
      ctx.lineTo(-28 - flame, 0);
      ctx.lineTo(-28, 11);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffe14c';
      ctx.beginPath();
      ctx.moveTo(-28, -6);
      ctx.lineTo(-28 - flame * 0.6, 0);
      ctx.lineTo(-28, 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    if (racer.drift > 0.15) {
      ctx.fillStyle = racer.drift > 1.15 ? '#ff5ad2' : racer.drift > 0.55 ? '#ffb020' : '#7fd4ff';
      for (let s = 0; s < 6; s++) {
        ctx.beginPath();
        ctx.arc(
          racer.x - Math.cos(racer.angle) * 24 + (Math.random() - 0.5) * 30,
          racer.y - Math.sin(racer.angle) * 24 + (Math.random() - 0.5) * 30,
          4, 0, Math.PI * 2,
        );
        ctx.fill();
      }
    }
    const spin = racer.spinUntil > race.time ? (race.time * 14) % (Math.PI * 2) : 0;
    drawKart(ctx, racer.x, racer.y, racer.angle + spin, racer.kart.color, 1,
      racer.isPlayer ? 'YOU' : racer.kart.name);
    if (racer.shieldUntil > race.time || racer.starUntil > race.time) {
      ctx.strokeStyle = racer.starUntil > race.time ? 'rgba(255,216,58,0.9)' : 'rgba(127,212,255,0.9)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(racer.x, racer.y, 46, 0, Math.PI * 2);
      ctx.stroke();
    }
    const place = order.indexOf(racer) + 1;
    panel(ctx, racer.x - 15, racer.y + 26, 30, 24, racer.isPlayer ? '#ffb020' : 'rgba(16,20,28,0.82)');
    label(ctx, String(place), racer.x, racer.y + 44, 17, racer.isPlayer ? '#20160a' : '#fff', 'center');
  }
  ctx.restore();
}

function drawMinimap(ctx, race, x, y, size) {
  panel(ctx, x, y, size, size * 0.78, 'rgba(12,16,24,0.78)');
  const pts = race.track.points;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of pts) {
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
  }
  const sx = (size - 28) / (maxX - minX);
  const sy = (size * 0.78 - 28) / (maxY - minY);
  const s = Math.min(sx, sy);
  const ox = x + size / 2 - ((minX + maxX) / 2) * s;
  const oy = y + size * 0.39 - ((minY + maxY) / 2) * s;
  ctx.strokeStyle = '#e8eef7';
  ctx.lineWidth = 7;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(ox + p.x * s, oy + p.y * s) : ctx.lineTo(ox + p.x * s, oy + p.y * s)));
  ctx.closePath();
  ctx.stroke();
  for (const racer of race.racers) {
    ctx.fillStyle = racer.isPlayer ? '#ffb020' : racer.kart.color;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ox + racer.x * s, oy + racer.y * s, racer.isPlayer ? 8 : 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

export function drawRace(ctx, race, w, h) {
  const player = race.racers.find((r) => r.isPlayer);
  const zoom = Math.min(w, h) / 980;
  const lookX = player.x + Math.cos(player.angle) * 120;
  const lookY = player.y + Math.sin(player.angle) * 120;
  drawTrackWorld(ctx, race, lookX, lookY, zoom, w, h);

  const place = playerPlace(race);
  panel(ctx, 18, 16, 430, 92, 'rgba(12,16,24,0.82)');
  label(ctx, 'TURBO ORCHARD GP', 36, 50, 30, '#ffb020');
  label(ctx, race.track.def.name + ' · ' + CUPS[race.track.def.cup], 36, 84, 21, '#e8eef7');
  panel(ctx, w - 250, 16, 232, 92, 'rgba(12,16,24,0.82)');
  label(ctx, 'LAP ' + player.lap + '/' + race.track.def.laps, w - 134, 56, 34, '#fff', 'center');
  label(ctx, formatTime(Math.max(0, race.time - 0)), w - 134, 92, 24, '#9fd8ff', 'center');

  panel(ctx, 18, h - 150, 190, 132, 'rgba(12,16,24,0.85)');
  label(ctx, 'POS', 112, h - 112, 22, '#9fd8ff', 'center');
  label(ctx, place + ' / 8', 112, h - 52, 54, '#ffb020', 'center');

  panel(ctx, 226, h - 150, 250, 132, 'rgba(12,16,24,0.85)');
  label(ctx, 'ITEM  [SPACE]', 351, h - 112, 20, '#9fd8ff', 'center');
  if (player.item) {
    label(ctx, player.item.icon, 290, h - 48, 52, '#fff', 'center');
    label(ctx, player.item.name, 356, h - 62, 21, '#fff', 'left');
    label(ctx, 'x' + player.itemCount, 356, h - 34, 20, '#ffb020', 'left');
  } else {
    label(ctx, 'drive through a ? box', 351, h - 56, 20, '#c8d4e4', 'center');
  }

  const kmh = Math.round(Math.abs(player.speed) * 0.42);
  panel(ctx, w - 300, h - 150, 282, 132, 'rgba(12,16,24,0.85)');
  label(ctx, kmh + ' km/h', w - 159, h - 82, 46, player.boostUntil > race.time ? '#ffb020' : '#fff', 'center');
  label(ctx, '🪙 ' + player.coins + '/10   drift: SHIFT', w - 159, h - 40, 21, '#ffd83a', 'center');

  drawMinimap(ctx, race, w - 268, 126, 250);

  panel(ctx, 18, 126, 250, 210, 'rgba(12,16,24,0.78)');
  label(ctx, 'STANDINGS', 38, 158, 20, '#9fd8ff');
  standings(race).forEach((racer, i) => {
    const y = 186 + i * 19;
    ctx.fillStyle = racer.kart.color;
    ctx.beginPath();
    ctx.arc(48, y - 6, 7, 0, Math.PI * 2);
    ctx.fill();
    label(ctx, (i + 1) + '. ' + racer.kart.name + (racer.isPlayer ? ' (YOU)' : ''), 64, y, 18,
      racer.isPlayer ? '#ffb020' : '#e8eef7');
  });

  if (!race.started) {
    label(ctx, String(Math.ceil(race.countdown)), w / 2, h / 2 - 40, 150, '#ffb020', 'center');
    label(ctx, '8 karts on the grid — finish first!', w / 2, h / 2 + 40, 32, '#fff', 'center');
  }
  if (race.messageUntil > race.time && race.message) {
    panel(ctx, w / 2 - 300, 118, 600, 58, 'rgba(255,176,32,0.94)');
    label(ctx, race.message, w / 2, 156, 31, '#20160a', 'center');
  }
  label(ctx, 'WASD / arrows drive · SHIFT drift · SPACE item · 1 race 2 garage 3 codex 4 results',
    w / 2, h - 8, 17, 'rgba(255,255,255,0.92)', 'center');
}

function screenBase(ctx, w, h, title, subtitle) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#173a5e');
  grad.addColorStop(1, '#0d1f33');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  label(ctx, title, w / 2, 66, 46, '#ffb020', 'center');
  label(ctx, subtitle, w / 2, 104, 23, '#c8d4e4', 'center');
}

function statBar(ctx, x, y, name, value, color) {
  label(ctx, name, x, y + 5, 15, '#9fd8ff');
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.roundRect(x + 52, y - 8, 104, 13, 6);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x + 52, y - 8, value * 10.4, 13, 6);
  ctx.fill();
  label(ctx, String(value), x + 164, y + 5, 15, '#fff');
}

export function drawGarage(ctx, state, w, h) {
  screenBase(ctx, w, h, 'GARAGE — 16 KARTS',
    'Pick your racer: speed, acceleration, grip and weight all drive differently · click or arrows + ENTER');
  const cols = 4;
  const cardW = (w - 90) / cols;
  const cardH = (h - 170) / 4;
  KARTS.forEach((kart, i) => {
    const x = 30 + (i % cols) * (cardW + 10);
    const y = 128 + Math.floor(i / cols) * (cardH + 8);
    const picked = i === state.playerKart;
    panel(ctx, x, y, cardW, cardH, picked ? 'rgba(255,176,32,0.92)' : 'rgba(255,255,255,0.09)');
    drawKart(ctx, x + 62, y + cardH / 2, -0.35, kart.color, 1.05);
    label(ctx, kart.name, x + 122, y + 34, 25, picked ? '#20160a' : '#fff');
    const ink = picked ? '#5a4632' : '#9fd8ff';
    const rows = [['SPD', kart.speed], ['ACC', kart.accel], ['GRP', kart.grip], ['WGT', kart.weight]];
    rows.forEach(([name, value], r) => {
      const ry = y + 58 + r * 21;
      label(ctx, name, x + 122, ry, 14, ink);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.roundRect(x + 162, ry - 10, 86, 11, 5);
      ctx.fill();
      ctx.fillStyle = kart.color;
      ctx.beginPath();
      ctx.roundRect(x + 162, ry - 10, value * 8.6, 11, 5);
      ctx.fill();
    });
    if (picked) label(ctx, '★ YOURS', x + cardW - 14, y + cardH - 12, 16, '#20160a', 'right');
  });
}

export function drawCodex(ctx, state, w, h) {
  screenBase(ctx, w, h, 'CODEX — 12 TRACKS · ' + TOTAL_CORNERS + ' CORNERS · 24 ITEMS',
    'Four cups of three tracks, every corner counted, every item in the rotation');
  const colW = (w - 70) / 2;
  TRACKS.forEach((track, i) => {
    const x = 30 + (i % 2) * (colW + 10);
    const y = 122 + Math.floor(i / 2) * 56;
    const picked = i === state.trackIndex;
    panel(ctx, x, y, colW, 50, picked ? 'rgba(255,176,32,0.92)' : 'rgba(255,255,255,0.09)');
    ctx.fillStyle = 'hsl(' + track.hue + ',65%,55%)';
    ctx.beginPath();
    ctx.arc(x + 32, y + 27, 17, 0, Math.PI * 2);
    ctx.fill();
    label(ctx, (i + 1) + '. ' + track.name, x + 60, y + 25, 23, picked ? '#20160a' : '#fff');
    label(ctx, CUPS[track.cup] + ' · ' + track.corners + ' corners · ' + track.laps + ' laps',
      x + 60, y + 47, 17, picked ? '#5a4632' : '#9fd8ff');
  });
  const itemY = 122 + 6 * 56 + 14;
  label(ctx, '24 ITEMS IN THE BOXES', 34, itemY, 24, '#ffb020');
  ITEMS.forEach((item, i) => {
    const x = 30 + (i % 6) * ((w - 60) / 6);
    const y = itemY + 14 + Math.floor(i / 6) * 46;
    panel(ctx, x, y, (w - 60) / 6 - 8, 40, 'rgba(255,255,255,0.09)');
    label(ctx, item.icon, x + 26, y + 32, 27, '#fff', 'center');
    label(ctx, item.name, x + 48, y + 29, 16.5, '#e8eef7');
  });
}

export function drawResults(ctx, race, w, h) {
  screenBase(ctx, w, h, 'RESULTS — ' + race.track.def.name.toUpperCase(),
    'Points 15-12-10-8-6-4-2-1 · win the cup across all 12 tracks');
  const rows = resultsTable(race);
  const tableW = Math.min(860, w - 120);
  const x = (w - tableW) / 2;
  rows.forEach((row, i) => {
    const y = 132 + i * 62;
    panel(ctx, x, y, tableW, 54, row.isPlayer ? 'rgba(255,176,32,0.94)' : 'rgba(255,255,255,0.09)');
    label(ctx, String(row.place), x + 44, y + 38, 32, row.isPlayer ? '#20160a' : '#ffb020', 'center');
    drawKart(ctx, x + 128, y + 27, 0, row.color, 0.78);
    label(ctx, row.name + (row.isPlayer ? ' (YOU)' : ''), x + 196, y + 37, 26, row.isPlayer ? '#20160a' : '#fff');
    label(ctx, formatTime(row.time), x + tableW - 250, y + 37, 24, row.isPlayer ? '#20160a' : '#9fd8ff', 'right');
    label(ctx, '+' + row.points + ' pts', x + tableW - 36, y + 37, 24, row.isPlayer ? '#20160a' : '#ffd83a', 'right');
  });
  const mine = rows.find((r) => r.isPlayer);
  label(ctx, 'You finished P' + mine.place + ' — press ENTER to race ' +
    TRACKS[(TRACKS.indexOf(race.track.def) + 1) % TRACKS.length].name + ' next',
    w / 2, h - 34, 25, '#fff', 'center');
}
