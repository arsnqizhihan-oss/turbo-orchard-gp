// Turbo Orchard GP boot: screens, keyboard and mouse, fixed-step loop.
import { KARTS, TRACKS } from './data.js';
import { makeRace, stepRace, useItem } from './race.js';
import { drawCodex, drawGarage, drawRace, drawResults } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);

const state = {
  screen: params.get('view') || 'race',
  trackIndex: Number(params.get('track') || 0) % TRACKS.length,
  playerKart: Number(params.get('kart') || 0) % KARTS.length,
  race: null,
};
state.race = makeRace(TRACKS[state.trackIndex], state.playerKart);

const keys = new Set();
addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  keys.add(key);
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  if (key === '1') state.screen = 'race';
  if (key === '2') state.screen = 'garage';
  if (key === '3') state.screen = 'codex';
  if (key === '4') state.screen = 'results';
  if (key === ' ' && state.screen === 'race') {
    useItem(state.race, state.race.racers.find((r) => r.isPlayer));
  }
  if (key === 'r') restart();
  if (key === 'enter') {
    if (state.screen === 'results') {
      state.trackIndex = (state.trackIndex + 1) % TRACKS.length;
      restart();
    } else if (state.screen !== 'race') {
      restart();
    }
  }
  if (state.screen === 'garage') {
    if (key === 'arrowright') state.playerKart = (state.playerKart + 1) % KARTS.length;
    if (key === 'arrowleft') state.playerKart = (state.playerKart + KARTS.length - 1) % KARTS.length;
    if (key === 'arrowdown') state.playerKart = (state.playerKart + 4) % KARTS.length;
    if (key === 'arrowup') state.playerKart = (state.playerKart + KARTS.length - 4) % KARTS.length;
  }
  if (state.screen === 'codex') {
    if (key === 'arrowright' || key === 'arrowdown') state.trackIndex = (state.trackIndex + 1) % TRACKS.length;
    if (key === 'arrowleft' || key === 'arrowup') state.trackIndex = (state.trackIndex + TRACKS.length - 1) % TRACKS.length;
  }
});
addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));

canvas.addEventListener('click', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (canvas.width / rect.width);
  const y = (event.clientY - rect.top) * (canvas.height / rect.height);
  if (state.screen === 'garage') {
    const cols = 4;
    const cardW = (canvas.width - 90) / cols;
    const cardH = (canvas.height - 170) / 4;
    const col = Math.floor((x - 30) / (cardW + 10));
    const row = Math.floor((y - 128) / (cardH + 8));
    if (col >= 0 && col < 4 && row >= 0 && row < 4) {
      state.playerKart = row * 4 + col;
      restart();
    }
  } else if (state.screen === 'codex') {
    const colW = (canvas.width - 70) / 2;
    const col = Math.floor((x - 30) / (colW + 10));
    const row = Math.floor((y - 122) / 56);
    if (col >= 0 && col < 2 && row >= 0 && row < 6) {
      state.trackIndex = row * 2 + col;
      restart();
    }
  } else if (state.screen === 'results') {
    state.trackIndex = (state.trackIndex + 1) % TRACKS.length;
    restart();
  }
});

function restart() {
  state.race = makeRace(TRACKS[state.trackIndex], state.playerKart);
  state.screen = 'race';
}

function playerInput() {
  const left = keys.has('a') || keys.has('arrowleft');
  const right = keys.has('d') || keys.has('arrowright');
  return {
    steer: (right ? 1 : 0) - (left ? 1 : 0),
    throttle: keys.has('w') || keys.has('arrowup'),
    brake: keys.has('s') || keys.has('arrowdown'),
    drift: keys.has('shift'),
  };
}

// Screenshot staging: ?stage=race|final|results parks the field mid-action
// so the cover shot shows a real pack, items and a final-lap HUD.
function stage(name) {
  const race = state.race;
  race.started = true;
  race.countdown = 0;
  race.time = name === 'final' ? 96.4 : 41.2;
  const total = race.track.length;
  race.racers.forEach((racer, i) => {
    const back = name === 'final' ? 2 : 0;
    racer.progress = total * back + total * 0.62 - i * 130;
    racer.lap = back + 1;
    racer.speed = 430 - i * 14;
    racer.coins = 3 + (i % 6);
  });
  const player = race.racers.find((r) => r.isPlayer);
  player.progress = total * (name === 'final' ? 2 : 0) + total * 0.63;
  player.item = { name: 'Homing Acorn', icon: '🎯', kind: 'homing' };
  player.itemCount = 1;
  player.boostUntil = race.time + 1.2;
  // place everyone on the line at their progress
  const { pointAt } = window.__trackHelpers;
  for (const racer of race.racers) {
    const p = pointAt(race.track, racer.progress);
    const side = ((racer.slot % 3) - 1) * 48;
    racer.x = p.x + Math.cos(p.heading + Math.PI / 2) * side;
    racer.y = p.y + Math.sin(p.heading + Math.PI / 2) * side;
    racer.angle = p.heading;
    racer.vx = Math.cos(p.heading) * racer.speed;
    racer.vy = Math.sin(p.heading) * racer.speed;
  }
  race.message = name === 'final' ? 'FINAL LAP — P1, homing acorn ready!' : 'Lap 1 — drift SHIFT, item SPACE';
  race.messageUntil = race.time + 99;
  if (name === 'results') {
    race.racers.forEach((racer, i) => {
      racer.finished = true;
      racer.finishTime = 118.4 + i * 2.3;
      racer.progress = total * 3 - i * 90;
    });
    const mine = race.racers.find((r) => r.isPlayer);
    mine.finishTime = 120.7;
    mine.progress = total * 3 - 80;
    race.over = true;
    state.screen = 'results';
  }
}

import('./track.js').then((helpers) => {
  window.__trackHelpers = helpers;
  const stageName = params.get('stage');
  if (stageName) stage(stageName);
  requestAnimationFrame(frame);
});

let last = performance.now();
let accumulator = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (state.screen === 'race' && !params.get('stage')) {
    accumulator += dt;
    while (accumulator > 1 / 60) {
      stepRace(state.race, playerInput(), 1 / 60);
      accumulator -= 1 / 60;
    }
    if (state.race.over) state.screen = 'results';
  } else if (state.screen === 'race' && params.get('stage')) {
    // staged shots still breathe: shells, bobbing boxes, flame flicker
    state.race.time += dt;
  }
  const w = canvas.width;
  const h = canvas.height;
  if (state.screen === 'garage') drawGarage(ctx, state, w, h);
  else if (state.screen === 'codex') drawCodex(ctx, state, w, h);
  else if (state.screen === 'results') drawResults(ctx, state.race, w, h);
  else drawRace(ctx, state.race, w, h);
  requestAnimationFrame(frame);
}

window.__orchard = state;
